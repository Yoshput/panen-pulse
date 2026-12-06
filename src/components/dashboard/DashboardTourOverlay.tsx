import { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ChevronLeft,
  ChevronRight,
  CloudSun,
  Compass,
  History,
  LayoutGrid,
  MapPin,
  ScanLine,
  Sparkles,
  Sprout,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const DASHBOARD_TOUR_STORAGE_KEY = 'panenpulse_dashboard_tour_done_v1';

interface TourStep {
  id: string;
  /** CSS selectors checked in priority order; first visible element gets the spotlight. */
  selectors?: string[];
  title: string;
  description: string;
  howToUse: string;
  icon: typeof Compass;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'welcome',
    title: 'Selamat Datang di Dashboard PANENPULSE',
    description:
      'Ikuti tur singkat ini untuk mengenal seluruh menu navigasi serta cara memantau kebun tomat dan mendeteksi penyakit daun dengan cepat.',
    howToUse:
      'Tekan "Mulai Tour" untuk berjalan langkah demi langkah, atau "Lewati" jika sudah terbiasa.',
    icon: Sparkles,
  },
  {
    id: 'nav-menu',
    selectors: ['[data-tour="nav-sidebar"]', '[data-tour="nav-mobile"]'],
    title: 'Menu Navigasi Utama',
    description:
      'Semua fitur PANENPULSE tersusun di sini: Dashboard, AI Diagnosis, Kebun Saya, Cuaca, Riwayat, Analitik, Info Penyakit, Edukasi, hingga Pengaturan.',
    howToUse:
      'Pilih menu yang ingin dibuka. Di layar desktop, Anda juga bisa menekan tombol panah hijau di tepi sidebar untuk menciutkan atau memperluas menu.',
    icon: LayoutGrid,
  },
  {
    id: 'nav-diagnosis',
    selectors: ['[data-tour="nav-diagnosis"]', '[data-tour="mobile-scan"]'],
    title: 'Menu AI Diagnosis (Scan Daun)',
    description:
      'Inti pemindai penyakit daun tomat berbasis AI (MobileNetV3Small ONNX) yang berjalan langsung di perangkat Anda.',
    howToUse:
      'Buka menu ini, ambil foto daun dari jarak 15–25 cm dengan cahaya merata (atau unggah dari galeri), lalu klik Analisis untuk melihat hasil dan langkah penanganan.',
    icon: ScanLine,
  },
  {
    id: 'nav-farms',
    selectors: ['[data-tour="nav-farms"]', '[data-tour="mobile-more"]'],
    title: 'Menu Kebun Saya & Denah 3D',
    description:
      'Kelola daftar kebun tomat Anda dan buka visualisasi bedengan 3D interaktif untuk memantau pertumbuhan tiap petak tanaman.',
    howToUse:
      'Tambahkan kebun baru, ketuk kartunya untuk membuka denah 3D, tanam bibit, geser simulasi waktu tumbuh, dan pantau badge penyakit pada tiap tanaman.',
    icon: Sprout,
  },
  {
    id: 'nav-history',
    selectors: ['[data-tour="nav-history"]', '[data-tour="mobile-history"]'],
    title: 'Menu Riwayat & Cetak Laporan PDF',
    description:
      'Seluruh hasil pemindaian yang Anda simpan akan terekam rapi dan terlindungi per akun.',
    howToUse:
      'Gunakan filter penyakit/kebun/rentang waktu untuk mencari rekaman lama, atau tekan "Cetak Laporan PDF" untuk mengunduh laporan A4 lengkap beserta foto daun.',
    icon: History,
  },
  {
    id: 'header-actions',
    selectors: ['[data-tour="dashboard-header-actions"]'],
    title: 'Filter Kebun & Aksi Cepat',
    description:
      'Ganti cakupan kebun yang ingin dipantau di Dashboard atau langsung mulai pemindaian baru dari tombol pintas ini.',
    howToUse:
      'Pilih nama kebun di dropdown lokasi agar cuaca dan statistik langsung menyesuaikan kebun tersebut, lalu klik "Mulai Diagnosis" kapan saja.',
    icon: MapPin,
  },
  {
    id: 'weather-scanner',
    selectors: ['[data-tour="dashboard-weather-scanner"]'],
    title: 'Pantauan Cuaca & Pemindai Cepat',
    description:
      'Menampilkan suhu udara, kecepatan angin, dan kelembapan real-time di lokasi kebun Anda beserta pintasan kamera AI.',
    howToUse:
      'Perhatikan angka Kelembapan — jika di atas 80%, risiko jamur daun (seperti Hawar Daun) meningkat. Klik "Pindai" segera saat menemukan bercak mencurigakan.',
    icon: CloudSun,
  },
  {
    id: 'metrics',
    selectors: ['[data-tour="dashboard-metrics"]'],
    title: 'Ringkasan Kesehatan & Risiko Kebun',
    description:
      'Empat kartu ini merangkum persentase daun sehat, total diagnosis akun, kasus dugaan gejala, dan status risiko cuaca hari ini.',
    howToUse:
      'Pantau secara berkala untuk menilai tren kesehatan kebun. Anda dapat mengulang panduan ini kapan saja lewat tombol "Tour" di atas atau Pengaturan → Cara Menggunakan.',
    icon: Activity,
  },
];

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function findVisibleTarget(selectors?: string[]): HTMLElement | null {
  if (!selectors || typeof document === 'undefined') return null;
  for (const sel of selectors) {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    if (rect.width > 4 && rect.height > 4) {
      return el;
    }
  }
  return null;
}

