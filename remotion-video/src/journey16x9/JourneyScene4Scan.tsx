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
import { Camera, CheckCircle2, ShieldCheck } from 'lucide-react';
import { COLORS, FONTS } from '../theme';
import {
  EDITORIAL_EASE,
  LineMask,
  SubtleGridOverlay,
} from '../components/MotionPrimitives';
import { IPhoneMockup } from '../components/IPhoneMockup';
import { TapRipple } from '../components/TapRipple';

const POP = { damping: 14, stiffness: 170, mass: 0.72 } as const;

const CHECKS = [
  { t: 'Validasi Biner & Format', delay: 56 },
  { t: 'Leaf Gatekeeper Stage-1', delay: 74 },
  { t: 'ONNX MobileNetV3Small', delay: 92 },
  { t: 'Entropy & Confidence Guard', delay: 110 },
];

export const JourneyScene4Scan: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const flash = interpolate(frame, [30, 34, 46], [0, 0.75, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const scanY = interpolate(frame, [42, 114], [12, 86], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });
  const scanOn = frame >= 42 && frame <= 118;

  const resultPop = spring({ frame: frame - 122, fps, config: POP });
  const bar1 = interpolate(frame - 130, [0, 26], [0, 86], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });
  const bar2 = interpolate(frame - 136, [0, 26], [0, 9], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });
  const bar3 = interpolate(frame - 142, [0, 26], [0, 5], {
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
      <Audio src={staticFile('audio/journey/vo_j4_scan.mp3')} volume={1} />
      <SubtleGridOverlay />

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
            color: COLORS.forest,
          }}
        >
          AI Scan Daun
        </div>
        <div
          style={{
            padding: '10px 20px',
            borderRadius: 999,
            backgroundColor: '#FFFFFF',
            border: `1px solid ${COLORS.borderSoft}`,
            color: COLORS.forest,
            fontSize: 16,
            fontWeight: 700,
          }}
        >
          04 · Deteksi Instan On-Device
        </div>
      </div>

      <AbsoluteFill
        style={{
          padding: '96px 88px 60px',
          display: 'grid',
          gridTemplateColumns: '0.88fr 1.12fr',
          gap: 64,
          alignItems: 'center',
        }}
      >
        {/* Left: iPhone Camera Shutter + Flash + Result */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <IPhoneMockup width={396} height={812} tiltDeg={10}>
            <div
              style={{
                flex: 1,
                backgroundColor: '#FFFFFF',
                padding: '10px 14px 12px',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
                position: 'relative',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <span
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 15,
                    fontWeight: 800,
                  }}
                >
                  Kamera AI
                </span>
                <Camera size={16} color={COLORS.textMuted} />
              </div>

              <div
                style={{
                  position: 'relative',
                  height: 365,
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
                    transform: `scale(${interpolate(frame, [28, 38], [1, 1.06], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    })})`,
                  }}
                />
                {/* Flash overlay */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: '#FFFFFF',
                    opacity: flash,
                  }}
                />
                {/* Scan laser */}
                {scanOn && (
                  <div
                    style={{
                      position: 'absolute',
                      left: 14,
                      right: 14,
                      top: `${scanY}%`,
                      height: 4,
                      borderRadius: 999,
                      backgroundColor: COLORS.limeAccent,
                      boxShadow:
                        '0 0 24px 8px rgba(184,233,134,0.85), 0 0 8px rgba(29,154,92,0.9)',
                    }}
                  />
                )}
              </div>

              {frame < 122 ? (
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 12,
                    position: 'relative',
                  }}
                >
                  <span
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 16,
                      fontWeight: 700,
                      color: COLORS.forest,
                    }}
                  >
                    {frame < 30 ? 'Jepret daun tomat' : 'AI memeriksa 4 lapis...'}
                  </span>
                  <div
                    style={{
                      width: 72,
                      height: 72,
                      borderRadius: 999,
                      border: `4px solid ${COLORS.forest}`,
                      padding: 5,
                      boxSizing: 'border-box',
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: '100%',
                        borderRadius: 999,
                        backgroundColor:
                          frame >= 28 ? COLORS.freshGreen : COLORS.forest,
                      }}
                    />
                  </div>
                  <TapRipple x="50%" y="62%" triggerFrame={26} />
                </div>
              ) : (
                <div
                  style={{
                    flex: 1,
                    transform: `translate3d(0, ${(1 - resultPop) * 20}px, 0) scale(${interpolate(resultPop, [0, 1], [0.92, 1])})`,
                    opacity: resultPop,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 11, color: COLORS.textMuted }}>
                        Contoh Hasil Skrining
                      </div>
                      <div
                        style={{
                          fontFamily: FONTS.display,
                          fontSize: 23,
                          fontWeight: 800,
                        }}
                      >
                        Early Blight
                      </div>
                    </div>
                    <span
                      style={{
                        padding: '5px 12px',
                        borderRadius: 999,
                        backgroundColor: '#FEF3D7',
                        color: '#9A630A',
                        fontSize: 12,
                        fontWeight: 700,
                      }}
                    >
                      Waspada
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                    {[
                      { n: 'Early Blight', v: bar1, c: COLORS.warning },
                      { n: 'Target Spot', v: bar2, c: COLORS.targetSpot },
                      { n: 'Healthy', v: bar3, c: COLORS.freshGreen },
                    ].map((r) => (
                      <div key={r.n}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            fontSize: 12,
                            fontWeight: 600,
                            marginBottom: 3,
                          }}
                        >
                          <span>{r.n}</span>
                          <span>{Math.round(r.v)}%</span>
                        </div>
                        <div
                          style={{
                            height: 7,
                            borderRadius: 999,
                            backgroundColor: COLORS.surfacePill,
                          }}
                        >
                          <div
                            style={{
                              height: '100%',
                              width: `${r.v}%`,
                              borderRadius: 999,
                              backgroundColor: r.c,
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div
                    style={{
                      padding: '9px 12px',
                      borderRadius: 12,
                      backgroundColor: COLORS.limeSoft,
                      color: COLORS.forest,
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    Saran bahan aktif kode rotasi FRAC
                  </div>
                </div>
              )}
            </div>
          </IPhoneMockup>
        </div>

        {/* Right: Rapid-fire Gatekeeper Pop-ups */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          <div>
            <LineMask delay={6} duration={20}>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 74,
                  fontWeight: 800,
                  color: COLORS.textPrimary,
                  lineHeight: 1.04,
                  letterSpacing: '-0.035em',
                }}
              >
                Jepret daun.
              </div>
            </LineMask>
            <LineMask delay={16} duration={20}>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 74,
                  fontWeight: 800,
                  color: COLORS.forest,
                  lineHeight: 1.04,
                  letterSpacing: '-0.035em',
                }}
              >
                Cek 4 lapis lokal.
              </div>
            </LineMask>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 18,
            }}
          >
            {CHECKS.map((ch) => {
              const pop = spring({
                frame: frame - ch.delay,
                fps,
                config: POP,
              });
              const on = frame >= ch.delay;
              return (
                <div
                  key={ch.t}
                  style={{
                    transform: `scale(${interpolate(pop, [0, 1], [0.75, 1])})`,
                    opacity: interpolate(frame - ch.delay, [0, 8], [0.35, 1], {
                      extrapolateLeft: 'clamp',
                      extrapolateRight: 'clamp',
                    }),
                    backgroundColor: on ? '#102C20' : '#FFFFFF',
                    color: on ? '#FFFFFF' : COLORS.textSecondary,
                    borderRadius: 24,
                    padding: '24px 24px',
                    border: on
                      ? '1.5px solid rgba(184,233,134,0.4)'
                      : `1.5px solid ${COLORS.borderSoft}`,
                    boxShadow: on
                      ? '0 20px 44px rgba(16,44,32,0.22)'
                      : '0 8px 20px rgba(23,76,56,0.05)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <CheckCircle2
                    size={28}
                    color={on ? COLORS.limeAccent : COLORS.textMuted}
                  />
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 21,
                      fontWeight: 700,
                    }}
                  >
                    {ch.t}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 12,
              fontSize: 18,
              color: COLORS.textSecondary,
            }}
          >
            <ShieldCheck size={20} color={COLORS.freshGreen} />
            <span>
              Skrining awal AI · selalu verifikasi bersama PPL sebelum tindakan.
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
