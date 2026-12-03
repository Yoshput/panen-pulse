import { useState } from 'react';
import { motion } from 'framer-motion';
import { Wind, Droplets } from 'lucide-react';
import { Card } from '@/components/ui/Card';

type SpacingMode = 'wide' | 'dense';

/**
 * Interactive microclimate simulator demonstrating how high humidity + dense spacing triggers fungal spores.
 */
export function SporeMicroclimateLab() {
  const [rh, setRh] = useState(72);
  const [spacing, setSpacing] = useState<SpacingMode>('wide');

  const effectiveScore = rh + (spacing === 'dense' ? 8 : 0);
  const risk =
    effectiveScore >= 86
      ? {
          level: 'Risiko Tinggi',
          badge: 'border-[#F3C5C4] bg-[#FEF2F2] text-[#B91C1C]',
          summary:
            'Embun bertahan lama di permukaan daun. Spora jamur mudah berkecambah dan menular antar daun yang bersentuhan.',
          action: 'Buka kanopi dengan pemangkasan ringan dan pantau fitur Cuaca.',
          sporeCount: 7,
        }
      : effectiveScore >= 76
        ? {
            level: 'Waspada Spora',
            badge: 'border-[#F3DEB4] bg-[#FFFBEB] text-[#B45309]',
            summary:
              'Kelembapan mulai mendukung pertumbuhan spora, terutama di daun bagian bawah yang teduh.',
            action: 'Jaga jarak tanam tetap lega dan hindari penyiraman sore hari.',
            sporeCount: 4,
          }
        : {
            level: 'Kondisi Aman',
            badge: 'border-[#BFE4CE] bg-[#ECFDF5] text-[#15803D]',
            summary:
              'Sirkulasi udara mengalir lancar sehingga permukaan daun cepat kering dan spora sulit menempel.',
            action: 'Pertahankan jarak tanam 50–60 cm serta pemantauan rutin.',
            sporeCount: 1,
          };

  const sporePoints = [
    { x: 145, y: 82 },
    { x: 175, y: 66 },
    { x: 205, y: 92 },
    { x: 162, y: 112 },
    { x: 222, y: 74 },
    { x: 188, y: 122 },
    { x: 132, y: 100 },
  ].slice(0, risk.sporeCount);

  return (
    <Card data-bento className="min-w-0 flex flex-col justify-between p-5 sm:p-6">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5DA] bg-[#F7FAF6] px-2.5 py-0.5 text-[11px] font-semibold text-[#174C38]">
              <Droplets className="h-3 w-3 text-[#2563EB]" />
              Simulator Mikro-Iklim
            </span>
            <h2 className="mt-2 font-display text-lg font-semibold text-[#18231D]">
              Kenapa Kelembapan &gt;80% Berbahaya?
            </h2>
          </div>

          <span
            className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${risk.badge}`}
          >
            {risk.level}
          </span>
        </div>

        {/* Interactive Controls */}
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#DCE5DA] bg-[#F7FAF6] px-3.5 py-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-[#18231D]">
              <span>Kelembapan Udara</span>
              <span className="tabular-nums text-[#174C38]">{rh}%</span>
            </div>
            <input
              type="range"
              min={55}
              max={95}
              value={rh}
              onChange={(e) => setRh(Number(e.target.value))}
              aria-label="Atur kelembapan udara"
              className="mt-2 h-2 w-full cursor-pointer accent-[#174C38]"
            />
          </div>

          <div className="rounded-2xl border border-[#DCE5DA] bg-[#F7FAF6] px-3.5 py-2.5 flex flex-col justify-between">
            <span className="text-xs font-semibold text-[#18231D]">
              Jarak Tanam &amp; Kanopi
            </span>
            <div className="mt-2 flex gap-1.5">
              <button
                type="button"
                onClick={() => setSpacing('wide')}
                className={`flex-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  spacing === 'wide'
                    ? 'bg-[#174C38] text-white'
                    : 'bg-white text-[#5E6D64] border border-[#DCE5DA]'
                }`}
              >
                Lega (50–60 cm)
              </button>
              <button
                type="button"
                onClick={() => setSpacing('dense')}
                className={`flex-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  spacing === 'dense'
                    ? 'bg-[#D97706] text-white'
                    : 'bg-white text-[#5E6D64] border border-[#DCE5DA]'
                }`}
              >
                Rapat
              </button>
            </div>
          </div>
        </div>

        {/* Animated Greenhouse Canopy Stage */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-[#DCE5DA] bg-gradient-to-b from-[#EFF6F9] to-[#E6EFE7] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
          <svg
            viewBox="0 0 360 185"
            className="w-full h-44 sm:h-48 select-none"
            role="img"
            aria-label={`Simulasi spora pada kelembapan ${rh}% dengan jarak tanam ${spacing === 'wide' ? 'lega' : 'rapat'}`}
          >
            {/* Humid Mist Backdrop */}
            <motion.rect
              width="360"
              height="185"
              rx="14"
              fill="#60A5FA"
              animate={{ opacity: Math.max(0.03, (rh - 50) / 140) }}
              transition={{ duration: 0.35 }}
            />

            {/* Wind Airflow Ribbons */}
            <motion.g
              animate={{
                x: spacing === 'wide' ? [-18, 22, -18] : [-5, 5, -5],
                opacity: spacing === 'wide' ? 0.85 : 0.25,
              }}
              transition={{
                duration: spacing === 'wide' ? 2.6 : 4.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <path
                d="M28 58 Q95 46 165 58 T305 56"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="3"
                strokeLinecap="round"
                strokeDasharray="18 10"
              />
              <path
                d="M42 104 Q115 92 180 104 T320 100"
                fill="none"
                stroke="#2DD4BF"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="14 10"
              />
            </motion.g>

            {/* Soil Bed */}
            <rect x="0" y="152" width="360" height="33" fill="#7C5E46" />
            <rect x="0" y="148" width="360" height="6" fill="#9A785C" />

            {/* Left Tomato Plant */}
            <motion.g
              animate={{ x: spacing === 'dense' ? 38 : 0 }}
              transition={{ type: 'spring', stiffness: 190, damping: 20 }}
            >
              <path d="M112 150 V66" stroke="#145338" strokeWidth="5" strokeLinecap="round" />
              <ellipse cx="90" cy="84" rx="22" ry="11" transform="rotate(-18 90 84)" fill="#22C55E" />
              <ellipse cx="134" cy="94" rx="24" ry="12" transform="rotate(14 134 94)" fill="#1D9A5C" />
              <ellipse cx="88" cy="118" rx="22" ry="11" transform="rotate(-12 88 118)" fill="#16A34A" />
              <ellipse cx="132" cy="126" rx="22" ry="11" transform="rotate(12 132 126)" fill="#15803D" />
              <circle cx="102" cy="108" r="6.5" fill="#EF4444" />
            </motion.g>

            {/* Right Tomato Plant */}
            <motion.g
              animate={{ x: spacing === 'dense' ? -38 : 0 }}
              transition={{ type: 'spring', stiffness: 190, damping: 20 }}
            >
              <path d="M248 150 V66" stroke="#145338" strokeWidth="5" strokeLinecap="round" />
              <ellipse cx="226" cy="94" rx="24" ry="12" transform="rotate(-14 226 94)" fill="#1D9A5C" />
              <ellipse cx="270" cy="84" rx="22" ry="11" transform="rotate(18 270 84)" fill="#22C55E" />
              <ellipse cx="228" cy="126" rx="22" ry="11" transform="rotate(-12 228 126)" fill="#15803D" />
              <ellipse cx="272" cy="118" rx="22" ry="11" transform="rotate(12 272 118)" fill="#16A34A" />
              <circle cx="258" cy="108" r="6.5" fill="#EF4444" />
            </motion.g>

            {/* Animated Floating Fungal Spores */}
            {sporePoints.map((pt, i) => (
              <motion.g
                key={i}
                initial={{ opacity: 0, scale: 0.4 }}
                animate={{
                  opacity: [0.35, 0.95, 0.35],
                  y: [-5, 5, -5],
                  x: [0, i % 2 === 0 ? 6 : -6, 0],
                  scale: 1,
                }}
                transition={{
                  duration: 2.2 + i * 0.25,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
              >
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r="4.5"
                  fill={effectiveScore >= 86 ? '#DC2626' : '#D97706'}
                  stroke="#FFFFFF"
                  strokeWidth="1.2"
                />
              </motion.g>
            ))}

            {/* Airflow Tag */}
            <g transform="translate(14, 14)">
              <rect
                width="148"
                height="24"
                rx="12"
                fill="rgba(255,255,255,0.9)"
                stroke="#DCE5DA"
              />
              <text
                x="74"
                y="15.5"
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="600"
                fill="#18231D"
              >
                {spacing === 'wide' ? 'Aliran Udara Lancar' : 'Udara Terjebak Lembap'}
              </text>
            </g>
          </svg>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-[#DCE5DA] bg-[#F8FAF7] p-3.5">
        <p className="text-xs leading-relaxed text-[#5E6D64]">{risk.summary}</p>
        <p className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#174C38]">
          <Wind className="h-3.5 w-3.5 text-[#1D9A5C]" />
          {risk.action}
        </p>
      </div>
    </Card>
  );
}
