import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import {
  CheckCircle2,
  CloudSun,
  MapPin,
  ShieldCheck,
  Smartphone,
  Users,
} from 'lucide-react';
import { COLORS, FONTS, LAYOUT } from '../theme';
import {
  EDITORIAL_EASE,
  EditorialProgressRail,
  FadeSlide,
  LineMask,
  SMOOTH_SPRING,
  SpringPop,
  SubtleGridOverlay,
} from './MotionPrimitives';

const GATEKEEPER_STEPS = [
  { label: 'Botanical Leaf Gatekeeper', delay: 32 },
  { label: 'ONNX WebGPU / WASM', delay: 56 },
  { label: 'Confidence & Entropy Guard', delay: 80 },
];

export const Scene3Demo: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  // Scanning laser sweeps smoothly from top to bottom twice, then stops as result card reveals
  const scanProgress = interpolate(frame, [16, 100], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scanY =
    scanProgress < 0.5
      ? interpolate(scanProgress, [0, 0.5], [14, 86], {
          easing: EDITORIAL_EASE,
        })
      : interpolate(scanProgress, [0.5, 1], [86, 18], {
          easing: EDITORIAL_EASE,
        });
  const scanOpacity = interpolate(frame, [12, 22, 92, 108], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  // Result reveal inside mobile frame
  const resultProgress = spring({
    frame: frame - 102,
    fps,
    config: SMOOTH_SPRING,
  });

  const barEarly = interpolate(frame - 114, [0, 32], [0, 86], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });
  const barTarget = interpolate(frame - 122, [0, 32], [0, 9], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });
  const barHealthy = interpolate(frame - 130, [0, 32], [0, 5], {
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

      {/* Subtle botanical ambient glow */}
      <div
        style={{
          position: 'absolute',
          top: 220,
          left: -140,
          width: 640,
          height: 640,
          borderRadius: 999,
          background:
            'radial-gradient(circle, rgba(29,154,92,0.11) 0%, rgba(29,154,92,0) 70%)',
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
            <EditorialProgressRail step={3} />
            <span
              style={{
                fontSize: 20,
                fontWeight: 600,
                color: COLORS.textSecondary,
              }}
            >
              Simulasi Alur Aplikasi
            </span>
          </div>
        </FadeSlide>

        {/* Headline */}
        <div>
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
              Dari foto daun,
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
              ke aksi agronomi.
            </div>
          </LineMask>
        </div>

        {/* Two-Column Showcase: Mobile Scanner Frame + 3 Bento Workflow Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '464px 1fr',
            gap: 28,
            alignItems: 'stretch',
          }}
        >
          {/* Left: Clean Mobile Device Frame */}
          <SpringPop delay={14} fromScale={0.93}>
            <div
              style={{
                height: 760,
                borderRadius: 46,
                backgroundColor: '#122019',
                padding: 14,
                boxShadow: '0 28px 64px rgba(14, 43, 32, 0.22)',
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <div
                style={{
                  flex: 1,
                  borderRadius: 34,
                  backgroundColor: COLORS.surface,
                  overflow: 'hidden',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                }}
              >
                {/* Mini App Header */}
                <div
                  style={{
                    padding: '18px 22px 14px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderBottom: `1px solid ${COLORS.borderSoft}`,
                  }}
                >
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                  >
                    <Img
                      src={staticFile('assets/logo.png')}
                      style={{ width: 28, height: 28, objectFit: 'contain' }}
                    />
                    <span
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 18,
                        fontWeight: 700,
                        color: COLORS.textPrimary,
                      }}
                    >
                      AI Diagnosis
                    </span>
                  </div>
                  <Smartphone size={18} color={COLORS.textMuted} />
                </div>

                {/* Camera / Leaf Viewport */}
                <div
                  style={{
                    position: 'relative',
                    margin: '16px 18px 0',
                    height: 360,
                    borderRadius: 24,
                    overflow: 'hidden',
                    backgroundColor: '#E5E7E1',
                  }}
                >
                  <Img
                    src={staticFile('assets/leaves/early-blight-hd.jpg')}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                    }}
                  />

                  {/* Reticle Corners */}
                  {[
                    { top: 18, left: 18, bt: true, bl: true },
                    { top: 18, right: 18, bt: true, br: true },
                    { bottom: 18, left: 18, bb: true, bl: true },
                    { bottom: 18, right: 18, bb: true, br: true },
                  ].map((c, i) => (
                    <div
                      key={i}
                      style={{
                        position: 'absolute',
                        width: 28,
                        height: 28,
                        top: c.top,
                        bottom: c.bottom,
                        left: c.left,
                        right: c.right,
                        borderTop: c.bt
                          ? `3px solid ${COLORS.freshGreen}`
                          : undefined,
                        borderBottom: c.bb
                          ? `3px solid ${COLORS.freshGreen}`
                          : undefined,
                        borderLeft: c.bl
                          ? `3px solid ${COLORS.freshGreen}`
                          : undefined,
                        borderRight: c.br
                          ? `3px solid ${COLORS.freshGreen}`
                          : undefined,
                      }}
                    />
                  ))}

                  {/* Smooth Scanning Beam */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 16,
                      right: 16,
                      top: `${scanY}%`,
                      height: 4,
                      borderRadius: 999,
                      backgroundColor: COLORS.limeAccent,
                      boxShadow:
                        '0 0 22px 6px rgba(184, 233, 134, 0.8), 0 0 6px rgba(29, 154, 92, 0.9)',
                      opacity: scanOpacity,
                    }}
                  />
                </div>

                {/* Result Panel Inside Phone */}
                <div
                  style={{
                    flex: 1,
                    padding: '18px 20px',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  {frame < 102 ? (
                    <div
                      style={{
                        height: '100%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        gap: 10,
                        textAlign: 'center',
                      }}
                    >
                      <div
                        style={{
                          fontFamily: FONTS.display,
                          fontSize: 21,
                          fontWeight: 700,
                          color: COLORS.forest,
                        }}
                      >
                        Memeriksa daun secara lokal
                      </div>
                      <div
                        style={{
                          fontSize: 16,
                          color: COLORS.textSecondary,
                        }}
                      >
                        MobileNetV3Small · ONNX WebGPU
                      </div>
                    </div>
                  ) : (
                    <div
                      style={{
                        opacity: resultProgress,
                        transform: `translate3d(0, ${(1 - resultProgress) * 18}px, 0)`,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 14,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontSize: 14,
                              fontWeight: 600,
                              color: COLORS.textMuted,
                            }}
                          >
                            Contoh Hasil Skrining
                          </div>
                          <div
                            style={{
                              fontFamily: FONTS.display,
                              fontSize: 25,
                              fontWeight: 800,
                              color: COLORS.textPrimary,
                              marginTop: 2,
                            }}
                          >
                            Early Blight
                          </div>
                        </div>
                        <div
                          style={{
                            padding: '6px 12px',
                            borderRadius: 999,
                            backgroundColor: '#FEF3D7',
                            color: '#9A630A',
                            fontSize: 14,
                            fontWeight: 700,
                          }}
                        >
                          Waspada
                        </div>
                      </div>

                      {/* Clean Illustrative Distribution Bars */}
                      <div
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 10,
                        }}
                      >
                        {[
                          {
                            name: 'Early Blight',
                            pct: barEarly,
                            color: COLORS.warning,
                          },
                          {
                            name: 'Target Spot',
                            pct: barTarget,
                            color: COLORS.targetSpot,
                          },
                          {
                            name: 'Healthy',
                            pct: barHealthy,
                            color: COLORS.freshGreen,
                          },
                        ].map((row) => (
                          <div key={row.name}>
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                fontSize: 15,
                                fontWeight: 600,
                                color: COLORS.textPrimary,
                                marginBottom: 4,
                              }}
                            >
                              <span>{row.name}</span>
                              <span
                                style={{ fontVariantNumeric: 'tabular-nums' }}
                              >
                                {Math.round(row.pct)}%
                              </span>
                            </div>
                            <div
                              style={{
                                height: 8,
                                borderRadius: 999,
                                backgroundColor: COLORS.surfacePill,
                                overflow: 'hidden',
                              }}
                            >
                              <div
                                style={{
                                  height: '100%',
                                  width: `${row.pct}%`,
                                  backgroundColor: row.color,
                                  borderRadius: 999,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      <div
                        style={{
                          padding: '10px 14px',
                          borderRadius: 14,
                          backgroundColor: COLORS.surfaceSoft,
                          border: `1px solid ${COLORS.borderSoft}`,
                          fontSize: 14,
                          color: COLORS.textSecondary,
                        }}
                      >
                        Saran bahan aktif berlabel kode rotasi <strong>FRAC</strong>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </SpringPop>

          {/* Right: 3 Stacked Editorial Bento Feature Cards */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              gap: 20,
            }}
          >
            {/* Card 1: 4-Layer Anti-Hallucination Pipeline */}
            <FadeSlide delay={28} direction="left" distance={26}>
              <div
                style={{
                  backgroundColor: COLORS.surface,
                  borderRadius: 28,
                  border: `1px solid ${COLORS.borderSoft}`,
                  padding: '26px 28px',
                  boxShadow: '0 14px 36px rgba(23, 76, 56, 0.06)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    marginBottom: 18,
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      backgroundColor: COLORS.limeSoft,
                      color: COLORS.forest,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ShieldCheck size={24} />
                  </div>
                  <span
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 24,
                      fontWeight: 700,
                      color: COLORS.textPrimary,
                    }}
                  >
                    Anti-Halusinasi 4 Lapis
                  </span>
                </div>

                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 13,
                  }}
                >
                  {GATEKEEPER_STEPS.map((st) => {
                    const active = frame >= st.delay;
                    const p = interpolate(frame - st.delay, [0, 14], [0, 1], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                      easing: EDITORIAL_EASE,
                    });
                    return (
                      <div
                        key={st.label}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                          padding: '11px 14px',
                          borderRadius: 14,
                          backgroundColor: active
                            ? '#F1F7F2'
                            : COLORS.surfaceSoft,
                          border: `1px solid ${active ? '#CFE2D4' : COLORS.borderSoft}`,
                          opacity: 0.55 + 0.45 * p,
                        }}
                      >
                        <CheckCircle2
                          size={20}
                          color={active ? COLORS.freshGreen : COLORS.textMuted}
                        />
                        <span
                          style={{
                            fontSize: 18,
                            fontWeight: 600,
                            color: active
                              ? COLORS.textPrimary
                              : COLORS.textSecondary,
                          }}
                        >
                          {st.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </FadeSlide>

            {/* Card 2: BMKG Live Weather Integration */}
            <FadeSlide delay={112} direction="left" distance={26}>
              <div
                style={{
                  backgroundColor: COLORS.forest,
                  borderRadius: 28,
                  padding: '26px 28px',
                  color: '#FFFFFF',
                  boxShadow: '0 18px 42px rgba(23, 76, 56, 0.18)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 14,
                  }}
                >
                  <div
                    style={{ display: 'flex', alignItems: 'center', gap: 10 }}
                  >
                    <CloudSun size={26} color={COLORS.limeAccent} />
                    <span
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 23,
                        fontWeight: 700,
                      }}
                    >
                      Cuaca Aktual BMKG
                    </span>
                  </div>
                  <MapPin size={18} color="rgba(255,255,255,0.72)" />
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: 18,
                    lineHeight: 1.45,
                    color: 'rgba(255,255,255,0.86)',
                  }}
                >
                  Tersinkron ke koordinat GPS & kode wilayah ADM4 untuk membaca
                  risiko jamur daun secara real-time.
                </p>
              </div>
            </FadeSlide>

            {/* Card 3: 3 Integrated Portals */}
            <FadeSlide delay={142} direction="left" distance={26}>
              <div
                style={{
                  backgroundColor: COLORS.surface,
                  borderRadius: 28,
                  border: `1px solid ${COLORS.borderSoft}`,
                  padding: '26px 28px',
                  boxShadow: '0 14px 36px rgba(23, 76, 56, 0.06)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    marginBottom: 14,
                  }}
                >
                  <div
                    style={{
                      width: 44,
                      height: 44,
                      borderRadius: 14,
                      backgroundColor: COLORS.surfacePill,
                      color: COLORS.forest,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Users size={22} />
                  </div>
                  <span
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 23,
                      fontWeight: 700,
                      color: COLORS.textPrimary,
                    }}
                  >
                    3 Portal Terpadu
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 10,
                  }}
                >
                  {[
                    'Portal Petani',
                    'Dinas & PPL',
                    'Super Admin',
                    'Kebun 3D',
                    'Peta Satelit 3D',
                  ].map((tag) => (
                    <span
                      key={tag}
                      style={{
                        padding: '8px 14px',
                        borderRadius: 999,
                        backgroundColor: COLORS.surfacePill,
                        color: COLORS.forest,
                        fontSize: 16,
                        fontWeight: 600,
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </FadeSlide>
          </div>
        </div>

        {/* Honest Agronomy Disclaimer Footer */}
        <FadeSlide delay={150} distance={14}>
          <div
            style={{
              fontSize: 17,
              color: COLORS.textSecondary,
              textAlign: 'center',
            }}
          >
            Visual di atas adalah simulasi alur UI. Hasil AI merupakan skrining
            awal dan wajib dikonfirmasi bersama penyuluh pertanian (PPL).
          </div>
        </FadeSlide>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
