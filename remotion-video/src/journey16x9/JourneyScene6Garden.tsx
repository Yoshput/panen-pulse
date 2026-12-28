import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { FileText, Sprout } from 'lucide-react';
import { COLORS, FONTS, VERIFIED_METRICS } from '../theme';
import {
  AnimatedCounter,
  LineMask,
  SubtleGridOverlay,
} from '../components/MotionPrimitives';

const POP = { damping: 14, stiffness: 165, mass: 0.72 } as const;

const LEAF_SAMPLES = [
  { name: 'Healthy', img: 'assets/samples/healthy.jpg', c: COLORS.freshGreen },
  { name: 'Early Blight', img: 'assets/samples/early-blight.jpg', c: COLORS.warning },
  { name: 'Late Blight', img: 'assets/samples/late-blight.jpg', c: COLORS.danger },
  { name: 'Bacterial Spot', img: 'assets/samples/bacterial-spot.jpg', c: COLORS.bacterial },
  { name: 'Leaf Mold', img: 'assets/samples/leaf-mold.jpg', c: COLORS.leafMold },
  { name: 'Target Spot', img: 'assets/samples/target-spot.jpg', c: COLORS.targetSpot },
];

const BED_SLOTS = Array.from({ length: 16 }).map((_, i) => ({
  label: `${String.fromCharCode(65 + Math.floor(i / 4))}${(i % 4) + 1}`,
  status: i === 5 ? 'danger' : i === 2 || i === 11 ? 'warning' : 'healthy',
}));

