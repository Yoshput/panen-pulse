import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { MetricIllustration, type MetricIllustrationKind } from '@/components/ui/MetricIllustration';

type LessonId = 'photo' | 'humidity' | 'watering';

const LESSONS: Array<{
  id: LessonId;
  num: string;
  title: string;
  summary: string;
  kind: MetricIllustrationKind;
}> = [
  {
    id: 'photo',
    num: '01',
    title: 'Foto Daun Jarak 15–25 cm',
    summary: 'Gunakan cahaya merata tanpa membelakangi matahari agar bercak terlihat tajam.',
    kind: 'leaf-scan',
  },
  {
    id: 'humidity',
    num: '02',
    title: 'Waspadai Kelembapan > 80%',
    summary: 'Atur jarak tanam lega supaya udara mengalir dan spora jamur tidak berkembang.',
    kind: 'humidity',
  },
  {
    id: 'watering',
    num: '03',
    title: 'Siram Pangkal & Pangkas Bawah',
    summary: 'Fokuskan air di akar dan bersihkan daun tua agar spora tanah tidak memercik.',
    kind: 'farm',
  },
];

function AnimatedLessonVisual({ lessonId }: { lessonId: LessonId }) {
  if (lessonId === 'photo') {
    return (
      <svg viewBox="0 0 360 220" className="w-full h-52 sm:h-60 select-none">
        <defs>
          <linearGradient id="edu-l1-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E9F5FA" />
            <stop offset="100%" stopColor="#EFF6F0" />
          </linearGradient>
          <linearGradient id="edu-l1-leaf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#5FD38D" />
            <stop offset="100%" stopColor="#167A4A" />
          </linearGradient>
        </defs>
        <rect width="360" height="220" rx="18" fill="url(#edu-l1-bg)" />
        <motion.circle
          cx="58"
          cy="44"
          r="15"
          fill="#FBBF24"
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 3.2, repeat: Infinity }}
        />
        <path d="M180 185 V125" stroke="#145338" strokeWidth="4.5" strokeLinecap="round" />
        <motion.path
          d="M180 54 C144 62 122 92 132 124 C140 146 162 152 180 140 C198 152 220 146 228 124 C238 92 216 62 180 54 Z"
          fill="url(#edu-l1-leaf)"
          stroke="#B8E986"
          strokeWidth="2"
          animate={{ rotate: [0, 1.5, 0, -1.5, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '180px 140px' }}
        />
        <path
          d="M180 62 V138 M180 86 L156 78 M180 106 L148 100 M180 86 L204 78 M180 106 L212 100"
          stroke="#DCFCE7"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        <rect
          x="108"
          y="42"
          width="144"
          height="120"
          rx="18"
          fill="none"
          stroke="#1D9A5C"
          strokeWidth="2"
        />
        <path
          d="M122 42 H108 V56 M238 42 H252 V56 M122 162 H108 V148 M238 162 H252 V148"
          fill="none"
          stroke="#174C38"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <motion.line
          x1="118"
          x2="242"
          y1="54"
          y2="54"
          stroke="#34D399"
          strokeWidth="2.6"
          strokeLinecap="round"
          animate={{ y1: [54, 150, 54], y2: [54, 150, 54], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        />
      </svg>
    );
  }

  if (lessonId === 'humidity') {
    return (
      <svg viewBox="0 0 360 220" className="w-full h-52 sm:h-60 select-none">
        <defs>
          <linearGradient id="edu-l2-bg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#EFF6FA" />
            <stop offset="100%" stopColor="#E6EFE7" />
          </linearGradient>
        </defs>
        <rect width="360" height="220" rx="18" fill="url(#edu-l2-bg)" />
        <motion.g
          animate={{ x: [-14, 18, -14] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path
            d="M28 62 Q105 46 180 62 T332 58"
            fill="none"
            stroke="#38BDF8"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeDasharray="16 10"
          />
          <path
            d="M44 108 Q120 94 188 108 T320 104"
            fill="none"
            stroke="#2DD4BF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeDasharray="12 10"
          />
        </motion.g>
        <rect x="0" y="178" width="360" height="42" rx="0" fill="#7C5E46" />
        <rect x="0" y="174" width="360" height="6" fill="#9A785C" />
        {[112, 248].map((cx) => (
          <g key={cx}>
            <path d={`M${cx} 176 V84`} stroke="#145338" strokeWidth="5.5" strokeLinecap="round" />
            <ellipse cx={cx - 24} cy="102" rx="24" ry="11" transform={`rotate(-16 ${cx - 24} 102)`} fill="#22C55E" />
            <ellipse cx={cx + 24} cy="112" rx="24" ry="11" transform={`rotate(14 ${cx + 24} 112)`} fill="#1D9A5C" />
            <ellipse cx={cx - 22} cy="138" rx="22" ry="10" transform={`rotate(-10 ${cx - 22} 138)`} fill="#16A34A" />
            <ellipse cx={cx + 22} cy="146" rx="22" ry="10" transform={`rotate(10 ${cx + 22} 146)`} fill="#15803D" />
          </g>
        ))}
        <motion.g
          animate={{ y: [-4, 4, -4], opacity: [0.65, 1, 0.65] }}
          transition={{ duration: 2.2, repeat: Infinity }}
        >
          <circle cx="180" cy="78" r="5" fill="#D97706" stroke="#FFFFFF" strokeWidth="1.4" />
          <circle cx="165" cy="128" r="4.5" fill="#1D9A5C" stroke="#FFFFFF" strokeWidth="1.4" />
        </motion.g>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 360 220" className="w-full h-52 sm:h-60 select-none">
      <rect width="360" height="220" rx="18" fill="#F2F8F4" />
      <rect x="0" y="168" width="360" height="52" fill="#785A42" />
      <rect x="0" y="164" width="360" height="6" fill="#9A785C" />
      <path d="M180 166 V48" stroke="#145338" strokeWidth="6.5" strokeLinecap="round" />
      <ellipse cx="144" cy="76" rx="30" ry="13" transform="rotate(-14 144 76)" fill="#22C55E" />
      <ellipse cx="216" cy="80" rx="30" ry="13" transform="rotate(14 216 80)" fill="#1D9A5C" />
      <ellipse cx="140" cy="110" rx="28" ry="12" transform="rotate(-10 140 110)" fill="#16A34A" />
      <ellipse cx="220" cy="112" rx="28" ry="12" transform="rotate(10 220 112)" fill="#15803D" />
      <circle cx="164" cy="96" r="7.5" fill="#EF4444" />
      <circle cx="198" cy="102" r="7" fill="#EF4444" />
      <rect x="78" y="136" width="42" height="10" rx="5" fill="#0F766E" />
      <motion.g
        animate={{ y: [0, 14], opacity: [0.95, 0] }}
        transition={{ duration: 1.15, repeat: Infinity, ease: 'easeIn' }}
      >
        <circle cx="134" cy="148" r="3.8" fill="#38BDF8" />
        <circle cx="152" cy="152" r="3.8" fill="#0284C7" />
        <circle cx="168" cy="149" r="3.2" fill="#38BDF8" />
      </motion.g>
      <line x1="258" y1="126" x2="258" y2="164" stroke="#174C38" strokeWidth="1.6" strokeDasharray="3 3" />
      <text x="266" y="148" fontSize="11" fontWeight="600" fill="#174C38">
        +25 cm bersih
      </text>
    </svg>
  );
}

/**
 * Lightweight, smooth animated visual education showcase embedded directly on LandingPage.
 */
export function LandingEducationShowcase() {
  const [activeId, setActiveId] = useState<LessonId>('photo');

  return (
    <section
      id="edukasi"
      className="border-t border-[#E4E7E0] bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2
              data-gsap-heading
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#18231D]"
            >
              Pahami Perawatan Kebun Lewat Simulasi Visual
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#5E6D64]">
              Arahkan kursor atau ketuk salah satu topik untuk melihat ilustrasi animasinya.
            </p>
          </div>

          <Link to="/education" className="shrink-0">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full bg-[#F7F8F5] px-5 font-semibold"
              rightIcon={<ArrowUpRight className="h-4 w-4 text-[#174C38]" />}
            >
              Buka Edukasi Lengkap
            </Button>
          </Link>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-12 items-center">
          <div className="lg:col-span-5 space-y-3">
            {LESSONS.map((lesson) => {
              const isActive = activeId === lesson.id;
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveId(lesson.id)}
                  onMouseEnter={() => setActiveId(lesson.id)}
                  className={`relative w-full text-left rounded-[22px] border p-4 sm:p-5 transition-all cursor-pointer ${
                    isActive
                      ? 'border-[#174C38]/35 bg-[#F4FAF6] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_12px_28px_-10px_rgba(23,76,56,0.14)]'
                      : 'border-[#E2E8DF] bg-white hover:border-[#C5D3C2]'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    <MetricIllustration kind={lesson.kind} size="xs" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-sm sm:text-base font-semibold text-[#18231D]">
                          {lesson.title}
                        </h3>
                        <span className="text-xs font-semibold text-[#9AA69E] tabular-nums">
                          {lesson.num}
                        </span>
                      </div>
                      <p className="mt-1 text-xs sm:text-[13px] leading-relaxed text-[#5E6D64]">
                        {lesson.summary}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-[26px] border border-[#DCE5DA] bg-gradient-to-b from-[#FFFFFF] to-[#F3F7F2] p-4 sm:p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_18px_46px_-12px_rgba(20,38,28,0.1)]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeId}
                  initial={{ opacity: 0, y: 8, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.985 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  <AnimatedLessonVisual lessonId={activeId} />
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
