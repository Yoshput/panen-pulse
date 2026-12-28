import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { ArrowRight, CloudOff, Layers, ScanSearch } from 'lucide-react';
import { COLORS, FONTS, LAYOUT } from '../theme';
import {
  EDITORIAL_EASE,
  EditorialProgressRail,
  FadeSlide,
  LineMask,
  SpringPop,
  SubtleGridOverlay,
} from './MotionPrimitives';

const PROBLEMS = [
  {
    num: '01',
    title: 'Gejala awal sulit dibedakan',
    desc: 'Cincin Early Blight dan lesi Late Blight kerap mirip sehingga penanganan mudah keliru.',
    Icon: ScanSearch,
  },
  {
    num: '02',
    title: 'Cloud AI mahal & butuh sinyal kuat',
    desc: 'Server GPU berbayar sulit diakses gratis di area kebun dengan koneksi tidak stabil.',
    Icon: CloudOff,
  },
  {
    num: '03',
    title: 'Cuaca & umur tanam terpisah',
    desc: 'Tanpa arsip petak lahan dan data mikroklimat, penyuluh sulit memetakan risiko cepat.',
    Icon: Layers,
  },
];

export const Scene2Problem: React.FC = () => {
  const frame = useCurrentFrame();

  const leafZoom = interpolate(frame, [0, 210], [1, 1.08], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bgMain,
        overflow: 'hidden',
        fontFamily: FONTS.sans,
      }}
    >
      <SubtleGridOverlay />

      <AbsoluteFill
        style={{
          padding: `${LAYOUT.padY}px ${LAYOUT.padX}px`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Top Row */}
        <FadeSlide delay={2} direction="down" distance={14}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <EditorialProgressRail step={2} />
            <span
              style={{
                fontSize: 20,
                fontWeight: 600,
                color: COLORS.textSecondary,
              }}
            >
              Masalah di Lahan
            </span>
          </div>
        </FadeSlide>

        {/* Headline */}
        <div style={{ marginTop: 18 }}>
          <LineMask delay={8} duration={24}>
            <div
              style={{
                fontFamily: FONTS.display,
                fontSize: 64,
                fontWeight: 800,
                color: COLORS.textPrimary,
                lineHeight: 1.06,
                letterSpacing: '-0.03em',
              }}
            >
              Gejala awal di lahan
            </div>
          </LineMask>
          <LineMask delay={18} duration={24}>
            <div
              style={{
                fontFamily: FONTS.display,
                fontSize: 64,
                fontWeight: 800,
                color: COLORS.forest,
                lineHeight: 1.06,
                letterSpacing: '-0.03em',
              }}
            >
              sering terlewat.
            </div>
          </LineMask>
        </div>

        {/* Side-by-Side Real HD Macro Leaf Specimens */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 24,
            marginTop: 10,
          }}
        >
          {[
            {
              img: 'assets/leaves/early-blight-hd.jpg',
              title: 'Early Blight',
              sub: 'Alternaria solani · Bercak cincin',
              accent: COLORS.warning,
              delay: 24,
            },
            {
              img: 'assets/leaves/late-blight-hd.jpg',
              title: 'Late Blight',
              sub: 'Phytophthora infestans · Lesi basah',
              accent: COLORS.danger,
              delay: 34,
            },
          ].map((leaf) => (
            <SpringPop key={leaf.title} delay={leaf.delay} fromScale={0.93}>
              <div
                style={{
                  backgroundColor: COLORS.surface,
                  borderRadius: 28,
                  padding: 16,
                  border: `1px solid ${COLORS.borderSoft}`,
                  boxShadow: '0 14px 36px rgba(23, 76, 56, 0.07)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                <div
                  style={{
                    height: 310,
                    borderRadius: 20,
                    overflow: 'hidden',
                    backgroundColor: '#E5E7E1',
                  }}
                >
                  <Img
                    src={staticFile(leaf.img)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      transform: `scale(${leafZoom})`,
                    }}
                  />
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '2px 6px 6px',
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 24,
                        fontWeight: 700,
                        color: COLORS.textPrimary,
                      }}
                    >
                      {leaf.title}
                    </div>
                    <div
                      style={{
                        fontSize: 17,
                        color: COLORS.textSecondary,
                        marginTop: 2,
                      }}
                    >
                      {leaf.sub}
                    </div>
                  </div>
                  <div
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 999,
                      backgroundColor: leaf.accent,
                      flexShrink: 0,
                    }}
                  />
                </div>
              </div>
            </SpringPop>
          ))}
        </div>

        {/* 3 Numbered Problem Rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {PROBLEMS.map((item, idx) => {
            const Icon = item.Icon;
            return (
              <FadeSlide
                key={item.num}
                delay={52 + idx * 14}
                distance={24}
                direction="left"
              >
                <div
                  style={{
                    backgroundColor: COLORS.surface,
                    borderRadius: 22,
                    border: `1px solid ${COLORS.borderSoft}`,
                    padding: '20px 24px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 20,
                    boxShadow: '0 8px 24px rgba(23, 76, 56, 0.04)',
                  }}
                >
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 16,
                      backgroundColor: COLORS.surfacePill,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: COLORS.forest,
                      flexShrink: 0,
                    }}
                  >
                    <Icon size={26} strokeWidth={2} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <div
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 23,
                        fontWeight: 700,
                        color: COLORS.textPrimary,
                      }}
                    >
                      {item.title}
                    </div>
                    <div
                      style={{
                        fontSize: 18,
                        color: COLORS.textSecondary,
                        marginTop: 3,
                        lineHeight: 1.35,
                      }}
                    >
                      {item.desc}
                    </div>
                  </div>
                  <span
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 22,
                      fontWeight: 700,
                      color: COLORS.textMuted,
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {item.num}
                  </span>
                </div>
              </FadeSlide>
            );
          })}
        </div>

        {/* Solution Pivot Banner */}
        <FadeSlide delay={108} distance={26} direction="up">
          <div
            style={{
              backgroundColor: COLORS.forest,
              color: '#FFFFFF',
              borderRadius: 24,
              padding: '24px 28px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 18,
              boxShadow: '0 18px 40px rgba(23, 76, 56, 0.2)',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 24,
                  fontWeight: 700,
                  color: COLORS.limeAccent,
                }}
              >
                Solusi PanenPulse
              </div>
              <div
                style={{
                  fontSize: 20,
                  color: 'rgba(255,255,255,0.9)',
                  marginTop: 4,
                  lineHeight: 1.35,
                }}
              >
                AI lokal on-device, Digital Twin Kebun 3D, dan cuaca BMKG dalam
                satu web app.
              </div>
            </div>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 999,
                backgroundColor: COLORS.limeAccent,
                color: COLORS.forestDeep,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <ArrowRight size={24} strokeWidth={2.5} />
            </div>
          </div>
        </FadeSlide>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
