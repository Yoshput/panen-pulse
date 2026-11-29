import { lazy, Suspense, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Cpu,
  CloudSun,
  ShieldCheck,
  ScanLine,
  BookOpen,
  Thermometer,
  Droplets,
  Wind,
  Box,
  Sprout,
  AlertTriangle,
  ShieldAlert,
} from 'lucide-react';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconTile, type IconTone } from '@/components/ui/IconTile';
import { useBentoReveal } from '@/hooks/useBentoReveal';
import { TOMATO_DISEASE_CLASSES } from '@/types/domain';
import { DISEASE_GUIDES } from '@/data/diseases';

const TomatoFarm3DScene = lazy(() =>
  import('@/components/three/TomatoFarm3DScene').then((mod) => ({
    default: mod.TomatoFarm3DScene,
  }))
);

const HOW_IT_WORKS: Array<{
  step: string;
  title: string;
  description: string;
  icon: typeof ScanLine;
  tone: IconTone;
}> = [
  {
    step: '01',
    title: 'Ambil atau Unggah Foto Daun',
    description:
      'Foto daun tomat langsung dari kamera ponsel atau unggah gambar dengan pencahayaan alami yang jelas.',
    icon: ScanLine,
    tone: 'emerald',
  },
  {
    step: '02',
    title: 'Analisis ONNX di Perangkat',
    description:
      'Model MobileNetV3Small memproses gambar 224×224 langsung di browser menggunakan WebGPU/WASM.',
    icon: Cpu,
    tone: 'indigo',
  },
  {
    step: '03',
    title: 'Pantau Cuaca & Riwayat Kebun',
    description:
      'Hubungkan hasil skrining dengan data cuaca nyata dan simpan riwayat kebun secara aman di Supabase.',
    icon: CloudSun,
    tone: 'sky',
  },
];

