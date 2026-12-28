import {
  AbsoluteFill,
  Audio,
  Img,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { Sprout } from 'lucide-react';
import { COLORS, FONTS, VERIFIED_METRICS } from '../theme';
import {
  AnimatedCounter,
  EditorialProgressRail,
  FadeSlide,
  LineMask,
  SpringPop,
  SubtleGridOverlay,
} from '../components/MotionPrimitives';
import { IPhoneMockup } from '../components/IPhoneMockup';

const LEAF_SAMPLES = [
  { name: 'Healthy', img: 'assets/samples/healthy.jpg', color: COLORS.freshGreen },
  { name: 'Early Blight', img: 'assets/samples/early-blight.jpg', color: COLORS.warning },
  { name: 'Late Blight', img: 'assets/samples/late-blight.jpg', color: COLORS.danger },
  { name: 'Bacterial Spot', img: 'assets/samples/bacterial-spot.jpg', color: COLORS.bacterial },
  { name: 'Leaf Mold', img: 'assets/samples/leaf-mold.jpg', color: COLORS.leafMold },
  { name: 'Target Spot', img: 'assets/samples/target-spot.jpg', color: COLORS.targetSpot },
];

const PLOTS = [
  { id: 'A1', status: 'healthy' },
  { id: 'A2', status: 'healthy' },
  { id: 'A3', status: 'warning' },
  { id: 'A4', status: 'healthy' },
  { id: 'B1', status: 'healthy' },
  { id: 'B2', status: 'danger' },
  { id: 'B3', status: 'healthy' },
  { id: 'B4', status: 'healthy' },
  { id: 'C1', status: 'healthy' },
  { id: 'C2', status: 'healthy' },
  { id: 'C3', status: 'healthy' },
  { id: 'C4', status: 'warning' },
];

export const DemoScene5Garden3D: React.FC = () => {
  const frame = useCurrentFrame();

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(155deg, ${COLORS.obsidian} 0%, ${COLORS.forestDeep} 48%, ${COLORS.forest} 100%)`,
        overflow: 'hidden',
        fontFamily: FONTS.sans,
      }}
    >
      <Audio src={staticFile('audio/vo_5_garden3d.mp3')} volume={1} />
      <SubtleGridOverlay dark />

      <div
        style={{
          position: 'absolute',
          top: -120,
          right: -100,
          width: 640,
          height: 640,
          borderRadius: 999,
          background:
            'radial-gradient(circle, rgba(184,233,134,0.16) 0%, rgba(184,233,134,0) 68%)',
          pointerEvents: 'none',
        }}
      />

      <AbsoluteFill
        style={{
          padding: '60px 88px',
          display: 'grid',
          gridTemplateColumns: '1.16fr 0.84fr',
          gap: 60,
          alignItems: 'center',
        }}
      >
        {/* Left: Verified Metrics & 6 Tomato Classes */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            height: '100%',
            padding: '16px 0',
          }}
        >
          <FadeSlide delay={4} direction="down" distance={14}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
              <EditorialProgressRail step={5} total={6} dark />
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 500,
                  color: 'rgba(255,255,255,0.76)',
                }}
              >
                Kebun 3D & Angka Terverifikasi
              </span>
            </div>
          </FadeSlide>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
            <div>
              <LineMask delay={10} duration={24}>
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 64,
                    fontWeight: 800,
                    color: '#FFFFFF',
                    lineHeight: 1.05,
                    letterSpacing: '-0.03em',
                  }}
                >
                  Digital Twin Kebun 3D.
                </div>
              </LineMask>
              <LineMask delay={20} duration={24}>
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 64,
                    fontWeight: 800,
                    color: COLORS.limeAccent,
                    lineHeight: 1.05,
                    letterSpacing: '-0.03em',
                  }}
                >
                  Terukur langsung.
                </div>
              </LineMask>
            </div>

            {/* 2x2 Verified Metrics */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 18,
              }}
            >
              <SpringPop delay={24} fromScale={0.9}>
                <div
                  style={{
                    borderRadius: 26,
                    padding: '28px 26px',
                    backgroundColor: 'rgba(255,255,255,0.09)',
                    border: '1px solid rgba(184,233,134,0.32)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 58,
                      fontWeight: 800,
                      color: COLORS.limeAccent,
                      lineHeight: 1,
                    }}
                  >
                    <AnimatedCounter
                      to={VERIFIED_METRICS.accuracy}
                      decimals={2}
                      suffix="%"
                      delay={28}
                      duration={48}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: 19,
                      fontWeight: 700,
                      color: '#FFFFFF',
                      marginTop: 10,
                    }}
                  >
                    Test Accuracy
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      color: 'rgba(255,255,255,0.7)',
                      marginTop: 2,
                    }}
                  >
                    {VERIFIED_METRICS.testImages} citra uji · 6 kelas
                  </div>
                </div>
              </SpringPop>

              <SpringPop delay={34} fromScale={0.9}>
                <div
                  style={{
                    borderRadius: 26,
                    padding: '28px 26px',
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.16)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 58,
                      fontWeight: 800,
                      color: '#FFFFFF',
                      lineHeight: 1,
                    }}
                  >
                    <AnimatedCounter
                      to={VERIFIED_METRICS.macroF1}
                      decimals={2}
                      suffix="%"
                      delay={38}
                      duration={48}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: 19,
                      fontWeight: 700,
                      color: '#FFFFFF',
                      marginTop: 10,
                    }}
                  >
                    Macro-F1 Score
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      color: 'rgba(255,255,255,0.7)',
                      marginTop: 2,
                    }}
                  >
                    3.600 citra Project-AgML
                  </div>
                </div>
              </SpringPop>

              <SpringPop delay={44} fromScale={0.9}>
                <div
                  style={{
                    borderRadius: 26,
                    padding: '28px 26px',
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.16)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 58,
                      fontWeight: 800,
                      color: '#FFFFFF',
                      lineHeight: 1,
                    }}
                  >
                    <AnimatedCounter
                      to={VERIFIED_METRICS.modelSizeMb}
                      decimals={2}
                      suffix=" MB"
                      delay={48}
                      duration={46}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: 19,
                      fontWeight: 700,
                      color: '#FFFFFF',
                      marginTop: 10,
                    }}
                  >
                    Model ONNX Lokal
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      color: 'rgba(255,255,255,0.7)',
                      marginTop: 2,
                    }}
                  >
                    MobileNetV3Small On-Device
                  </div>
                </div>
              </SpringPop>

              <SpringPop delay={54} fromScale={0.9}>
                <div
                  style={{
                    borderRadius: 26,
                    padding: '28px 26px',
                    backgroundColor: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.16)',
                  }}
                >
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 58,
                      fontWeight: 800,
                      color: '#FFFFFF',
                      lineHeight: 1,
                    }}
                  >
                    <AnimatedCounter
                      to={VERIFIED_METRICS.unitTestsPassed}
                      suffix={` / ${VERIFIED_METRICS.unitTestsPassed}`}
                      delay={58}
                      duration={44}
                    />
                  </div>
                  <div
                    style={{
                      fontSize: 19,
                      fontWeight: 700,
                      color: '#FFFFFF',
                      marginTop: 10,
                    }}
                  >
                    Unit Test Lulus
                  </div>
                  <div
                    style={{
                      fontSize: 15,
                      color: 'rgba(255,255,255,0.7)',
                      marginTop: 2,
                    }}
                  >
                    {VERIFIED_METRICS.unitTestSuites} suite Vitest · 10 tabel RLS
                  </div>
                </div>
              </SpringPop>
            </div>

            {/* 6 Real Leaf Samples Row */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 12,
              }}
            >
              {LEAF_SAMPLES.map((leaf, idx) => (
                <SpringPop key={leaf.name} delay={68 + idx * 5} fromScale={0.92}>
                  <div
                    style={{
                      borderRadius: 16,
                      backgroundColor: 'rgba(255,255,255,0.08)',
                      border: '1px solid rgba(255,255,255,0.14)',
                      padding: 8,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                    }}
                  >
                    <Img
                      src={staticFile(leaf.img)}
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 10,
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
                          backgroundColor: leaf.color,
                          marginBottom: 4,
                        }}
                      />
                      <div
                        style={{
                          fontSize: 14.5,
                          fontWeight: 600,
                          color: '#FFFFFF',
                          lineHeight: 1.15,
                        }}
                      >
                        {leaf.name}
                      </div>
                    </div>
                  </div>
                </SpringPop>
              ))}
            </div>
          </div>

          <span style={{ fontSize: 15, color: 'rgba(255,255,255,0.58)' }}>
            Sumber: public/models/model_metadata.json & Vitest lokal
          </span>
        </div>

        {/* Right: iPhone Digital Twin Kebun 3D Preview */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <SpringPop delay={14} fromScale={0.88}>
            <IPhoneMockup width={394} height={808} tiltDeg={-9}>
              <div
                style={{
                  flex: 1,
                  backgroundColor: COLORS.bgMain,
                  padding: '12px 16px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Sprout size={20} color={COLORS.forest} />
                    <span
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 15,
                        fontWeight: 800,
                        color: COLORS.textPrimary,
                      }}
                    >
                      Kebun Saya 3D
                    </span>
                  </div>
                  <span
                    style={{
                      padding: '4px 10px',
                      borderRadius: 999,
                      backgroundColor: COLORS.limeSoft,
                      color: COLORS.forest,
                      fontSize: 11,
                      fontWeight: 700,
                    }}
                  >
                    HST 42
                  </span>
                </div>

                {/* Isometric Plot Grid Preview */}
                <div
                  style={{
                    backgroundColor: '#133225',
                    borderRadius: 24,
                    padding: 18,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: 'rgba(255,255,255,0.8)',
                    }}
                  >
                    Peta Bedengan (Ilustrasi)
                  </div>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(4, 1fr)',
                      gap: 10,
                    }}
                  >
                    {PLOTS.map((p, i) => {
                      const pop = frame > 24 + i * 6;
                      const dotColor =
                        p.status === 'danger'
                          ? COLORS.danger
                          : p.status === 'warning'
                            ? COLORS.warning
                            : COLORS.limeAccent;
                      return (
                        <div
                          key={p.id}
                          style={{
                            height: 62,
                            borderRadius: 14,
                            backgroundColor: pop
                              ? 'rgba(255,255,255,0.12)'
                              : 'rgba(255,255,255,0.05)',
                            border: `1.5px solid ${dotColor}`,
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 4,
                            color: '#FFFFFF',
                            fontSize: 12,
                            fontWeight: 700,
                          }}
                        >
                          <div
                            style={{
                              width: 10,
                              height: 10,
                              borderRadius: 999,
                              backgroundColor: dotColor,
                            }}
                          />
                          {p.id}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Varieties Supported */}
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 20,
                    padding: 14,
                    border: `1px solid ${COLORS.borderSoft}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      fontSize: 12.5,
                      fontWeight: 700,
                      color: COLORS.textPrimary,
                    }}
                  >
                    4 Varietas Tomat Indonesia
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 7,
                    }}
                  >
                    {['Servo F1', 'Tymoti F1', 'Apel / Gondol', 'Cherry Sweet'].map(
                      (v) => (
                        <span
                          key={v}
                          style={{
                            padding: '6px 11px',
                            borderRadius: 999,
                            backgroundColor: COLORS.surfacePill,
                            color: COLORS.forest,
                            fontSize: 11.5,
                            fontWeight: 600,
                          }}
                        >
                          {v}
                        </span>
                      )
                    )}
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 20,
                    padding: 14,
                    border: `1px solid ${COLORS.borderSoft}`,
                    fontSize: 12,
                    color: COLORS.textSecondary,
                    lineHeight: 1.45,
                  }}
                >
                  Sinkron 2 arah ke tabel Data Tanaman, proyeksi tanggal panen,
                  dan ekspor laporan PDF A4.
                </div>
              </div>
            </IPhoneMockup>
          </SpringPop>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
