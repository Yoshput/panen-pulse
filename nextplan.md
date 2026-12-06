# Rencana Pengembangan Selanjutnya (Next Plan) | PANENPULSE

Dokumen ini merangkum rencana pengembangan lanjutan PANENPULSE untuk menghadirkan siklus pembelajaran berkelanjutan (*Human-in-the-Loop / Active Learning*) secara aman, akurat, dan menjaga privasi data petani.

---

## Tujuan Utama

Meningkatkan akurasi model AI pemindai penyakit daun tomat (`MobileNetV3Small` ONNX) dari waktu ke waktu berdasarkan kondisi nyata di lahan petani Indonesia, tanpa risiko salah label (*data poisoning / model drift*) dan tetap mematuhi prinsip privasi data per pengguna.

## Arsitektur Alur Pembelajaran Berkelanjutan

```mermaid
flowchart LR
    A["Petani Scan Daun<br/>(DiagnosisPage.tsx)"] --> B["Umpan Balik & Opt-in<br/>(Benar / Koreksi + Izin Data)"]
    B --> C["Antrean Validasi<br/>(Supabase: diagnosis_feedback)"]
    C --> D["Kurasi Admin / Ahli Agronomi<br/>(Setujui / Koreksi / Tolak)"]
    D --> E["Dataset Terverifikasi<br/>(ml/prepare_dataset.py)"]
    E --> F["Training Ulang PyTorch<br/>(ml/train_mobilenetv3.py)"]
    F --> G["Evaluasi & Ekspor ONNX<br/>(ml/export_onnx.py -> v1.1.0)"]
    G --> H["Rilis Model Baru & PWA Cache<br/>(Otomatis ke Semua Petani)"]
```

---

## Tahap 1: Umpan Balik Petani + Izin Data (*Opt-in*)

**Target berkas:**
- `src/pages/DiagnosisPage.tsx`
- `src/services/diagnosisService.ts`
- `supabase/schema.sql`

**Ruang lingkup fitur:**
1. **Panel Umpan Balik di Hasil AI Diagnosis:**
   - Menampilkan pertanyaan ringkas *"Apakah hasil skrining ini sesuai?"* dengan 2 aksi cepat:
     - **Tepat / Sesuai**: mengonfirmasi prediksi AI.
     - **Kurang Tepat / Koreksi**: membuka pilihan 6 kondisi daun tomat (`Healthy`, `Early Blight`, `Late Blight`, `Bacterial Spot`, `Leaf Mold`, `Target Spot`) atau catatan gejala tambahan.
2. **Persetujuan Berbagi Data (*Explicit Opt-in*):**
   - Menambahkan kotak centang (tidak tercentang otomatis secara default): *"Izinkan foto daun ini (tanpa identitas pribadi) digunakan untuk melatih dan meningkatkan akurasi AI PANENPULSE."*
   - Foto hanya masuk ke antrean pelatihan jika petani menyetujui secara sadar (*opt-in*).
3. **Skema Tabel Antrean Supabase (`diagnosis_feedback`):**
   - Kolom utama:
     - `id` (UUID, primary key)
     - `diagnosis_id` (referensi ke `diagnoses.id`)
     - `user_id` (referensi ke `auth.users.id`)
     - `predicted_class` (kelas awal dari AI)
     - `user_is_correct` (boolean)
     - `user_suggested_class` (kelas koreksi petani, opsional)
     - `consent_for_training` (boolean, default `false`)
     - `review_status` (`'pending' | 'approved' | 'rejected'`)
     - `verified_class` (kelas final hasil verifikasi ahli agronomi)
     - `reviewer_notes` (catatan ahli)
     - `created_at`, `reviewed_at`
   - Kebijakan **Row Level Security (RLS)**:
     - Petani hanya dapat membuat (`INSERT`) dan melihat (`SELECT`) umpan balik miliknya sendiri.
     - Hanya peran kurator/admin terotorisasi yang dapat membaca dan memperbarui status validasi antrean.