export const JourneyScene6Garden: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const isoTilt = interpolate(frame, [0, 220], [34, 24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(155deg, ${COLORS.obsidian} 0%, ${COLORS.forestDeep} 52%, ${COLORS.forest} 100%)`,
        overflow: 'hidden',
        fontFamily: FONTS.sans,
      }}
    >
      <Audio src={staticFile('audio/journey/vo_j6_garden.mp3')} volume={1} />
      <SubtleGridOverlay dark />

      <div
        style={{
          position: 'absolute',
          top: 42,
          left: 72,
          right: 72,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 24,
            fontWeight: 800,
            color: COLORS.limeAccent,
          }}
        >
          Digital Twin Kebun 3D
        </div>
        <div
          style={{
            padding: '10px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(255,255,255,0.1)',
            border: '1px solid rgba(184,233,134,0.35)',
            color: '#FFFFFF',
            fontSize: 16,
            fontWeight: 700,
          }}
        >
          06 · Terukur & Laporan PDF
        </div>
      </div>

      <AbsoluteFill
        style={{
          padding: '104px 88px 54px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1.08fr 0.92fr',
            gap: 56,
            alignItems: 'center',
          }}
        >
          {/* Left: Metrics & Headline */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            <div>
              <LineMask delay={4} duration={20}>
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 68,
                    fontWeight: 800,
                    color: '#FFFFFF',
                    lineHeight: 1.04,
                    letterSpacing: '-0.03em',
                  }}
                >
                  Pantau tiap bedengan.
                </div>
              </LineMask>
              <LineMask delay={14} duration={20}>
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 68,
                    fontWeight: 800,
                    color: COLORS.limeAccent,
                    lineHeight: 1.04,
                    letterSpacing: '-0.03em',
                  }}
                >
                  Ekspor laporan PDF.
                </div>
              </LineMask>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 16,
              }}
            >
              {[
                {
                  val: VERIFIED_METRICS.accuracy,
                  dec: 2,
                  suf: '%',
                  lbl: 'Akurasi Uji',
                  hi: true,
                  d: 24,
                },
                {
                  val: VERIFIED_METRICS.modelSizeMb,
                  dec: 2,
                  suf: ' MB',
                  lbl: 'ONNX Lokal',
                  hi: false,
                  d: 36,
                },
                {
                  val: VERIFIED_METRICS.unitTestsPassed,
                  dec: 0,
                  suf: '/42',
                  lbl: 'Unit Test Lulus',
                  hi: false,
                  d: 48,
                },
              ].map((m) => (
                <div
                  key={m.lbl}
                  style={{
                    borderRadius: 24,
                    padding: '24px 20px',
                    backgroundColor: m.hi
                      ? 'rgba(184,233,134,0.14)'
                      : 'rgba(255,255,255,0.07)',
                    border: m.hi
                      ? '1.5px solid rgba(184,233,134,0.48)'
                      : '1px solid rgba(255,255,255,0.16)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 44,
                      fontWeight: 800,
                      color: m.hi ? COLORS.limeAccent : '#FFFFFF',
                      lineHeight: 1,
                    }}
                  >
                    <AnimatedCounter
                      to={m.val}
                      decimals={m.dec}
                      suffix={m.suf}
                      delay={m.d}
                      duration={38}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: 16,
                      fontWeight: 600,
                      color: 'rgba(255,255,255,0.8)',
                      marginTop: 8,
                    }}
                  >
                    {m.lbl}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 14 }}>
              {[
                { Icon: Sprout, txt: '4 Varietas · HST Real-Time' },
                { Icon: FileText, txt: 'Laporan PDF A4 & CSV' },
              ].map(({ Icon, txt }) => (
                <div
                  key={txt}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '12px 20px',
                    borderRadius: 999,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    color: '#FFFFFF',
                    fontSize: 17,
                    fontWeight: 600,
                  }}
                >
                  <Icon size={18} color={COLORS.limeAccent} />
                  <span>{txt}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right: 3D Isometric Animated Bedengan Plot Grid */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <div
              style={{
                width: 580,
                padding: 34,
                borderRadius: 34,
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1.5px solid rgba(184,233,134,0.3)',
                boxShadow: '0 40px 80px rgba(0,0,0,0.42)',
                transform: `perspective(1200px) rotateX(${isoTilt}deg) rotateZ(-6deg)`,
                display: 'grid',
                gridTemplateColumns: 'repeat(4, 1fr)',
                gap: 16,
              }}
            >
              {BED_SLOTS.map((slot, i) => {
                const pop = spring({
                  frame: frame - (16 + i * 4),
                  fps,
                  config: POP,
                });
                const c =
                  slot.status === 'danger'
                    ? COLORS.danger
                    : slot.status === 'warning'
                      ? COLORS.warning
                      : COLORS.limeAccent;
                return (
                  <div
                    key={slot.label}
                    style={{
                      height: 92,
                      borderRadius: 18,
                      backgroundColor: 'rgba(16,44,32,0.88)',
                      border: `2px solid ${c}`,
                      transform: `translate3d(0, ${(1 - pop) * -40}px, 0) scale(${pop})`,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      color: '#FFFFFF',
                      fontFamily: FONTS.display,
                      fontSize: 19,
                      fontWeight: 800,
                      boxShadow: `0 12px 24px ${c}22`,
                    }}
                  >
                    <div
                      style={{
                        width: 12,
                        height: 12,
                        borderRadius: 999,
                        backgroundColor: c,
                      }}
                    />
                    {slot.label}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom 6 Real Sample Tomato Leaf Rail */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(6, 1fr)',
            gap: 14,
          }}
        >
          {LEAF_SAMPLES.map((leaf, i) => {
            const p = spring({
              frame: frame - (62 + i * 5),
              fps,
              config: POP,
            });
            return (
              <div
                key={leaf.name}
                style={{
                  transform: `translate3d(0, ${(1 - p) * 28}px, 0) scale(${p})`,
                  opacity: p,
                  borderRadius: 18,
                  padding: 10,
                  backgroundColor: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.16)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <Img
                  src={staticFile(leaf.img)}
                  style={{
                    width: 56,
                    height: 56,
                    borderRadius: 12,
                    objectFit: 'cover',
                    flexShrink: 0,
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: 999,
                      backgroundColor: leaf.c,
                      marginBottom: 4,
                    }}
                  />
                  <div
                    style={{
                      fontSize: 15,
                      fontWeight: 700,
                      color: '#FFFFFF',
                      lineHeight: 1.15,
                    }}
                  >
                    {leaf.name}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
