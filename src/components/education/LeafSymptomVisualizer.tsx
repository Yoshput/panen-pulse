import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, FlipHorizontal2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { DISEASE_GUIDES } from '@/data/diseases';
import { TOMATO_DISEASE_CLASSES, type TomatoDiseaseClass } from '@/types/domain';

const CLASS_META: Record<
  TomatoDiseaseClass,
  {
    shortLabel: string;
    keyVisual: string;
    actionTip: string;
  }
> = {
  Healthy: {
    shortLabel: 'Sehat',
    keyVisual: 'Warna hijau merata tanpa bercak basah, cincin cokelat, maupun spora abu.',
    actionTip: 'Lanjutkan pemantauan cuaca harian dan jarak tanam yang lega.',
  },
  'Early Blight': {
    shortLabel: 'Early Blight',
    keyVisual: 'Bercak cokelat tua membentuk cincin konsentris (seperti papan target) dengan tepi kuning.',
    actionTip: 'Pangkas daun terinfeksi di bagian bawah lalu semprot sesuai anjuran.',
  },
  'Late Blight': {
    shortLabel: 'Late Blight',
    keyVisual: 'Bercak basah kehitaman cepat meluas dari tepi daun; sangat cepat menular saat lembap.',
    actionTip: 'Isolasi daun sakit segera dan kurangi kelembapan area tanam.',
  },
  'Leaf Mold': {
    shortLabel: 'Leaf Mold',
    keyVisual: 'Kuning pucat di sisi atas daun, disertai lapisan jamur beludru zaitun di sisi bawah.',
    actionTip: 'Balik daun saat memeriksa dan tingkatkan ventilasi rumah kaca/kebun.',
  },
  'Target Spot': {
    shortLabel: 'Target Spot',
    keyVisual: 'Bercak cokelat bertitik awal berair dengan cincin halus & tepi lebih gelap pada kanopi tengah-bawah.',
    actionTip: 'Sanitasi sisa tanaman, pangkas tunas air berlebih, dan perbaiki drainase.',
  },
  'Bacterial Spot': {
    shortLabel: 'Bakteri',
    keyVisual: 'Bintik hitam kecil berair menyerupai percikan halus yang dapat menyatu.',
    actionTip: 'Bersihkan sisa daun gugur dan sterilisasi alat pangkas setelah dipakai.',
  },
};

/**
 * Interactive anatomical leaf visualizer teaching farmers to recognize visual symptoms for all 6 model classes.
 */