---

## Tahap 2: Validasi Admin / Ahli Agronomi

**Target berkas:**
- Halaman kurasi khusus (mis. `src/pages/AdminReviewPage.tsx` dengan proteksi peran kurator)
- `src/services/feedbackReviewService.ts`

**Ruang lingkup fitur:**
1. **Antrean Kurasi Foto Terisolasi:**
   - Menampilkan daftar sampel dengan `consent_for_training = true` dan `review_status = 'pending'`, diprioritaskan dari kasus keyakinan rendah (*low confidence*) atau yang dikoreksi petani.
   - Identitas pribadi petani dan koordinat kebun disamarkan (*anonymized*) di tampilan kurasi.
2. **Keputusan Verifikasi:**
   - **Setujui Label**: menetapkan `verified_class` dan menandai `review_status = 'approved'`.
   - **Koreksi & Setujui**: ahli memilih label penyakit yang tepat sebelum menyetujui.
   - **Tolak Sampel**: untuk foto buram, pencahayaan terlalu gelap, bukan daun tomat, atau gejala terlalu ambigu (`review_status = 'rejected'`).
3. **Audit Kualitas Dataset:**
   - Menampilkan distribusi jumlah sampel terverifikasi per kelas agar dataset tetap seimbang (*class balance*) sebelum pelatihan ulang dijalankan.

---

## Tahap 3: Pelatihan Ulang Terjadwal (*Retraining Pipeline*)

**Target berkas:**
- `ml/prepare_dataset.py`
- `ml/train_mobilenetv3.py`
- `ml/export_onnx.py`
- `public/models/panenpulse_mobilenetv3_small.onnx`
- `public/models/model_metadata.json`
- `vite.config.ts`

**Alur pelatihan & rilis:**
1. **Ekspor Sampel Terverifikasi:**
   - Mengunduh foto dengan status `review_status = 'approved'` dan `consent_for_training = true` ke folder dataset tambahan (terpisah dari *held-out test set* agar evaluasi tetap objektif).
2. **Pelatihan Ulang PyTorch:**
   - Menggabungkan dataset dasar dengan sampel terverifikasi lapangan (menggunakan *fine-tuning* dengan *learning rate* rendah agar tidak mengalami *catastrophic forgetting*).
   - Melakukan validasi ulang metrik per kelas (*Accuracy*, *Macro-F1*, *Confusion Matrix*).
3. **Gerbang Kualitas (*Quality Gate*) Sebelum Rilis:**
   - Model versi baru (mis. `v1.1.0`) **hanya dirilis** jika skor Macro-F1 pada *held-out test set* minimal sama atau lebih tinggi dari versi sebelumnya (`v1.0.0`) dan tidak mengalami penurunan signifikan pada kelas kritis seperti *Late Blight*.
4. **Ekspor ONNX & Pembaruan Otomatis ke Petani:**
   - Mengekspor model ke `panenpulse_mobilenetv3_small.onnx` dan menaikkan `modelVersion` di `public/models/model_metadata.json` (mis. `v1.1.0`).
   - Memastikan strategi cache PWA di `vite.config.ts` memuat versi model terbaru (misalnya menambahkan parameter versi/hash pada URL model agar browser petani otomatis memperbarui berkas `.onnx` saat versi baru tersedia).

---

## Kriteria Keberhasilan & Perlindungan

- **Keamanan & Privasi:** Tidak ada foto petani yang masuk ke dataset tanpa persetujuan eksplisit (*opt-in*), dan semua data pribadi dilepas sebelum proses pelatihan.
- **Anti *Model Drift*:** Tidak ada pelatihan otomatis tanpa verifikasi manusia (*Human-in-the-Loop*), sehingga foto buram atau kesalahan klik tidak pernah merusak akurasi model.
- **Transparansi Versi:** Setiap hasil riwayat diagnosis tetap mencatat `model_version` (mis. `v1.0.0`, `v1.1.0`) sehingga perkembangan performa AI mudah dilacak.
