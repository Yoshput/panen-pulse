import { useState } from 'react';
import { motion } from 'framer-motion';
import { Scissors, Droplet } from 'lucide-react';
import { Card } from '@/components/ui/Card';

type WaterMethod = 'root' | 'overhead';

/**
 * Interactive watering & lower-leaf pruning simulator showing soil splash prevention.
 */
export function WateringPruningLab() {
  const [waterMethod, setWaterMethod] = useState<WaterMethod>('root');
  const [prunedLower, setPrunedLower] = useState(true);

  const isRecommended = waterMethod === 'root' && prunedLower;

  return (
    <Card data-bento className="min-w-0 flex flex-col justify-between p-5 sm:p-6">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5DA] bg-[#F7FAF6] px-2.5 py-0.5 text-[11px] font-semibold text-[#174C38]">
              <Scissors className="h-3 w-3 text-[#1D9A5C]" />
              Praktik Perawatan Kebun
            </span>
            <h2 className="mt-2 font-display text-lg font-semibold text-[#18231D]">
              Teknik Siram &amp; Pangkas Daun Bawah
            </h2>
          </div>

          <span
            className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${
              isRecommended
                ? 'border-[#BFE4CE] bg-[#ECFDF5] text-[#15803D]'
                : 'border-[#F3DEB4] bg-[#FFFBEB] text-[#B45309]'
            }`}
          >
            {isRecommended ? 'Minim Percikan Tanah' : 'Rentan Percikan Spora'}
          </span>
        </div>

        {/* Two Simple Interactive Toggles */}
        <div className="mt-4 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              setWaterMethod((m) => (m === 'root' ? 'overhead' : 'root'))
            }
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              waterMethod === 'root'
                ? 'border-[#174C38] bg-[#174C38] text-white'
                : 'border-[#F3C5C4] bg-[#FEF2F2] text-[#B91C1C]'
            }`}
          >
            <Droplet className="h-3.5 w-3.5" />
            {waterMethod === 'root' ? 'Siram Pangkal Batang' : 'Siram Dari Atas Daun'}
          </button>

          <button
            type="button"
            onClick={() => setPrunedLower((p) => !p)}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
              prunedLower
                ? 'border-[#1D9A5C] bg-[#ECFDF5] text-[#15803D]'
                : 'border-[#DCE5DA] bg-[#F7FAF6] text-[#5E6D64]'
            }`}
          >
            <Scissors className="h-3.5 w-3.5" />
            {prunedLower ? 'Daun Bawah Dipangkas' : 'Daun Menyentuh Tanah'}
          </button>
        </div>

        {/* Animated Garden Cutaway Scene */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-[#DCE5DA] bg-gradient-to-b from-[#F5FAF8] to-[#EAF3EC] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
          <svg
            viewBox="0 0 360 185"
            className="w-full h-44 sm:h-48 select-none"
            role="img"
            aria-label="Simulasi penyiraman dan pemangkasan daun bawah tomat"
          >
            {/* Soil Layer */}
            <rect x="0" y="142" width="360" height="43" fill="#785A42" />
            <rect x="0" y="138" width="360" height="6" fill="#9A785C" />

            {/* Tomato Plant */}
            <path d="M180 142 V36" stroke="#145338" strokeWidth="6" strokeLinecap="round" />
            {/* Upper Healthy Leaves */}
            <ellipse cx="145" cy="60" rx="28" ry="12" transform="rotate(-14 145 60)" fill="#22C55E" />
            <ellipse cx="215" cy="64" rx="28" ry="12" transform="rotate(14 215 64)" fill="#1D9A5C" />
            <ellipse cx="142" cy="92" rx="26" ry="11" transform="rotate(-10 142 92)" fill="#16A34A" />
            <ellipse cx="218" cy="94" rx="26" ry="11" transform="rotate(10 218 94)" fill="#15803D" />
            <circle cx="164" cy="80" r="7" fill="#EF4444" />
            <circle cx="198" cy="86" r="6.5" fill="#EF4444" />

            {/* Lower Touching Leaves (animated fade/slide out when pruned) */}
            <motion.g
              animate={{
                opacity: prunedLower ? 0.14 : 1,
                y: prunedLower ? 10 : 0,
              }}
              transition={{ duration: 0.35 }}
            >
              <ellipse
                cx="148"
                cy="128"
                rx="26"
                ry="10"
                transform="rotate(8 148 128)"
                fill={prunedLower ? '#94A3B8' : '#CA8A04'}
              />
              <ellipse
                cx="212"
                cy="130"
                rx="26"
                ry="10"
                transform="rotate(-8 212 130)"
                fill={prunedLower ? '#94A3B8' : '#CA8A04'}
              />
            </motion.g>

            {/* Clearance Measurement When Pruned */}
            {prunedLower && (
              <g>
                <line x1="262" y1="106" x2="262" y2="138" stroke="#174C38" strokeWidth="1.6" strokeDasharray="3 3" />
                <text x="270" y="125" fontSize="10.5" fontWeight="600" fill="#174C38">
                  +25 cm bersih
                </text>
              </g>
            )}

            {/* Animated Water Drops */}
            {waterMethod === 'root' ? (
              <g>
                {/* Nozzle at Root Base */}
                <rect x="86" y="114" width="38" height="10" rx="5" fill="#0F766E" />
                <motion.g
                  animate={{ y: [0, 12], opacity: [0.95, 0] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: 'easeIn' }}
                >
                  <circle cx="136" cy="128" r="3.5" fill="#38BDF8" />
                  <circle cx="152" cy="130" r="3.5" fill="#0284C7" />
                  <circle cx="166" cy="129" r="3" fill="#38BDF8" />
                </motion.g>
              </g>
            ) : (
              <g>
                {/* Overhead Drops Hitting Leaves & Splashing Mud Upward */}
                <motion.g
                  animate={{ y: [0, 96], opacity: [0.9, 0.2] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }}
                >
                  <circle cx="145" cy="16" r="3" fill="#3B82F6" />
                  <circle cx="182" cy="12" r="3" fill="#3B82F6" />
                  <circle cx="215" cy="18" r="3" fill="#3B82F6" />
                </motion.g>
                {/* Soil Splash Dots Upwards */}
                <motion.g
                  animate={{ y: [0, -24, 0], opacity: [0.2, 0.95, 0.2] }}
                  transition={{ duration: 1.3, repeat: Infinity }}
                >
                  <circle cx="148" cy="136" r="3.2" fill="#92400E" />
                  <circle cx="210" cy="136" r="3.2" fill="#92400E" />
                  <circle cx="170" cy="134" r="2.8" fill="#B45309" />
                </motion.g>
              </g>
            )}
          </svg>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-[#DCE5DA] bg-[#F8FAF7] p-3.5">
        <p className="text-xs sm:text-[13px] font-semibold text-[#18231D]">
          {waterMethod === 'root'
            ? 'Penyiraman pangkal menjaga daun tetap kering sepanjang malam.'
            : 'Menyiram dari atas memercikkan spora tanah ke daun bawah.'}
        </p>
        <p className="mt-1 text-xs leading-relaxed text-[#5E6D64]">
          {prunedLower
            ? 'Memangkas daun tua 20–30 cm dari permukaan tanah mencegah jalur penularan awal jamur Target Spot & Early Blight.'
            : 'Daun yang menyentuh tanah langsung menyerap kelembapan tanah dan spora patogen.'}
        </p>
      </div>
    </Card>
  );
}
