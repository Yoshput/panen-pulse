import { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Camera } from 'lucide-react';
import { Card } from '@/components/ui/Card';

type PhotoMode = 'optimal' | 'backlight' | 'too-far';

const MODES: Record<
  PhotoMode,
  {
    label: string;
    badge: string;
    isGood: boolean;
    title: string;
    tip: string;
  }
> = {
  optimal: {
    label: 'Cahaya Merata',
    badge: 'Ideal untuk AI',
    isGood: true,
    title: 'Jarak 15–25 cm & Cahaya Menyebar',
    tip: 'Helai daun mengisi 60–80% bingkai kamera tanpa bayangan keras sehingga tekstur bercak terbaca akurat.',
  },
  backlight: {
    label: 'Lawan Matahari',
    badge: 'Silau & Gelap',
    isGood: false,
    title: 'Matahari Berada di Belakang Daun',
    tip: 'Punggung kamera menatap cahaya membuat warna daun terlihat gelap/siluet dan menutupi pola spora.',
  },
  'too-far': {
    label: 'Terlalu Jauh',
    badge: 'Detail Hilang',
    isGood: false,
    title: 'Objek Daun Terlalu Kecil di Latar',
    tip: 'Tanah dan latar belakang mendominasi gambar sehingga ciri bercak halus sulit dipisahkan oleh model.',
  },
};

/**
 * Interactive animated illustration showing proper leaf-photography distance and lighting.
 */
