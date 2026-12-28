# PROPOSAL WEB DEVELOPMENT — IT COMPETITION 2026

> **"Empowering Innovation Through Technology"**
> Subtema: *Pertanian dan Ketahanan Pangan*

# PANENPULSE 2.0 — Platform Kecerdasan Tanaman Tomat Berbasis AI On-Device, Digital Twin Kebun 3D, dan Monitoring Wilayah

*Grow Smarter. Harvest Better.*

- **Tim:** Ijin Kompe — Telkom University Purwokerto
  1. Faiz Az-Zahra Winanto Putra — NIM `103112430001`
  2. Yossika Putra Erlangga — NIM `103112430026`
  3. `[Isi Nama Lengkap Anggota 3]` — NIM `[Isi NIM]`
- **Penyelenggara:** Himpunan Mahasiswa Teknik Informatika (HIMATIF), Politeknik Negeri Indramayu (2026)
- **Repositori GitHub:** https://github.com/Xoltvez/panen-pulse
- **Live Demo:** https://panen-pulse.vercel.app

---

## Ringkasan Eksekutif

Serangan penyakit daun seperti Hawar Daun (*Late Blight*) dan Bercak Kering (*Early Blight*) sering menurunkan produktivitas panen tomat akibat keterlambatan deteksi visual, salah identifikasi gejala yang mirip, serta minimnya pemantauan mikroklimat di lahan. **PANENPULSE 2.0** menghadirkan platform *Progressive Web App* (PWA) terpadu yang menghubungkan **Petani**, **Dinas Pertanian & Penyuluh Pertanian Lapangan (PPL)**, serta **Super Admin** dalam satu ekosistem ringan berbasis arsitektur *free-tier first*.

| Akurasi Model | Efisiensi Edge AI | Ekosistem Spasial | Keamanan & QA |
| :--- | :--- | :--- | :--- |
| **98,52%** (Macro-F1 98,51%, 540 citra uji · 6 kelas) | **5,82 MB** ONNX On-Device (WebGPU/WASM) | **3 Portal** (Petani, Dinas/PPL, Super Admin) | **10 Tabel RLS** + **33/33 Unit Test Lulus** |

---

## BAB 1 — Pendahuluan

### 1.1 Latar Belakang
Tomat (*Solanum lycopersicum*) merupakan komoditas hortikultura strategis di Indonesia. Pada iklim tropis yang lembap, tanaman tomat sangat rentan terhadap serangan patogen daun seperti *Early Blight*, *Late Blight*, *Bacterial Spot*, *Leaf Mold*, dan *Target Spot*. Keterbatasan rasio PPL, pencatatan manual, serta terpisahnya informasi cuaca lokal dan usia tanaman (HST) kerap membuat gejala awal terlewat hingga infeksi meluas.

### 1.2 Identifikasi Masalah
1. **Kemiripan Gejala & Keterlambatan Deteksi:** Gejala *Early Blight* vs *Target Spot* atau *Late Blight* vs *Bacterial Spot* sering tertukar dan memicu salah aplikasi pestisida.
2. **Ketergantungan Server GPU & Biaya Tinggi:** Solusi AI pertanian berbasis cloud GPU sulit diskalakan gratis bagi petani kecil dan terhambat saat koneksi tidak stabil.
3. **Risiko Halusinasi pada Foto Non-Daun:** Model konvensional kerap memaksakan label penyakit meski citra bukan daun tomat atau buram.
4. **Data Lahan, Cuaca & Instansi Terpisah:** Catatan kebun, usia tanam HST, cuaca lokal BMKG, dan laporan wilayah Dinas/PPL tidak terhubung dalam satu sistem.

### 1.3 Spektrum 6 Kondisi Daun Tomat
| Kelas Target | Patogen / Penyebab | Ciri Gejala Visual Utama | Risiko |
| :--- | :--- | :--- | :--- |
| **Healthy** (Daun Sehat) | *Solanum lycopersicum* | Helai daun hijau merata tanpa bercak nekrotik atau lapisan spora. | Normal |
| **Early Blight** (Bercak Kering) | *Alternaria solani* (Jamur) | Bercak cokelat tua bercincin konsentris dikelilingi lingkaran kuning. | Waspada |
| **Late Blight** (Hawar Daun) | *Phytophthora infestans* (Oomycete) | Lesi basah hijau keabuan meluas cepat saat sejuk/lembap. | **Kritis** |
| **Bacterial Spot** (Bercak Bakteri) | *Xanthomonas spp.* (Bakteri) | Bercak kecil 1–3 mm berair gelap tidak beraturan. | Waspada |
| **Leaf Mold** (Jamur Daun) | *Passalora fulva* (Jamur) | Bercak kuning pucat di atas daun, spora beludru di bawah daun. | Waspada |
| **Target Spot** (Bercak Target) | *Corynespora cassiicola* (Jamur) | Bercak cokelat bulat dengan tepi gelap dan cincin halus. | Waspada |