export function LeafSymptomVisualizer() {
  const [selected, setSelected] = useState<TomatoDiseaseClass>('Early Blight');
  const [underside, setUnderside] = useState(false);

  const guide = DISEASE_GUIDES[selected];
  const meta = CLASS_META[selected];

  const handleSelect = (cls: TomatoDiseaseClass) => {
    setSelected(cls);
    setUnderside(cls === 'Leaf Mold');
  };

  return (
    <Card data-bento className="min-w-0 flex flex-col justify-between p-5 sm:p-6">
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5DA] bg-[#F7FAF6] px-2.5 py-0.5 text-[11px] font-semibold text-[#174C38]">
              <Eye className="h-3 w-3 text-[#1D9A5C]" />
              Kenali Ciri Visual
            </span>
            <h2 className="mt-2 font-display text-lg font-semibold text-[#18231D]">
              Pola Gejala 6 Kondisi Daun
            </h2>
          </div>

          <button
            type="button"
            onClick={() => setUnderside((v) => !v)}
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all cursor-pointer ${
              underside
                ? 'border-[#174C38] bg-[#174C38] text-white'
                : 'border-[#DCE5DA] bg-[#F7FAF6] text-[#18231D] hover:bg-white'
            }`}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
            {underside ? 'Sisi Bawah Daun' : 'Balik Daun'}
          </button>
        </div>

        {/* 6-Class Filter Pills */}
        <div className="mt-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih kondisi daun">
          {TOMATO_DISEASE_CLASSES.map((cls) => {
            const active = selected === cls;
            return (
              <button
                key={cls}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelect(cls)}
                className={`rounded-full border px-2.5 py-1 text-[11px] sm:text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? 'border-[#174C38] bg-[#174C38] text-white shadow-xs'
                    : 'border-[#DCE5DA] bg-[#F7FAF6] text-[#5E6D64] hover:border-[#B6C8B4] hover:text-[#18231D]'
                }`}
              >
                {CLASS_META[cls].shortLabel}
              </button>
            );
          })}
        </div>

        {/* Animated Anatomical Leaf Stage */}
        <div className="mt-4 overflow-hidden rounded-2xl border border-[#DCE5DA] bg-gradient-to-b from-[#F9FBF8] to-[#ECF3EA] p-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
          <div className="flex items-center justify-between px-1 pb-1 text-[11px] font-medium text-[#6B7A71]">
            <span>{guide.indonesianName}</span>
            <span className="italic">{guide.scientificName}</span>
          </div>

          <motion.svg
            viewBox="0 0 360 185"
            className="w-full h-44 sm:h-48 select-none"
            animate={{ scaleX: underside ? -1 : 1 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            role="img"
            aria-label={`Ilustrasi pola gejala ${guide.indonesianName}`}
          >
            <defs>
              <linearGradient id="leaf-upper" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor={selected === 'Healthy' ? '#4ADE80' : '#65C87A'} />
                <stop offset="100%" stopColor={selected === 'Healthy' ? '#15803D' : '#1F7A4C'} />
              </linearGradient>
              <linearGradient id="leaf-lower" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#9EDB9E" />
                <stop offset="100%" stopColor="#5D9C68" />
              </linearGradient>
            </defs>

            {/* Leaf Stem */}
            <path d="M72 95 H112" stroke="#145338" strokeWidth="6" strokeLinecap="round" />

            {/* Tomato Leaf Silhouette */}
            <motion.path
              d="M110 95 C120 52 168 32 222 40 C264 46 300 72 318 95 C300 118 264 144 222 150 C168 158 120 138 110 95 Z"
              fill={underside ? 'url(#leaf-lower)' : 'url(#leaf-upper)'}
              stroke="#B8E986"
              strokeWidth="2"
              animate={{ scale: [1, 1.012, 1] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
              style={{ transformOrigin: '210px 95px' }}
            />

            {/* Prominent Leaf Veins (thicker on underside!) */}
            <path
              d="M112 95 H304 M156 95 L182 60 M156 95 L182 130 M205 95 L235 55 M205 95 L235 135 M252 95 L278 68 M252 95 L278 122"
              stroke={underside ? '#DCFCE7' : '#BBF7D0'}
              strokeWidth={underside ? 2.6 : 1.7}
              strokeLinecap="round"
              opacity={underside ? 0.9 : 0.65}
            />

            {/* Class-Specific Animated Visual Patterns */}
            {selected === 'Early Blight' && (
              <g>
                {[
                  { cx: 185, cy: 76, r: 16 },
                  { cx: 238, cy: 112, r: 14 },
                ].map((spot, idx) => (
                  <motion.g
                    key={idx}
                    animate={{ scale: [0.95, 1.06, 0.95] }}
                    transition={{ duration: 2.5, delay: idx * 0.4, repeat: Infinity }}
                    style={{ transformOrigin: `${spot.cx}px ${spot.cy}px` }}
                  >
                    <circle cx={spot.cx} cy={spot.cy} r={spot.r + 5} fill="#FACC15" opacity="0.55" />
                    <circle cx={spot.cx} cy={spot.cy} r={spot.r} fill="#78350F" />
                    <circle cx={spot.cx} cy={spot.cy} r={spot.r * 0.68} fill="none" stroke="#B45309" strokeWidth="2" />
                    <circle cx={spot.cx} cy={spot.cy} r={spot.r * 0.35} fill="none" stroke="#D97706" strokeWidth="1.6" />
                  </motion.g>
                ))}
              </g>
            )}

            {selected === 'Late Blight' && (
              <g>
                <motion.path
                  d="M255 50 C282 60 302 78 314 95 C300 110 278 122 260 116 C244 110 236 86 242 66 Z"
                  fill="#1E293B"
                  opacity="0.82"
                  animate={{ opacity: [0.72, 0.92, 0.72] }}
                  transition={{ duration: 2.4, repeat: Infinity }}
                />
                {underside && (
                  <motion.path
                    d="M244 74 Q236 96 254 114"
                    fill="none"
                    stroke="#F8FAFC"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="3 5"
                    animate={{ opacity: [0.5, 0.95, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                )}
              </g>
            )}

            {selected === 'Leaf Mold' && (
              <g>
                {[
                  { cx: 175, cy: 76, rx: 18, ry: 12 },
                  { cx: 235, cy: 74, rx: 16, ry: 11 },
                  { cx: 215, cy: 118, rx: 20, ry: 12 },
                ].map((patch, idx) => (
                  <motion.ellipse
                    key={idx}
                    cx={patch.cx}
                    cy={patch.cy}
                    rx={patch.rx}
                    ry={patch.ry}
                    fill={underside ? '#57534E' : '#FDE047'}
                    opacity={underside ? 0.85 : 0.75}
                    animate={{ scale: [0.96, 1.05, 0.96] }}
                    transition={{ duration: 2.6, delay: idx * 0.3, repeat: Infinity }}
                    style={{ transformOrigin: `${patch.cx}px ${patch.cy}px` }}
                  />
                ))}
              </g>
            )}

            {selected === 'Target Spot' && (
              <g>
                {[
                  { x: 165, y: 76, r: 9 },
                  { x: 192, y: 112, r: 8 },
                  { x: 222, y: 74, r: 10 },
                  { x: 256, y: 98, r: 8.5 },
                  { x: 234, y: 120, r: 7.5 },
                ].map((pt, idx) => (
                  <motion.g
                    key={idx}
                    animate={{ scale: [0.92, 1.08, 0.92] }}
                    transition={{ duration: 2.3, delay: idx * 0.18, repeat: Infinity }}
                    style={{ transformOrigin: `${pt.x}px ${pt.y}px` }}
                  >
                    <circle cx={pt.x} cy={pt.y} r={pt.r} fill="#5C2D16" />
                    <circle cx={pt.x} cy={pt.y} r={pt.r * 0.62} fill="#9A5B32" />
                    <circle cx={pt.x} cy={pt.y} r={pt.r * 0.28} fill="#D6A984" />
                  </motion.g>
                ))}
              </g>
            )}

            {selected === 'Bacterial Spot' && (
              <g>
                {[
                  { x: 158, y: 80 },
                  { x: 168, y: 72 },
                  { x: 198, y: 115 },
                  { x: 208, y: 122 },
                  { x: 228, y: 72 },
                  { x: 236, y: 82 },
                  { x: 266, y: 98 },
                  { x: 274, y: 90 },
                  { x: 186, y: 102 },
                ].map((pt, idx) => (
                  <motion.circle
                    key={idx}
                    cx={pt.x}
                    cy={pt.y}
                    r="3.2"
                    fill="#18181B"
                    stroke="#FACC15"
                    strokeWidth="0.9"
                    animate={{ opacity: [0.7, 1, 0.7] }}
                    transition={{ duration: 1.8, delay: idx * 0.12, repeat: Infinity }}
                  />
                ))}
              </g>
            )}
          </motion.svg>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-[#DCE5DA] bg-[#F8FAF7] p-3.5 space-y-1.5">
        <p className="text-xs sm:text-[13px] font-semibold text-[#18231D]">
          {meta.keyVisual}
        </p>
        <p className="text-xs text-[#174C38] font-medium">{meta.actionTip}</p>
      </div>
    </Card>
  );
}
