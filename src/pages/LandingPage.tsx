import { useRef } from 'react';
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
} from 'lucide-react';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { useBentoReveal } from '@/hooks/useBentoReveal';
import { TOMATO_DISEASE_CLASSES } from '@/types/domain';
import { DISEASE_GUIDES } from '@/data/diseases';

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Ambil atau Unggah Foto Daun',
    description:
      'Foto daun tomat langsung dari kamera ponsel atau unggah gambar dengan pencahayaan alami yang jelas.',
    icon: ScanLine,
  },
  {
    step: '02',
    title: 'Analisis ONNX di Perangkat',
    description:
      'Model MobileNetV3Small memproses gambar 224×224 langsung di browser menggunakan WebGPU/WASM.',
    icon: Cpu,
  },
  {
    step: '03',
    title: 'Pantau Cuaca & Riwayat Kebun',
    description:
      'Hubungkan hasil skrining dengan data cuaca nyata dan simpan riwayat kebun secara aman di Supabase.',
    icon: CloudSun,
  },
];

export function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  useBentoReveal(heroRef);

  return (
    <div ref={heroRef} className="min-h-screen bg-[#F3F4F1] text-[#18231D]">
      <PublicNavbar />

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-10 pb-16 sm:px-6 lg:px-8 lg:pt-16 lg:pb-20">
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
          <div data-bento className="lg:col-span-6">
            <h1 className="font-display text-4xl font-semibold tracking-tight text-[#18231D] sm:text-5xl lg:text-[54px] lg:leading-[1.08]">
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
                  rightIcon={<ArrowUpRight className="h-4 w-4" />}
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

          {/* Bento Showcase */}
          <div className="lg:col-span-6">
            <div className="grid gap-3.5 sm:grid-cols-12">
              <div
                data-bento
                className="sm:col-span-7 flex overflow-hidden rounded-[22px] border border-[#E6E8E3] bg-white p-2"
              >
                <div className="relative h-64 sm:h-full sm:min-h-[300px] w-full overflow-hidden rounded-[16px]">
                  <img
                    src="/images/tomato-greenhouse.jpg"
                    alt="Tanaman tomat sehat di dalam rumah kaca"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between rounded-2xl bg-[#18231D]/78 px-3.5 py-2.5 text-white backdrop-blur-md">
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
              </div>

              <div className="sm:col-span-5 flex flex-col gap-3.5">
                <Card
                  data-bento
                  tone="green"
                  className="flex-1 flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-white/85">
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
                  <div className="mt-4">
                    <p className="font-display text-2xl font-semibold tracking-tight">
                      ONNX Runtime
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-white/80">
                      Berjalan langsung di perangkat tanpa server GPU berbayar.
                    </p>
                  </div>
                </Card>

                <Card data-bento className="space-y-2">
                  <p className="text-xs font-semibold text-[#18231D] mb-2">
                    Parameter Lingkungan
                  </p>
                  <div className="flex items-center justify-between rounded-full bg-[#F6F7F4] px-3 py-1.5 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#718078]">
                      <Thermometer className="h-3.5 w-3.5 text-[#174C38]" />
                      Suhu
                    </span>
                    <span className="font-semibold text-[#18231D]">Open-Meteo</span>
                  </div>
                  <div className="flex items-center justify-between rounded-full bg-[#F6F7F4] px-3 py-1.5 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#718078]">
                      <Droplets className="h-3.5 w-3.5 text-[#5588C8]" />
                      Kelembapan
                    </span>
                    <span className="font-semibold text-[#18231D]">BMKG / GPS</span>
                  </div>
                  <div className="flex items-center justify-between rounded-full bg-[#F6F7F4] px-3 py-1.5 text-xs">
                    <span className="inline-flex items-center gap-1.5 text-[#718078]">
                      <Wind className="h-3.5 w-3.5 text-[#718078]" />
                      Risiko Jamur
                    </span>
                    <span className="font-semibold text-[#174C38]">Terukur</span>
                  </div>
                </Card>
              </div>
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
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#18231D] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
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
              leftIcon={<BookOpen className="h-4 w-4" />}
            >
              Panduan Penyakit
            </Button>
          </Link>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {TOMATO_DISEASE_CLASSES.map((cls) => {
            const guide = DISEASE_GUIDES[cls];
            return (
              <Card key={cls} interactive className="flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#174C38]">
                      {cls}
                    </span>
                    <span className="text-[11px] italic text-[#9AA49D]">
                      {guide.scientificName.split('(')[0]?.trim()}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-[#18231D]">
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
              <Cpu className="h-5 w-5 text-[#174C38]" />
              <h3 className="mt-4 text-base font-semibold">
                AI Tanpa Server Berbayar
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#718078] leading-relaxed">
                Inferensi ONNX Runtime Web berjalan langsung di perangkat
                pengguna, menjaga privasi gambar dan menekan biaya operasional.
              </p>
            </Card>
            <Card tone="soft">
              <CloudSun className="h-5 w-5 text-[#174C38]" />
              <h3 className="mt-4 text-base font-semibold">
                Cuaca & Risiko Lingkungan
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-[#718078] leading-relaxed">
                Memantau suhu, kelembapan relatif, dan curah hujan dari sumber
                terverifikasi lengkap dengan stempel waktu observasi.
              </p>
            </Card>
            <Card tone="soft">
              <ShieldCheck className="h-5 w-5 text-[#174C38]" />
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