---

## BAB 2 — Solusi dan Nilai Inovasi

### 2.1 Ekosistem Tiga Portal Terpadu
- **Portal Petani:** AI Diagnosis on-device, Digital Twin Kebun 3D + fenologi HST, cuaca BMKG per kebun, riwayat, dan analitik panen.
- **Portal Dinas Pertanian & PPL:** Peta Satelit 3D terrain, **CCTV Monitoring & Sistem Satgas AI**, kurasi hasil scan petani, peringatan dini, dan laporan resmi PDF A4.
- **Portal Super Admin:** Tata kelola pengguna & peran lintas instansi, penetapan wilayah kerja PPL, registri model ONNX, dan log audit keamanan.

### 2.2 Tujuh Nilai Inovasi Utama
1. **Zero-Cost Edge AI (ONNX WebGPU/WASM):** Model MobileNetV3Small (5,82 MB) berjalan 100% di sisi klien dengan cache PWA 30 hari.
2. **Anti-Halusinasi AI 4 Lapis:** Validasi berkas, Stage-1 Botanical Leaf Gatekeeper, Uncertainty & Entropy Guard (≥ 60% / entropi > 0,86), dan status jujur `"AI Model Not Available"`.
3. **Lorong Inspeksi Daun 3D Interaktif:** Beranda WebGL Three.js dengan 6 titik inspeksi penyakit, 4 mode cuaca *live*, fauna 3D realistis 2-sendi, dan audio alam prosedural otomatis.
4. **Digital Twin Kebun 3D & Fenologi HST:** 1–6 bedengan × 2–8 baris untuk 4 varietas tomat Indonesia (Servo F1, Tymoti F1, Apel/Gondol, Cherry Sweet).
5. **Peta Satelit 3D & CCTV Satgas AI:** MapLibre GL (`Esri World Imagery` + `AWS Terrarium DEM`) serta monitoring CCTV dengan overlay AR 6 blok, kontrol PTZ gimbal, dan inferensi ONNX langsung.
6. **Cuaca BMKG Lokal & Rotasi FRAC:** Pemisahan tegas observasi vs prakiraan per jam dari BMKG Open Data & Open-Meteo beserta rekomendasi bahan aktif berlabel kode FRAC.
7. **Instant Onboarding 1-Klik & Kepatuhan Hukum:** 3 Akun Demo terisolasi (*Petani, Dinas/PPL, Super Admin*), Google OAuth, RLS 10 tabel, Kebijakan Privasi (UU PDP No. 27/2022), dan Syarat & Ketentuan.

### 2.3 Perbandingan terhadap Aplikasi Konvensional
| Aspek | Aplikasi Konvensional | PANENPULSE 2.0 |
| :--- | :--- | :--- |
| Lokasi Eksekusi AI | Server cloud GPU berbayar | 100% On-Device (ONNX WebGPU/WASM) + PWA 30 hari |
| Foto Non-Daun | Memaksakan prediksi (halusinasi) | 4-lapis anti-halusinasi + validasi biner |
| Spasial & Fenologi | Hanya hasil per foto | Digital Twin 3D + HST real-time + estimasi panen |
| Koordinasi Instansi | Tidak terhubung PPL/Dinas | Peta Satelit 3D, CCTV Satgas AI, kurasi & peringatan dini |
| Cuaca & Penanganan | Saran generik | BMKG Open Data & Open-Meteo + kode rotasi FRAC |

---

## BAB 3 — Target Pengguna dan Fitur Utama

- **Petani Tomat Skala Kecil–Menengah:** Skrining daun cepat tanpa biaya server dan pantauan cuaca BMKG lokal.
- **Pengelola Greenhouse & Kebun Komersial:** Digital Twin 3D, sinkronisasi Data Tanaman, analitik, dan ekspor PDF A4/CSV.
- **Dinas Pertanian & PPL:** Peta Satelit 3D wilayah, CCTV Satgas AI, kurasi scan, peringatan dini, dan laporan PDF A4.
- **Super Admin:** Manajemen akun, wilayah kerja, registri model AI, dan audit keamanan.

