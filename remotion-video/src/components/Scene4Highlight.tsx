import { AbsoluteFill, Img, staticFile } from 'remotion';
import {
  COLORS,
  FONTS,
  LAYOUT,
  VERIFIED_METRICS,
} from '../theme';
import {
  AnimatedCounter,
  EditorialProgressRail,
  FadeSlide,
  LineMask,
  SpringPop,
  SubtleGridOverlay,
} from './MotionPrimitives';

const LEAF_CLASSES = [
  {
    name: 'Healthy',
    img: 'assets/samples/healthy.jpg',
    color: COLORS.freshGreen,
  },
  {
    name: 'Early Blight',
    img: 'assets/samples/early-blight.jpg',
    color: COLORS.warning,
  },
  {
    name: 'Late Blight',
    img: 'assets/samples/late-blight.jpg',
    color: COLORS.danger,
  },
  {
    name: 'Bacterial Spot',
    img: 'assets/samples/bacterial-spot.jpg',
    color: COLORS.bacterial,
  },
  {
    name: 'Leaf Mold',
    img: 'assets/samples/leaf-mold.jpg',
    color: COLORS.leafMold,
  },
  {
    name: 'Target Spot',
    img: 'assets/samples/target-spot.jpg',
    color: COLORS.targetSpot,
  },
];

