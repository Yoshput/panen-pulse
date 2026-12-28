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
  EditorialProgressRail,
  FadeSlide,
  LineMask,
  SMOOTH_SPRING,
  SpringPop,
  SubtleGridOverlay,
} from '../components/MotionPrimitives';
import { IPhoneMockup } from '../components/IPhoneMockup';
import { TapRipple } from '../components/TapRipple';

const LAYERS = [
  { title: '1. Validasi Biner & Format File', desc: 'Cegah error muat HTML / non-gambar', delay: 42 },
  { title: '2. Botanical Leaf Gatekeeper', desc: 'Tolak foto bukan daun tomat / langit', delay: 68 },
  { title: '3. ONNX MobileNetV3Small (5,82 MB)', desc: 'Inferensi lokal WebGPU / WASM', delay: 94 },
  { title: '4. Confidence & Entropy Guard', desc: 'Beri peringatan jika AI kurang yakin', delay: 120 },
];

export const DemoScene3ScanAI: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const scanActive = frame >= 36 && frame <= 128;
  const scanProg = interpolate(frame, [36, 124], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scanY =
    scanProg < 0.5
      ? interpolate(scanProg, [0, 0.5], [12, 86], { easing: EDITORIAL_EASE })
      : interpolate(scanProg, [0.5, 1], [86, 18], { easing: EDITORIAL_EASE });

  const resultReveal = spring({
    frame: frame - 134,
    fps,
    config: SMOOTH_SPRING,
  });

  const barEarly = interpolate(frame - 146, [0, 34], [0, 86], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });
  const barTarget = interpolate(frame - 154, [0, 34], [0, 9], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });
  const barHealthy = interpolate(frame - 162, [0, 34], [0, 5], {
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
      <Audio src={staticFile('audio/vo_3_scan.mp3')} volume={1} />
      <SubtleGridOverlay />

      <div
        style={{
          position: 'absolute',
          left: -120,
          bottom: -140,
          width: 680,
          height: 680,
          borderRadius: 999,
          background:
            'radial-gradient(circle, rgba(29,154,92,0.12) 0%, rgba(29,154,92,0) 70%)',
          pointerEvents: 'none',
        }}
      />

      <AbsoluteFill
        style={{
          padding: '60px 88px',
          display: 'grid',
          gridTemplateColumns: '0.86fr 1.14fr',
          gap: 64,
          alignItems: 'center',
        }}
      >
        {/* Left: Realistic iPhone Camera Scanner */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <SpringPop delay={8} fromScale={0.88}>
            <IPhoneMockup width={394} height={808} tiltDeg={7}>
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
                    padding: '4px 4px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Img
                      src={staticFile('assets/logo.png')}
                      style={{ width: 24, height: 24, objectFit: 'contain' }}
                    />
                    <span
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 15,
                        fontWeight: 800,
                        color: COLORS.textPrimary,
                      }}
                    >
                      AI Diagnosis Daun
                    </span>
                  </div>
                  <Camera size={16} color={COLORS.textMuted} />
                </div>

                {/* Camera Leaf Frame */}
                <div
                  style={{
                    position: 'relative',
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
                        width: 26,
                        height: 26,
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

                  {scanActive && (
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
                          '0 0 22px 6px rgba(184,233,134,0.85), 0 0 6px rgba(29,154,92,0.9)',
                      }}
                    />
                  )}
                </div>

                {/* Shutter Button OR Diagnosis Result */}
                {frame < 134 ? (
                  <div
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 14,
                      position: 'relative',
                    }}
                  >
                    <div
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 16,
                        fontWeight: 700,
                        color: COLORS.forest,
                      }}
                    >
                      {frame < 34
                        ? 'Ketuk untuk memindai daun'
                        : 'Menganalisis secara lokal...'}
                    </div>
                    <div
                      style={{
                        width: 72,
                        height: 72,
                        borderRadius: 999,
                        border: `4px solid ${COLORS.forest}`,
                        padding: 5,
                        boxSizing: 'border-box',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <div
                        style={{
                          width: '100%',
                          height: '100%',
                          borderRadius: 999,
                          backgroundColor:
                            frame >= 30 ? COLORS.freshGreen : COLORS.forest,
                        }}
                      />
                    </div>
                    <TapRipple x="50%" y="62%" triggerFrame={26} />
                  </div>
                ) : (
                  <div
                    style={{
                      flex: 1,
                      opacity: resultReveal,
                      transform: `translate3d(0, ${(1 - resultReveal) * 16}px, 0)`,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      padding: '4px 4px',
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
                            fontSize: 11.5,
                            fontWeight: 600,
                            color: COLORS.textMuted,
                          }}
                        >
                          Contoh Simulasi Hasil
                        </div>
                        <div
                          style={{
                            fontFamily: FONTS.display,
                            fontSize: 23,
                            fontWeight: 800,
                            color: COLORS.textPrimary,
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

                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 10,
                      }}
                    >
                      {[
                        { name: 'Early Blight', pct: barEarly, color: COLORS.warning },
                        { name: 'Target Spot', pct: barTarget, color: COLORS.targetSpot },
                        { name: 'Healthy', pct: barHealthy, color: COLORS.freshGreen },
                      ].map((row) => (
                        <div key={row.name}>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontSize: 12.5,
                              fontWeight: 600,
                              color: COLORS.textPrimary,
                              marginBottom: 4,
                            }}
                          >
                            <span>{row.name}</span>
                            <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                              {Math.round(row.pct)}%
                            </span>
                          </div>
                          <div
                            style={{
                              height: 7,
                              borderRadius: 999,
                              backgroundColor: COLORS.surfacePill,
                              overflow: 'hidden',
                            }}
                          >
                            <div
                              style={{
                                height: '100%',
                                width: `${row.pct}%`,
                                borderRadius: 999,
                                backgroundColor: row.color,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div
                      style={{
                        padding: '10px 12px',
                        borderRadius: 14,
                        backgroundColor: COLORS.limeSoft,
                        color: COLORS.forest,
                        fontSize: 12,
                        fontWeight: 600,
                      }}
                    >
                      Rekomendasi bahan aktif & kode rotasi <strong>FRAC</strong>
                    </div>
                  </div>
                )}
              </div>
            </IPhoneMockup>
          </SpringPop>
        </div>

        {/* Right: 4-Layer Anti-Hallucination & Copy */}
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
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <EditorialProgressRail step={3} total={6} />
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 600,
                  color: COLORS.textSecondary,
                }}
              >
                AI On-Device & Gatekeeper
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
                    color: COLORS.textPrimary,
                    lineHeight: 1.06,
                    letterSpacing: '-0.03em',
                  }}
                >
                  Arahkan kamera.
                </div>
              </LineMask>
              <LineMask delay={20} duration={24}>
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
                  Bekerja tanpa GPU cloud.
                </div>
              </LineMask>
            </div>

            <div
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 28,
                padding: '28px 30px',
                border: `1px solid ${COLORS.borderSoft}`,
                boxShadow: '0 16px 42px rgba(23,76,56,0.07)',
                display: 'flex',
                flexDirection: 'column',
                gap: 14,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  marginBottom: 4,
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
                  Pipeline Anti-Halusinasi 4 Lapis
                </span>
              </div>

              {LAYERS.map((layer) => {
                const active = frame >= layer.delay;
                return (
                  <div
                    key={layer.title}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      padding: '14px 18px',
                      borderRadius: 16,
                      backgroundColor: active ? '#F1F7F2' : COLORS.surfaceSoft,
                      border: `1px solid ${active ? '#CFE2D4' : COLORS.borderSoft}`,
                    }}
                  >
                    <CheckCircle2
                      size={22}
                      color={active ? COLORS.freshGreen : COLORS.textMuted}
                    />
                    <div>
                      <div
                        style={{
                          fontSize: 19,
                          fontWeight: 700,
                          color: active
                            ? COLORS.textPrimary
                            : COLORS.textSecondary,
                        }}
                      >
                        {layer.title}
                      </div>
                      <div
                        style={{
                          fontSize: 15.5,
                          color: COLORS.textSecondary,
                          marginTop: 2,
                        }}
                      >
                        {layer.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <FadeSlide delay={140} distance={10}>
            <span style={{ fontSize: 17, color: COLORS.textSecondary }}>
              Hasil AI adalah skrining awal, selalu konfirmasi ke PPL setempat.
            </span>
          </FadeSlide>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
