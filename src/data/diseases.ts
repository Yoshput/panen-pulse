import type { TomatoDiseaseClass } from '@/types/domain';

export interface DiseaseGuide {
  id: TomatoDiseaseClass;
  slug: string;
  indonesianName: string;
  scientificName: string;
  severity: 'healthy' | 'warning' | 'danger';
  shortDescription: string;
  visualSymptoms: string[];
  riskFactors: string[];
  prevention: string[];
  management: string[];
  references: { title: string; source: string }[];
}

export const DISEASE_GUIDES: Record<TomatoDiseaseClass, DiseaseGuide> = {
  Healthy: {
    id: 'Healthy',
    slug: 'healthy',
    indonesianName: 'Daun Tomat Sehat',
    scientificName: 'Solanum lycopersicum (Kondisi Normal)',
    severity: 'healthy',
    shortDescription:
      'Daun tampak hijau merata tanpa bercak nekrotik, lesi basah, atau lapisan spora jamur.',
    visualSymptoms: [
      'Warna hijau segar dan merata pada seluruh helai daun.',
      'Tidak ditemukan bercak konsentris, tepi menguning (klorosis), atau bercak berair.',
      'Permukaan bawah daun bersih dari lapisan beludru keunguan/abu-abu.',
    ],
    riskFactors: [
      'Tetap waspada saat kelembapan udara tinggi (>80%) atau musim hujan berkepanjangan.',
    ],
    prevention: [
      'Pertahankan jarak tanam yang cukup untuk sirkulasi udara.',
      'Siram pada pangkal batang di pagi hari agar daun tidak basah terlalu lama.',
      'Lakukan pemantauan rutin setiap 2–3 hari.',
    ],
    management: [
      'Tidak diperlukan tindakan pengendalian penyakit.',
      'Lanjutkan pemupukan berimbang dan sanitasi gulma di sekitar bedengan.',
    ],
    references: [
      {
        title: 'Panduan Budidaya Tomat Sehat',
        source: 'Balai Penelitian Tanaman Sayuran (Balitsa), Kementan RI',
      },
    ],
  },
  'Early Blight': {
    id: 'Early Blight',
    slug: 'early-blight',
    indonesianName: 'Bercak Kering (Early Blight)',
    scientificName: 'Alternaria solani',
    severity: 'warning',
    shortDescription:
      'Penyakit jamur yang umumnya menyerang daun tua terlebih dahulu dengan pola bercak bercincin konsentris seperti papan sasaran.',
    visualSymptoms: [
      'Bercak cokelat tua hingga hitam berbentuk bulat dengan cincin konsentris khas.',
      'Sering dikelilingi lingkaran kuning (halo klorosis) di sekitar bercak.',
      'Umumnya dimulai dari daun bagian bawah lalu menyebar ke atas.',
    ],
    riskFactors: [
      'Suhu hangat (24–29°C) disertai embun pagi atau hujan rintik-rintik.',
      'Tanaman kekurangan nitrogen atau mengalami stres buah lebat.',
      'Sisa tanaman terinfeksi yang masih tertinggal di lahan.',
    ],
    prevention: [
      'Gunakan mulsa plastik atau jerami untuk mengurangi percikan spora dari tanah.',
      'Lakukan rotasi tanaman dengan famili non-Solanaceae minimal 2–3 musim.',
      'Pangkas daun bawah yang menyentuh tanah.',
    ],
    management: [
      'Petik dan musnahkan daun yang terinfeksi berat di luar area kebun.',
      'Hindari penyiraman dari atas tajuk (overhead irrigation).',
      'Konsultasikan penggunaan fungisida kontak/sistemik berlabel resmi dengan penyuluh pertanian.',
    ],
    references: [
      {
        title: 'Tomato Diseases — Early Blight (Alternaria solani)',
        source: 'Cornell University Vegetable MD Online',
      },
      {
        title: 'Tomato Early Blight Pest Management Guidelines',
        source: 'UC IPM (University of California)',
      },
    ],
  },
  'Late Blight': {
    id: 'Late Blight',
    slug: 'late-blight',
    indonesianName: 'Hawar Daun (Late Blight)',
    scientificName: 'Phytophthora infestans',
    severity: 'danger',
    shortDescription:
      'Penyakit oomycete yang sangat agresif dan dapat merusak daun, batang, serta buah dalam waktu singkat pada kondisi sejuk dan lembap.',
    visualSymptoms: [
      'Bercak basah (water-soaked) berwarna hijau gelap hingga cokelat keunguan yang cepat meluas.',
      'Tepi bercak sering tampak pucat atau hijau muda.',
      'Saat lembap, muncul lapisan putih tipis (sporangia) di sisi bawah daun.',
    ],
    riskFactors: [
      'Kelembapan relatif tinggi (>85–90%) dan suhu sejuk (15–22°C).',
      'Kabut tebal, hujan berkepanjangan, dan drainase lahan yang buruk.',
    ],
    prevention: [
      'Gunakan varietas toleran jika tersedia dan bibit bebas penyakit.',
      'Pastikan drainase bedengan lancar dan jarak tanam tidak terlalu rapat.',
      'Pantau prakiraan cuaca lembap untuk kewaspadaan dini.',
    ],
    management: [
      'Segera isolasi dan buang bagian tanaman yang bergejala agar tidak menular ke seluruh blok.',
      'Jangan mengomposkan sisa tanaman yang terkena hawar daun.',
      'Segera hubungi penyuluh pertanian setempat untuk rekomendasi pengendalian tepat sasaran.',
    ],
    references: [
      {
        title: 'Late Blight of Tomato (Phytophthora infestans)',
        source: 'Cornell University Vegetable MD Online',
      },
      {
        title: 'Pengendalian Penyakit Busuk Daun Tomat',
        source: 'Balitsa, Kementerian Pertanian RI',
      },
    ],
  },
  'Bacterial Spot': {
    id: 'Bacterial Spot',
    slug: 'bacterial-spot',
    indonesianName: 'Bercak Bakteri (Bacterial Spot)',
    scientificName: 'Xanthomonas spp.',
    severity: 'warning',
    shortDescription:
      'Infeksi bakteri yang menyebabkan bercak kecil berair pada daun dan dapat mengurangi luas permukaan fotosintesis.',
    visualSymptoms: [
      'Bercak kecil (1–3 mm) berbentuk tidak beraturan, awalnya tampak basah/berminyak.',
      'Bercak berubah menjadi cokelat kehitaman dan bagian tengahnya bisa mengering atau berlubang.',
      'Daun dapat menguning dan gugur lebih awal pada infeksi berat.',
    ],
    riskFactors: [
      'Hujan deras disertai angin kencang yang menyebarkan percikan bakteri.',
      'Bekerja di kebun (pemangkasan/panen) saat daun masih basah.',
      'Benih atau bibit yang membawa bakteri.',
    ],
    prevention: [
      'Gunakan benih bersertifikat dan bebas patogen.',
      'Hindari menyentuh atau memangkas tanaman saat dedaunan basah.',
      'Bersihkan peralatan pangkas antar blok tanaman.',
    ],
    management: [
      'Singkirkan tanaman muda yang terinfeksi parah sejak awal.',
      'Kurangi irigasi percik dan perbaiki aliran udara antar baris.',
      'Konsultasikan penggunaan bakterisida berbahan dasar tembaga sesuai anjuran PPL.',
    ],
    references: [
      {
        title: 'Tomato Bacterial Spot Management',
        source: 'UC IPM (University of California)',
      },
    ],
  },
  'Leaf Mold': {
    id: 'Leaf Mold',
    slug: 'leaf-mold',
    indonesianName: 'Jamur Daun (Leaf Mold)',
    scientificName: 'Passalora fulva (sin. Fulvia fulva)',
    severity: 'warning',
    shortDescription:
      'Penyakit jamur yang sering muncul pada lingkungan sangat lembap atau di dalam rumah kaca (greenhouse) dengan sirkulasi udara kurang baik.',
    visualSymptoms: [
      'Bercak kuning pucat tidak beraturan di permukaan atas daun.',
      'Pada sisi bawah daun tepat di bawah bercak kuning, tumbuh lapisan jamur berwarna hijau zaitun hingga ungu keabu-abuan.',
      'Daun menggulung, mengering, dan akhirnya rontok.',
    ],
    riskFactors: [
      'Kelembapan relatif di atas 85% dalam jangka waktu lama.',
      'Ventilasi greenhouse yang kurang memadai atau tajuk tanaman terlalu rimbun.',
    ],
    prevention: [
      'Tingkatkan ventilasi pada greenhouse atau lakukan perompesan daun tua secara teratur.',
      'Jaga kelembapan ruang tanam dan hindari penyiraman sore hari.',
    ],
    management: [
      'Buang daun terinfeksi secara hati-hati ke dalam kantong tertutup agar spora tidak beterbangan.',
      'Atur ulang jarak dan sirkulasi udara di sekitar tanaman.',
    ],
    references: [
      {
        title: 'Tomato Leaf Mold Identification & Control',
        source: 'University of Minnesota Extension',
      },
    ],
  },
  'Target Spot': {
    id: 'Target Spot',
    slug: 'target-spot',
    indonesianName: 'Bercak Target (Target Spot)',
    scientificName: 'Corynespora cassiicola',
    severity: 'warning',
    shortDescription:
      'Penyakit jamur yang menimbulkan bercak cokelat dengan lingkaran konsentris halus pada daun, batang, maupun buah tomat.',
    visualSymptoms: [
      'Titik-titik kecil berair yang berkembang menjadi bercak cokelat dengan tepi lebih gelap.',
      'Sering memperlihatkan pola cincin konsentris mirip Early Blight, namun lebih sering muncul merata pada kanopi tengah-bawah.',
      'Infeksi berat menyebabkan daun menguning dan rontok.',
    ],
    riskFactors: [
      'Suhu hangat (20–30°C) dengan periode daun basah yang lama.',
      'Kanopi tanaman yang sangat rapat dan lembap.',
    ],
    prevention: [
      'Lakukan sanitasi sisa tanaman pascapanen dan rotasi tanaman.',
      'Jaga jarak tanam dan pangkas tunas air berlebih untuk memperbaiki aliran udara.',
    ],
    management: [
      'Buang daun bergejala berat dan perbaiki drainase.',
      'Konsultasikan pemilihan fungisida yang sesuai dengan penyuluh pertanian.',
    ],
    references: [
      {
        title: 'Target Spot of Tomato (Corynespora cassiicola)',
        source: 'UF/IFAS Extension, University of Florida',
      },
    ],
  },
};