export function PhotoAngleLab() {
  const [mode, setMode] = useState<PhotoMode>('optimal');
  const active = MODES[mode];

  return (
    <Card data-bento className="min-w-0 flex flex-col justify-between p-5 sm:p-6">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5DA] bg-[#F7FAF6] px-2.5 py-0.5 text-[11px] font-semibold text-[#174C38]">
              <Camera className="h-3 w-3 text-[#1D9A5C]" />
              Simulasi Pemotretan
            </span>
            <h2 className="mt-2 font-display text-lg font-semibold text-[#18231D]">
              Cara Memfoto Daun Agar Akurat
            </h2>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${
              active.isGood
                ? 'border-[#BFE4CE] bg-[#ECFDF5] text-[#15803D]'
                : 'border-[#F3C5C4] bg-[#FEF2F2] text-[#B91C1C]'
            }`}
          >
            {active.isGood ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5" />
            )}
            {active.badge}
          </span>
        </div>

        {/* Mode Selector Pills */}
        <div className="mt-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih skenario foto">
          {(Object.keys(MODES) as PhotoMode[]).map((key) => {
            const selected = mode === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setMode(key)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                  selected
                    ? 'border-[#174C38] bg-[#174C38] text-white shadow-xs'
                    : 'border-[#DCE5DA] bg-[#F7FAF6] text-[#5E6D64] hover:border-[#B6C8B4] hover:text-[#18231D]'
                }`}
              >
                {MODES[key].label}
              </button>
            );
          })}
        </div>

        {/* Interactive Animated Stage */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-[#DCE5DA] bg-gradient-to-b from-[#F4FAF6] via-[#EDF5EF] to-[#E3EEE6] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
          <svg
            viewBox="0 0 360 190"
            className="w-full h-44 sm:h-48 select-none"
            role="img"
            aria-label={`Ilustrasi pemotretan: ${active.label}`}
          >
            <defs>
              <linearGradient id="photo-sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={mode === 'backlight' ? '#FFE4B5' : '#E8F4FA'} />
                <stop offset="100%" stopColor="#F1F7F2" />
              </linearGradient>
              <linearGradient id="photo-leaf" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={mode === 'backlight' ? '#2B3B31' : '#5FD38D'} />
                <stop offset="100%" stopColor={mode === 'backlight' ? '#16211A' : '#177A4D'} />
              </linearGradient>
              <radialGradient id="sun-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FDE047" stopOpacity="0.95" />
                <stop offset="60%" stopColor="#F59E0B" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Background */}
            <rect width="360" height="190" rx="14" fill="url(#photo-sky)" />

            {/* Moving Sun Source */}
            <motion.g
              animate={{
                x: mode === 'backlight' ? 180 : 62,
                y: mode === 'backlight' ? 38 : 34,
                scale: mode === 'backlight' ? 1.25 : 0.95,
              }}
              transition={{ type: 'spring', stiffness: 180, damping: 20 }}
            >
              <circle r="34" fill="url(#sun-glow)" />
              <circle r="13" fill="#FBBF24" stroke="#FFFBEB" strokeWidth="2" />
              {mode === 'backlight' && (
                <motion.g
                  animate={{ opacity: [0.25, 0.7, 0.25] }}
                  transition={{ duration: 1.8, repeat: Infinity }}
                >
                  <line x1="-22" y1="16" x2="-38" y2="38" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                  <line x1="0" y1="20" x2="0" y2="48" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                  <line x1="22" y1="16" x2="38" y2="38" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
                </motion.g>
              )}
            </motion.g>

            {/* Foliage Ground Strip */}
            <path
              d="M0 156 Q90 144 180 156 T360 152 L360 190 L0 190 Z"
              fill="#D4E4D4"
            />

            {/* Tomato Leaf Target (scales down when too-far) */}
            <motion.g
              animate={{
                scale: mode === 'too-far' ? 0.54 : 1,
                y: mode === 'too-far' ? 18 : 0,
              }}
              transition={{ type: 'spring', stiffness: 220, damping: 22 }}
              style={{ transformOrigin: '180px 105px' }}
            >
              {/* Stem */}
              <path
                d="M180 154 C180 130 180 112 180 86"
                stroke="#145338"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {/* Main Leaf Blade */}
              <motion.path
                d="M180 50 C145 58 124 85 132 114 C139 135 162 142 180 132 C198 142 221 135 228 114 C236 85 215 58 180 50 Z"
                fill="url(#photo-leaf)"
                stroke={mode === 'backlight' ? '#111914' : '#B8E986'}
                strokeWidth="2"
                animate={{ rotate: [0, 1.4, 0, -1.4, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                style={{ transformOrigin: '180px 128px' }}
              />
              {/* Leaf Midrib & Veins */}
              <path
                d="M180 57 V130 M180 80 L158 72 M180 98 L150 92 M180 80 L202 72 M180 98 L210 92"
                stroke={mode === 'backlight' ? '#36493D' : '#DCFCE7'}
                strokeWidth="1.6"
                strokeLinecap="round"
                opacity="0.8"
              />
              {/* Sample Visible Lesion Spot for AI Demo */}
              <circle
                cx="196"
                cy="96"
                r="7.5"
                fill={mode === 'backlight' ? '#101813' : '#92400E'}
                opacity={mode === 'backlight' ? 0.45 : 0.9}
              />
              <circle
                cx="196"
                cy="96"
                r="10.5"
                fill="none"
                stroke={mode === 'backlight' ? '#1F2D24' : '#FACC15'}
                strokeWidth="1.8"
                opacity="0.75"
              />
            </motion.g>

            {/* Animated Camera Viewfinder Reticle */}
            <motion.g
              animate={{
                scale: mode === 'too-far' ? [0.98, 1.03, 0.98] : 1,
                x: mode === 'too-far' ? [0, 3, -3, 0] : 0,
              }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '180px 96px' }}
            >
              <rect
                x="114"
                y="40"
                width="132"
                height="110"
                rx="16"
                fill="none"
                stroke={active.isGood ? '#1D9A5C' : '#DC2626'}
                strokeWidth="2"
                strokeDasharray={active.isGood ? 'none' : '6 5'}
              />
              {/* Corner Focus Brackets */}
              <path
                d="M126 40 H114 V52 M234 40 H246 V52 M126 150 H114 V138 M234 150 H246 V138"
                fill="none"
                stroke={active.isGood ? '#174C38' : '#B91C1C'}
                strokeWidth="3"
                strokeLinecap="round"
              />
            </motion.g>

            {/* Laser Scan Beam when Optimal */}
            {mode === 'optimal' && (
              <motion.line
                x1="122"
                x2="238"
                y1="52"
                y2="52"
                stroke="#34D399"
                strokeWidth="2.4"
                strokeLinecap="round"
                animate={{ y1: [50, 140, 50], y2: [50, 140, 50], opacity: [0.45, 0.95, 0.45] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}

            {/* Distance Indicator Badge Inside Scene */}
            <g transform="translate(14, 152)">
              <rect
                width="118"
                height="24"
                rx="12"
                fill="rgba(255,255,255,0.9)"
                stroke="#DCE5DA"
              />
              <text
                x="59"
                y="15.5"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="600"
                fill="#18231D"
              >
                {mode === 'too-far' ? 'Jarak: > 60 cm' : 'Jarak: 15–25 cm'}
              </text>
            </g>
          </svg>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-[#DCE5DA] bg-[#F8FAF7] p-3.5">
        <p className="text-xs sm:text-[13px] font-semibold text-[#18231D]">
          {active.title}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[#5E6D64]">{active.tip}</p>
      </div>
    </Card>
  );
}