Total **38+ rute fungsional** mencakup:
- **Publik & Legal:** `/`, `/solusi`, `/cara-kerja`, `/info-penyakit`, `/edukasi`, `/cuaca`, `/tentang`, `/bantuan`, `/kebijakan-privasi`, `/syarat-ketentuan`, dan halaman `404`.
- **Portal Petani:** `/dashboard`, `/diagnosis`, `/diseases`, `/education`, `/weather`, `/farms`, `/plants`, `/history`, `/insights`, `/settings`.
- **Portal Dinas/PPL:** `/admin`, `/admin/map`, `/admin/cctv`, `/admin/farms`, `/admin/curation`, `/admin/alerts`, `/admin/diseases`, `/admin/reports`, `/admin/settings`.
- **Portal Super Admin:** `/super-admin`, `/super-admin/users`, `/super-admin/models`, `/super-admin/audit`, `/super-admin/settings`.

---

## BAB 4 — Arsitektur Sistem dan Spesifikasi Teknologi

### 4.1 Spesifikasi Teknologi Terpasang (`package.json`)
- **Frontend & Routing:** React `19.0.0`, TypeScript `~5.8.2`, Vite `7`, React Router `7.5.0`
- **UI & Animasi:** Tailwind CSS `4.1.3`, GSAP `3.15.1`, Framer Motion `14.14.0`, Lucide React `0.487.0`
- **3D, Peta & Grafik:** Three.js `0.187.0`, MapLibre GL `6.23.1`, Recharts `2.15.2`, qrcode.react `4.2.0`
- **AI Runtime & PWA:** ONNX Runtime Web `1.21.0`, vite-plugin-pwa `2.0.0` (Workbox)
- **Backend & Keamanan:** Supabase JS `2.49.4` (PostgreSQL, Auth + Google OAuth, Private Storage)
- **Data & Pengujian:** BMKG Open Data, Open-Meteo API, Vitest `5.1.2`, JSDOM `31.0.1`

### 4.2 Metrik Model AI Terverifikasi (`public/models/model_metadata.json`)
- **Arsitektur:** `MobileNetV3Small` (`v1.0.0`), input `224×224` RGB NCHW float32
- **Ukuran Artefak:** `5,82 MB` (`6.105.647` byte)
- **Dataset:** Project-AgML stratified subset (`3.600` citra, `600`/kelas, split 70/15/15)
- **Test Accuracy:** **`98,52%`** (`0.9852` pada 540 citra uji)
- **Macro-F1 Score:** **`98,51%`** (`0.9851` pada 6 kelas)

### 4.3 Skema Basis Data PostgreSQL & RLS (`supabase/schema.sql`)
Terdiri dari **10 tabel relasional** + **1 bucket privat (`leaf-images`, maks. 10 MB)**:
`farmer_profiles`, `farms`, `model_versions`, `diagnoses`, `diagnosis_images`, `weather_records`, `recommendations`, `diagnosis_reviews`, `admin_broadcasts`, dan `admin_audit_logs`.

---

## BAB 5 — Petunjuk Penggunaan dan Verifikasi Teknis

### 5.1 Panduan Uji Coba Cepat 1-Klik (3 Portal)
Buka `/login` → klik **Akses Cepat Demo**:
1. **Demo Petani** → `/dashboard`
2. **Demo Dinas / PPL** → `/admin` (uji Peta Satelit 3D & CCTV Satgas AI)
3. **Demo Super Admin** → `/super-admin`

### 5.2 Hasil Verifikasi Aktual
| Komponen | Hasil | Status |
| :--- | :--- | :--- |
| Unit Test Otomatis (`vitest run`) | **6 test suites / 33 unit tests lulus 100%** | ✅ Lulus |
| Typecheck & Linting | `tsc --noEmit` & `eslint .` 0 error | ✅ Lulus |
| Production Build | `tsc -b && vite build` sukses + PWA precache | ✅ Lulus |
| Audit Responsivitas | Desktop `1440×800`, iPad `768×1024`, Android `360×800` (0 overflow & 0 console error) | ✅ Lulus |
| Keamanan | RLS aktif di 10 tabel, nol berkas `.env` ter-commit | ✅ Lulus |

---

## BAB 6 — Potensi Pengembangan dan Kesimpulan

1. **Fase 1 (Jangka Pendek):** Sinkronisasi penuh Kebun 3D ke cloud, log perawatan & rotasi FRAC, *harvest log* aktual vs estimasi.
2. **Fase 2 (Jangka Menengah):** *Active AI retraining* (opt-in), antrean *offline-first* IndexedDB, integrasi WhatsApp Bot peringatan dini.
3. **Fase 3 (Jangka Panjang):** *Visual lesion severity overlay* (XAI), simulasi wabah 3D *time-lapse*, QR *Paspor Panen Sehat*, sensor IoT ESP32, serta ekspansi multi-komoditas (cabai, kentang, bawang merah).

**Grow Smarter. Harvest Better.**