export function DashboardTourOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [spotlight, setSpotlight] = useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));

  const currentStep = TOUR_STEPS[stepIndex] ?? TOUR_STEPS[0]!;
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === TOUR_STEPS.length - 1;

  const finishTour = useCallback(() => {
    try {
      window.localStorage.setItem(DASHBOARD_TOUR_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors
    }
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (open) {
      setStepIndex(0);
    }
  }, [open]);

  const measureSpotlight = useCallback(() => {
    if (!open) return;
    setViewport({ w: window.innerWidth, h: window.innerHeight });

    const target = findVisibleTarget(currentStep.selectors);
    if (!target) {
      setSpotlight(null);
      return;
    }

    const rect = target.getBoundingClientRect();
    const pad = 8;
    setSpotlight({
      top: Math.max(6, rect.top - pad),
      left: Math.max(6, rect.left - pad),
      width: Math.min(window.innerWidth - 12, rect.width + pad * 2),
      height: Math.min(window.innerHeight - 12, rect.height + pad * 2),
    });
  }, [open, currentStep.selectors]);

  useEffect(() => {
    if (!open) return;

    const target = findVisibleTarget(currentStep.selectors);
    if (target) {
      const rect = target.getBoundingClientRect();
      const outOfView =
        rect.top < 72 || rect.bottom > window.innerHeight - 90;
      if (outOfView) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    measureSpotlight();
    const t1 = window.setTimeout(measureSpotlight, 240);
    const t2 = window.setTimeout(measureSpotlight, 520);

    window.addEventListener('resize', measureSpotlight);
    window.addEventListener('scroll', measureSpotlight, true);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.removeEventListener('resize', measureSpotlight);
      window.removeEventListener('scroll', measureSpotlight, true);
    };
  }, [open, stepIndex, currentStep.selectors, measureSpotlight]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finishTour();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        if (isLast) finishTour();
        else setStepIndex((prev) => Math.min(TOUR_STEPS.length - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setStepIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, isLast, finishTour]);

  if (!open || typeof document === 'undefined') return null;

  const Icon = currentStep.icon;
  const progressPct = ((stepIndex + 1) / TOUR_STEPS.length) * 100;

  // Smart tooltip placement that never overflows viewport edges
  const cardWidth = Math.min(370, viewport.w - 24);
  const estimatedCardH = 268;
  let cardStyle: { top?: number; left?: number } = {};

  if (!spotlight) {
    cardStyle = {
      top: Math.max(20, Math.round((viewport.h - estimatedCardH) / 2)),
      left: Math.max(12, Math.round((viewport.w - cardWidth) / 2)),
    };
  } else {
    const isLeftSidebarTarget =
      viewport.w >= 1024 && spotlight.left < 100 && spotlight.width < 300;
    if (isLeftSidebarTarget) {
      const rightX = spotlight.left + spotlight.width + 18;
      const centeredY = spotlight.top + spotlight.height / 2 - estimatedCardH / 2;
      cardStyle = {
        left: Math.min(viewport.w - cardWidth - 16, rightX),
        top: Math.max(16, Math.min(viewport.h - estimatedCardH - 16, centeredY)),
      };
    } else {
      const spaceBelow = viewport.h - (spotlight.top + spotlight.height);
      const spaceAbove = spotlight.top;
      const placeBelow = spaceBelow >= estimatedCardH + 20 || spaceBelow >= spaceAbove;
      const rawTop = placeBelow
        ? spotlight.top + spotlight.height + 16
        : spotlight.top - estimatedCardH - 16;
      const rawLeft = spotlight.left + spotlight.width / 2 - cardWidth / 2;
      cardStyle = {
        top: Math.max(14, Math.min(viewport.h - estimatedCardH - 14, rawTop)),
        left: Math.max(12, Math.min(viewport.w - cardWidth - 12, rawLeft)),
      };
    }
  }

  return createPortal(
    <AnimatePresence>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Panduan Tour Interaktif Dashboard"
        className="fixed inset-0 z-[120]"
      >
        {/* Backdrop when centered (Welcome step) or click-catcher */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
          onClick={finishTour}
          className={`fixed inset-0 ${
            spotlight ? 'bg-transparent' : 'bg-[#0A1610]/60 backdrop-blur-[2px]'
          }`}
        />

        {/* Animated Spotlight Cutout Ring */}
        {spotlight && (
          <motion.div
            initial={false}
            animate={{
              top: spotlight.top,
              left: spotlight.left,
              width: spotlight.width,
              height: spotlight.height,
            }}
            transition={{ type: 'spring', stiffness: 280, damping: 30 }}
            style={{
              boxShadow: '0 0 0 9999px rgba(10, 22, 16, 0.62)',
            }}
            className="pointer-events-none fixed rounded-[20px] ring-2 ring-[#B8E986]"
          >
            <motion.div
              animate={{ opacity: [0.45, 0.95, 0.45] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -inset-1 rounded-[22px] border-2 border-[#B8E986]/70"
            />
          </motion.div>
        )}

        {/* Animated Floating Instruction Card */}
        <motion.div
          key={currentStep.id}
          initial={{ opacity: 0, y: 12, scale: 0.97 }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            top: cardStyle.top,
            left: cardStyle.left,
          }}
          exit={{ opacity: 0, y: 8, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          style={{ width: cardWidth }}
          className="fixed z-10 overflow-hidden rounded-[24px] border border-[#DCE5DA] bg-white p-5 shadow-[0_24px_60px_-14px_rgba(10,22,16,0.42)]"
        >
          {/* Animated Step Progress Strip */}
          <div className="mb-3.5 h-1.5 w-full overflow-hidden rounded-full bg-[#EDF1EC]">
            <motion.div
              initial={false}
              animate={{ width: `${progressPct}%` }}
              transition={{ duration: 0.35, ease: 'easeOut' }}
              className="h-full rounded-full bg-gradient-to-r from-[#174C38] via-[#1D9A5C] to-[#74D862]"
            />
          </div>

          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#E8F5EE] text-[#174C38]">
                <Icon className="h-4.5 w-4.5" />
              </span>
              <div>
                <p className="text-[11px] font-semibold text-[#1D9A5C] tabular-nums">
                  Langkah {stepIndex + 1} dari {TOUR_STEPS.length}
                </p>
                <h3 className="font-display text-sm sm:text-[15px] font-semibold leading-snug text-[#18231D]">
                  {currentStep.title}
                </h3>
              </div>
            </div>
            <button
              type="button"
              onClick={finishTour}
              aria-label="Tutup panduan tour"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#718078] hover:bg-[#F3F5F0] hover:text-[#18231D] transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#45504A]">
            {currentStep.description}
          </p>

          <div className="mt-3 rounded-xl border border-[#DCE5DA] bg-[#F7FAF6] px-3 py-2.5 text-[11.5px] leading-relaxed text-[#174C38]">
            <span className="font-semibold">Cara pakai: </span>
            {currentStep.howToUse}
          </div>

          <div className="mt-4 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={finishTour}
              className="text-xs font-medium text-[#718078] hover:text-[#18231D] transition-colors cursor-pointer"
            >
              Lewati
            </button>

            <div className="flex items-center gap-2">
              {!isFirst && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="rounded-full px-3.5"
                  onClick={() => setStepIndex((prev) => Math.max(0, prev - 1))}
                  leftIcon={<ChevronLeft className="h-3.5 w-3.5" />}
                >
                  Kembali
                </Button>
              )}
              <Button
                type="button"
                size="sm"
                className="rounded-full px-4"
                onClick={() => {
                  if (isLast) finishTour();
                  else
                    setStepIndex((prev) =>
                      Math.min(TOUR_STEPS.length - 1, prev + 1)
                    );
                }}
                rightIcon={
                  !isLast ? <ChevronRight className="h-3.5 w-3.5" /> : undefined
                }
              >
                {isFirst ? 'Mulai Tour' : isLast ? 'Selesai' : 'Lanjut'}
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>,
    document.body
  );
}