export const Scene4Highlight: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(155deg, ${COLORS.obsidian} 0%, ${COLORS.forestDeep} 48%, ${COLORS.forest} 100%)`,
        overflow: 'hidden',
        fontFamily: FONTS.sans,
      }}
    >
      <SubtleGridOverlay dark />

      {/* Subtle top-right light bloom */}
      <div
        style={{
          position: 'absolute',
          top: -120,
          right: -120,
          width: 620,
          height: 620,
          borderRadius: 999,
          background:
            'radial-gradient(circle, rgba(184,233,134,0.14) 0%, rgba(184,233,134,0) 68%)',
          pointerEvents: 'none',
        }}
      />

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
            <EditorialProgressRail step={4} dark />
            <span
              style={{
                fontSize: 20,
                fontWeight: 500,
                color: 'rgba(255,255,255,0.75)',
              }}
            >
              Data Terverifikasi
            </span>
          </div>
        </FadeSlide>

        {/* Headline */}
        <div>
          <LineMask delay={8} duration={24}>
            <div
              style={{
                fontFamily: FONTS.display,
                fontSize: 68,
                fontWeight: 800,
                color: '#FFFFFF',
                lineHeight: 1.05,
                letterSpacing: '-0.03em',
              }}
            >
              Dirancang jujur.
            </div>
          </LineMask>
          <LineMask delay={18} duration={24}>
            <div
              style={{
                fontFamily: FONTS.display,
                fontSize: 68,
                fontWeight: 800,
                color: COLORS.limeAccent,
                lineHeight: 1.05,
                letterSpacing: '-0.03em',
              }}
            >
              Terukur di repositori.
            </div>
          </LineMask>
        </div>

        {/* 2x2 Verified Metrics Bento Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 24,
          }}
        >
          {/* Accuracy */}
          <SpringPop delay={24} fromScale={0.9}>
            <div
              style={{
                borderRadius: 30,
                backgroundColor: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(184,233,134,0.28)',
                padding: '34px 32px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 72,
                  fontWeight: 800,
                  color: COLORS.limeAccent,
                  lineHeight: 1,
                  letterSpacing: '-0.03em',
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
                  fontFamily: FONTS.display,
                  fontSize: 24,
                  fontWeight: 700,
                  color: '#FFFFFF',
                  marginTop: 6,
                }}
              >
                Test Accuracy
              </div>
              <div
                style={{
                  fontSize: 18,
                  color: 'rgba(255,255,255,0.72)',
                  lineHeight: 1.35,
                }}
              >
                {VERIFIED_METRICS.testImages} citra uji ·{' '}
                {VERIFIED_METRICS.classesCount} kelas
              </div>
            </div>
          </SpringPop>

          {/* Macro-F1 */}
          <SpringPop delay={34} fromScale={0.9}>
            <div
              style={{
                borderRadius: 30,
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.16)',
                padding: '34px 32px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 72,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  lineHeight: 1,
                  letterSpacing: '-0.03em',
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
                  fontFamily: FONTS.display,
                  fontSize: 24,
                  fontWeight: 700,
                  color: '#FFFFFF',
                  marginTop: 6,
                }}
              >
                Macro-F1 Score
              </div>
              <div
                style={{
                  fontSize: 18,
                  color: 'rgba(255,255,255,0.72)',
                  lineHeight: 1.35,
                }}
              >
                3.600 citra Project-AgML
              </div>
            </div>
          </SpringPop>

          {/* ONNX Size */}
          <SpringPop delay={44} fromScale={0.9}>
            <div
              style={{
                borderRadius: 30,
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.16)',
                padding: '34px 32px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 72,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  lineHeight: 1,
                  letterSpacing: '-0.03em',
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
                  fontFamily: FONTS.display,
                  fontSize: 24,
                  fontWeight: 700,
                  color: '#FFFFFF',
                  marginTop: 6,
                }}
              >
                Model ONNX Lokal
              </div>
              <div
                style={{
                  fontSize: 18,
                  color: 'rgba(255,255,255,0.72)',
                  lineHeight: 1.35,
                }}
              >
                MobileNetV3Small · WebGPU/WASM
              </div>
            </div>
          </SpringPop>

          {/* Unit Tests */}
          <SpringPop delay={54} fromScale={0.9}>
            <div
              style={{
                borderRadius: 30,
                backgroundColor: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(255,255,255,0.16)',
                padding: '34px 32px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 72,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  lineHeight: 1,
                  letterSpacing: '-0.03em',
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
                  fontFamily: FONTS.display,
                  fontSize: 24,
                  fontWeight: 700,
                  color: '#FFFFFF',
                  marginTop: 6,
                }}
              >
                Unit Test Lulus
              </div>
              <div
                style={{
                  fontSize: 18,
                  color: 'rgba(255,255,255,0.72)',
                  lineHeight: 1.35,
                }}
              >
                {VERIFIED_METRICS.unitTestSuites} suite Vitest ·{' '}
                {VERIFIED_METRICS.rlsTablesCount} tabel RLS
              </div>
            </div>
          </SpringPop>
        </div>

        {/* Bottom Real Dataset Strip (6 Tomato Leaf Classes) */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <FadeSlide delay={70} distance={14}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 22,
                  fontWeight: 700,
                  color: '#FFFFFF',
                }}
              >
                6 Kelas Daun Tomat
              </span>
              <span
                style={{
                  fontSize: 17,
                  color: 'rgba(255,255,255,0.68)',
                }}
              >
                Sumber: model_metadata.json
              </span>
            </div>
          </FadeSlide>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: 14,
            }}
          >
            {LEAF_CLASSES.map((leaf, i) => (
              <SpringPop key={leaf.name} delay={68 + i * 5} fromScale={0.9}>
                <div
                  style={{
                    borderRadius: 18,
                    backgroundColor: 'rgba(255,255,255,0.08)',
                    border: '1px solid rgba(255,255,255,0.14)',
                    padding: 10,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                  }}
                >
                  <Img
                    src={staticFile(leaf.img)}
                    style={{
                      width: 62,
                      height: 62,
                      borderRadius: 12,
                      objectFit: 'cover',
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 999,
                        backgroundColor: leaf.color,
                        marginBottom: 5,
                      }}
                    />
                    <div
                      style={{
                        fontSize: 17,
                        fontWeight: 600,
                        color: '#FFFFFF',
                        lineHeight: 1.2,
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
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