export function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const [heroView, setHeroView] = useState<'photo' | '3d'>('3d');
  useBentoReveal(heroRef);

  return (
    <div ref={heroRef} className="min-h-screen bg-[#F3F4F1] text-[#18231D]">
      <PublicNavbar />

      <section className="mx-auto max-w-7xl px-4 pt-10 pb-14 sm:px-6 lg:px-8 lg:pt-14 lg:pb-18">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div data-bento className="lg:col-span-5">
            <h1 className="font-display text-4xl font-semibold tracking-tight text-[#18231D] sm:text-5xl lg:text-[50px] lg:leading-[1.08]">
              Understand Your Crops.{' '}
              <span className="text-[#174C38]">Grow With Confidence.</span>
            </h1>

            <p className="mt-5 max-w-xl text-base sm:text-[17px] leading-relaxed text-[#718078]">
              Teknologi AI untuk membantu petani mengenali kondisi tanaman tomat
              melalui analisis visual daun di perangkat dan informasi lingkungan
              berbasis data cuaca nyata.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link to="/diagnosis">
                <Button
                  size="lg"
                  className="w-full sm:w-auto rounded-full px-7"
                  rightIcon={<ArrowUpRight className="h-4 w-4 text-[#B8E986]" />}
                >
                  Mulai Diagnosis
                </Button>
              </Link>
              <a href="#cara-kerja">
                <Button
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-auto rounded-full px-7 bg-white"
                >
                  Pelajari PANENPULSE
                </Button>
              </a>
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-[#E6E8E3] pt-6 max-w-lg">
              <div>
                <p className="font-display text-xl font-semibold text-[#18231D] tabular-nums">
                  6 Kelas
                </p>
                <p className="mt-0.5 text-xs text-[#718078]">
                  Kondisi Daun Tomat
                </p>
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-[#18231D] tabular-nums">
                  224 px
                </p>
                <p className="mt-0.5 text-xs text-[#718078]">
                  MobileNetV3Small
                </p>
              </div>
              <div>
                <p className="font-display text-xl font-semibold text-[#18231D]">
                  Client-Side
                </p>
                <p className="mt-0.5 text-xs text-[#718078]">
                  ONNX WebGPU / WASM
                </p>
              </div>
            </div>
          </div>

          {/* Interactive 3D & Bento Showcase */}
          <div className="lg:col-span-7 min-w-0">
            <Card
              data-bento
              padded={false}
              className="overflow-hidden p-2.5 bg-white"
            >
              <div className="mb-2.5 flex items-center justify-between gap-2 px-1.5 pt-1">
                <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#18231D] min-w-0">
                  <IconTile tone="emerald" size="xs">
                    <Box className="h-3.5 w-3.5" />
                  </IconTile>
                  <span className="truncate">
                    {heroView === '3d'
                      ? 'Simulasi 3D Kebun'
                      : 'Visual Kebun Tomat'}
                  </span>
                </div>

                <div className="inline-flex shrink-0 rounded-full border border-[#E6E8E3] bg-[#F6F7F4] p-0.5">
                  <button
                    type="button"
                    onClick={() => setHeroView('3d')}
                    className={`whitespace-nowrap rounded-full px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
                      heroView === '3d'
                        ? 'bg-[#18231D] text-white'
                        : 'text-[#718078] hover:text-[#18231D]'
                    }`}
                  >
                    Simulasi 3D
                  </button>
                  <button
                    type="button"
                    onClick={() => setHeroView('photo')}
                    className={`whitespace-nowrap rounded-full px-2.5 sm:px-3 py-1 text-[10px] sm:text-[11px] font-medium transition-colors cursor-pointer ${
                      heroView === 'photo'
                        ? 'bg-[#18231D] text-white'
                        : 'text-[#718078] hover:text-[#18231D]'
                    }`}
                  >
                    Foto Kebun
                  </button>
                </div>
              </div>

              {heroView === '3d' ? (
                <Suspense
                  fallback={
                    <div className="relative h-[370px] sm:h-[450px] w-full overflow-hidden rounded-[18px] bg-[#F1F3EE]">
                      <img
                        src="/images/tomato-greenhouse.jpg"
                        alt="Memuat simulasi 3D kebun tomat"
                        className="h-full w-full object-cover opacity-80"
                      />
                    </div>
                  }
                >
                  <TomatoFarm3DScene />
                </Suspense>
              ) : (
                <div className="relative h-[370px] sm:h-[450px] w-full overflow-hidden rounded-[18px]">
                  <img
                    src="/images/tomato-greenhouse.jpg"
                    alt="Tanaman tomat sehat di dalam rumah kaca"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-2xl bg-[#18231D]/78 px-4 py-3 text-white backdrop-blur-md">
                    <div>
                      <p className="text-xs font-semibold">
                        Pemantauan Tanaman Tomat
                      </p>
                      <p className="text-[11px] text-white/75">
                        Skrining Visual & Lingkungan
                      </p>
                    </div>
                    <Link
                      to="/diagnosis"
                      aria-label="Buka AI Diagnosis"
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-[#18231D] transition-transform hover:scale-105"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              )}
            </Card>

            <div className="mt-3.5 grid gap-3.5 sm:grid-cols-3">
              <Card data-bento tone="green" className="p-4 flex flex-col justify-between">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-white/90">
                    AI Skrining Daun
                  </span>
                  <Link
                    to="/diagnosis"
                    aria-label="Coba AI Diagnosis"
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <p className="mt-2 font-display text-lg font-semibold">
                  ONNX Runtime
                </p>
              </Card>

              <Card data-bento className="p-4 space-y-2">
                <div className="flex items-center justify-between rounded-full bg-[#F6F7F4] px-3 py-1.5 text-xs">
                  <span className="inline-flex items-center gap-2 text-[#718078]">
                    <IconTile tone="amber" size="xs" className="h-6 w-6">
                      <Thermometer className="h-3 w-3" />
                    </IconTile>
                    Suhu
                  </span>
                  <span className="font-semibold text-[#18231D]">Open-Meteo</span>
                </div>
                <div className="flex items-center justify-between rounded-full bg-[#F6F7F4] px-3 py-1.5 text-xs">
                  <span className="inline-flex items-center gap-2 text-[#718078]">
                    <IconTile tone="sky" size="xs" className="h-6 w-6">
                      <Droplets className="h-3 w-3" />
                    </IconTile>
                    Kelembapan
                  </span>
                  <span className="font-semibold text-[#18231D]">BMKG / GPS</span>
                </div>
              </Card>

              <Card data-bento className="p-4 flex flex-col justify-between">
                <div className="flex items-center gap-2">
                  <IconTile tone="teal" size="xs">
                    <Wind className="h-3.5 w-3.5" />
                  </IconTile>
                  <span className="text-xs font-medium text-[#718078]">
                    Risiko Penyakit
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#18231D]">
                  Kewaspadaan berbasis suhu & kelembapan kebun secara real-time.
                </p>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="cara-kerja"
        className="border-y border-[#E6E8E3] bg-white py-16 lg:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#18231D]">
              Dari Foto Daun ke Keputusan Lapangan yang Lebih Terarah
            </h2>
            <p className="mt-2 text-sm text-[#718078]">
              Alur kerja sederhana yang dirancang untuk mudah digunakan di layar
              ponsel maupun desktop.
            </p>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.step} data-bento tone="soft" className="p-6">
                  <div className="flex items-center justify-between">
                    <IconTile tone={item.tone} size="lg">
                      <Icon className="h-5 w-5" />
                    </IconTile>
                    <span className="font-display text-xs font-semibold text-[#9AA49D]">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="mt-5 text-base font-semibold text-[#18231D]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#718078]">
                    {item.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* Supported Classes */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#18231D]">
              6 Kondisi Daun Tomat yang Didukung
            </h2>
            <p className="mt-1.5 text-sm text-[#718078]">
              Pemetaan kelas persis sesuai label pelatihan MobileNetV3Small.
            </p>
          </div>
          <Link to="/diseases">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full bg-white px-4"
              leftIcon={<BookOpen className="h-4 w-4 text-[#DC2626]" />}
            >
              Panduan Penyakit
            </Button>
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOMATO_DISEASE_CLASSES.map((cls) => {
            const guide = DISEASE_GUIDES[cls];
            const tileTone: IconTone =
              guide.severity === 'healthy'
                ? 'emerald'
                : guide.severity === 'danger'
                  ? 'coral'
                  : 'amber';
            const Icon =
              guide.severity === 'healthy'
                ? Sprout
                : guide.severity === 'danger'
                  ? ShieldAlert
                  : AlertTriangle;

            return (
              <Card key={cls} interactive className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2">
                      <IconTile tone={tileTone} size="xs">
                        <Icon className="h-3.5 w-3.5" />
                      </IconTile>
                      <span className="text-xs font-semibold text-[#18231D]">
                        {cls}
                      </span>
                    </div>
                    <span className="text-[11px] italic text-[#9AA49D]">
                      {guide.scientificName.split('(')[0]?.trim()}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-semibold text-[#18231D]">
                    {guide.indonesianName}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-[#718078]">
                    {guide.shortDescription}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Tech & Security */}
      <section className="border-t border-[#E6E8E3] bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            <Card tone="soft">
              <IconTile tone="indigo" size="md">
                <Cpu className="h-5 w-5" />
              </IconTile>
              <h3 className="mt-4 text-base font-semibold">
                AI Tanpa Server Berbayar
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#718078] leading-relaxed">
                Inferensi ONNX Runtime Web berjalan langsung di perangkat
                pengguna, menjaga privasi gambar dan menekan biaya operasional.
              </p>
            </Card>
            <Card tone="soft">
              <IconTile tone="sky" size="md">
                <CloudSun className="h-5 w-5" />
              </IconTile>
              <h3 className="mt-4 text-base font-semibold">
                Cuaca & Risiko Lingkungan
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#718078] leading-relaxed">
                Memantau suhu, kelembapan relatif, dan curah hujan dari sumber
                terverifikasi lengkap dengan stempel waktu observasi.
              </p>
            </Card>
            <Card tone="soft">
              <IconTile tone="emerald" size="md">
                <ShieldCheck className="h-5 w-5" />
              </IconTile>
              <h3 className="mt-4 text-base font-semibold">
                Keamanan Data Petani (RLS)
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#718078] leading-relaxed">
                Catatan kebun dan riwayat diagnosis disimpan di Supabase
                PostgreSQL dengan Row Level Security per pengguna.
              </p>
            </Card>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Card tone="green" className="p-8 sm:p-10">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
                Siap Memantau Kesehatan Tanaman Tomat Anda?
              </h2>
              <p className="mt-2 text-sm sm:text-base text-white/85 leading-relaxed">
                Mulai skrining visual daun tomat atau pantau kondisi cuaca kebun
                Anda sekarang secara gratis.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/diagnosis">
                <Button
                  size="lg"
                  className="rounded-full bg-white text-[#18231D] hover:bg-[#F3F4F1] w-full sm:w-auto px-6"
                >
                  Mulai Diagnosis
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button
                  variant="outline"
                  size="lg"
                  className="rounded-full border-white/35 bg-transparent text-white hover:bg-white/10 w-full sm:w-auto px-6"
                >
                  Buka Dashboard
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      </section>

      <footer className="border-t border-[#E6E8E3] bg-white py-8">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <BrandLogo to="/" />
          <p className="text-xs text-[#718078]">
            © {new Date().getFullYear()} PANENPULSE. Platform Skrining Awal
            Tanaman Tomat. Bukan pengganti diagnosis ahli agronomi.
          </p>
        </div>
      </footer>
    </div>
  );
}
