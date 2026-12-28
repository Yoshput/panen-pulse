import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ArrowRight, MapPin, ShieldCheck, Smartphone } from 'lucide-react';
import { BRAND, COLORS, FONTS } from '../theme';
import {
  EDITORIAL_EASE,
  EditorialProgressRail,
  FadeSlide,
  LineMask,
  SpringPop,
} from '../components/MotionPrimitives';
import { IPhoneMockup } from '../components/IPhoneMockup';

export const DemoScene1Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const bgScale = interpolate(frame, [0, durationInFrames], [1.03, 1.11], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  const phoneFloat = Math.sin(frame / 18) * 7;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.obsidian,
        overflow: 'hidden',
        fontFamily: FONTS.sans,
      }}
    >
      <Audio src={staticFile('audio/vo_1_intro.mp3')} volume={1} />

      <Img
        src={staticFile('assets/greenhouse-hd.jpg')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${bgScale})`,
        }}
      />

      <AbsoluteFill
        style={{
          background:
            'linear-gradient(108deg, rgba(8,24,18,0.92) 0%, rgba(12,37,27,0.78) 54%, rgba(14,43,32,0.48) 100%)',
        }}
      />

      {/* Subtle architectural frame */}
      <div
        style={{
          position: 'absolute',
          inset: 30,
          borderRadius: 28,
          border: '1px solid rgba(255,255,255,0.12)',
          pointerEvents: 'none',
        }}
      />

      <AbsoluteFill
        style={{
          padding: '60px 88px',
          display: 'grid',
          gridTemplateColumns: '1.15fr 0.85fr',
          gap: 56,
          alignItems: 'center',
        }}
      >
        {/* Left Editorial Copy */}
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
              <EditorialProgressRail step={1} total={6} dark />
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 500,
                  color: 'rgba(255,255,255,0.78)',
                }}
              >
                Demo Portal Petani · 16:9
              </span>
            </div>
          </FadeSlide>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Brand Lockup */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
              <SpringPop delay={8} fromScale={0.78}>
                <div
                  style={{
                    width: 82,
                    height: 82,
                    borderRadius: 22,
                    backgroundColor: 'rgba(255,255,255,0.95)',
                    padding: 12,
                    boxShadow: '0 20px 44px rgba(0,0,0,0.32)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Img
                    src={staticFile('assets/logo.png')}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'contain',
                    }}
                  />
                </div>
              </SpringPop>

              <FadeSlide delay={14} direction="left" distance={18}>
                <div>
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 38,
                      fontWeight: 800,
                      color: '#FFFFFF',
                      letterSpacing: '-0.025em',
                      lineHeight: 1.05,
                    }}
                  >
                    {BRAND.name}
                  </div>
                  <div
                    style={{
                      fontSize: 20,
                      fontWeight: 500,
                      color: COLORS.limeAccent,
                      marginTop: 2,
                    }}
                  >
                    {BRAND.tagline}
                  </div>
                </div>
              </FadeSlide>
            </div>

            {/* Hook Headline */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <LineMask delay={20} duration={24}>
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 72,
                    fontWeight: 800,
                    color: '#FFFFFF',
                    lineHeight: 1.05,
                    letterSpacing: '-0.03em',
                  }}
                >
                  Halo Sobat Tani.
                </div>
              </LineMask>
              <LineMask delay={30} duration={24}>
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 72,
                    fontWeight: 800,
                    color: COLORS.limeAccent,
                    lineHeight: 1.05,
                    letterSpacing: '-0.03em',
                  }}
                >
                  Stop nebak daun tomat.
                </div>
              </LineMask>
            </div>

            <FadeSlide delay={44} distance={18}>
              <p
                style={{
                  margin: 0,
                  fontSize: 25,
                  lineHeight: 1.48,
                  color: 'rgba(255,255,255,0.85)',
                  maxWidth: 740,
                }}
              >
                Skrining penyakit daun dengan AI lokal, pantau cuaca BMKG
                sesuai GPS, dan kelola Digital Twin Kebun 3D langsung dari HP
                kamu.
              </p>
            </FadeSlide>

            <FadeSlide delay={60} distance={16}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                {[
                  { Icon: Smartphone, label: 'AI On-Device' },
                  { Icon: MapPin, label: 'GPS & BMKG' },
                  { Icon: ShieldCheck, label: 'Gratis 1-Klik' },
                ].map(({ Icon, label }) => (
                  <div
                    key={label}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 9,
                      padding: '11px 20px',
                      borderRadius: 999,
                      backgroundColor: 'rgba(255,255,255,0.1)',
                      border: '1px solid rgba(255,255,255,0.18)',
                      color: '#FFFFFF',
                      fontSize: 18,
                      fontWeight: 600,
                    }}
                  >
                    <Icon size={18} color={COLORS.limeAccent} />
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </FadeSlide>
          </div>

          <FadeSlide delay={74} distance={12}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                fontSize: 19,
                fontWeight: 600,
                color: 'rgba(255,255,255,0.78)',
              }}
            >
              <span>{BRAND.team}</span>
              <span style={{ color: COLORS.limeAccent }}>/</span>
              <span>{BRAND.event}</span>
            </div>
          </FadeSlide>
        </div>

        {/* Right Hero iPhone Mockup */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <SpringPop delay={18} fromScale={0.86}>
            <div style={{ transform: `translate3d(0, ${phoneFloat}px, 0)` }}>
              <IPhoneMockup width={390} height={800} tiltDeg={-10}>
                {/* Mini Farmer Portal Welcome Screen */}
                <div
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    backgroundColor: COLORS.bgMain,
                    padding: '10px 18px 14px',
                    gap: 14,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div
                      style={{ display: 'flex', alignItems: 'center', gap: 8 }}
                    >
                      <Img
                        src={staticFile('assets/logo.png')}
                        style={{ width: 26, height: 26, objectFit: 'contain' }}
                      />
                      <span
                        style={{
                          fontFamily: FONTS.display,
                          fontSize: 15,
                          fontWeight: 800,
                          color: COLORS.textPrimary,
                        }}
                      >
                        PANENPULSE
                      </span>
                    </div>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: 999,
                        backgroundColor: COLORS.limeSoft,
                        color: COLORS.forest,
                      }}
                    >
                      Petani
                    </span>
                  </div>

                  {/* Hero Card inside Phone */}
                  <div
                    style={{
                      position: 'relative',
                      borderRadius: 22,
                      overflow: 'hidden',
                      height: 228,
                      boxShadow: '0 14px 28px rgba(23,76,56,0.16)',
                    }}
                  >
                    <Img
                      src={staticFile('assets/greenhouse-hd.jpg')}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background:
                          'linear-gradient(180deg, rgba(14,43,32,0.15) 0%, rgba(14,43,32,0.88) 100%)',
                        padding: 16,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'flex-end',
                        gap: 6,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: FONTS.display,
                          fontSize: 21,
                          fontWeight: 800,
                          color: '#FFFFFF',
                          lineHeight: 1.15,
                        }}
                      >
                        Halo, Petani!
                      </div>
                      <div
                        style={{
                          fontSize: 12.5,
                          color: 'rgba(255,255,255,0.86)',
                          lineHeight: 1.35,
                        }}
                      >
                        Pantau kebun tomat, cuaca GPS, dan cek daun dalam satu
                        layar.
                      </div>
                      <div
                        style={{
                          marginTop: 6,
                          alignSelf: 'flex-start',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 6,
                          padding: '8px 14px',
                          borderRadius: 999,
                          backgroundColor: COLORS.limeAccent,
                          color: COLORS.forestDeep,
                          fontSize: 12,
                          fontWeight: 700,
                        }}
                      >
                        Mulai Diagnosis <ArrowRight size={13} />
                      </div>
                    </div>
                  </div>

                  {/* Mini KPI Cards */}
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 10,
                    }}
                  >
                    {[
                      { k: 'Akurasi AI', v: '98,52%' },
                      { k: 'Kelas Daun', v: '6 Kelas' },
                    ].map((it) => (
                      <div
                        key={it.k}
                        style={{
                          backgroundColor: '#FFFFFF',
                          borderRadius: 18,
                          padding: '14px 14px',
                          border: `1px solid ${COLORS.borderSoft}`,
                        }}
                      >
                        <div
                          style={{
                            fontSize: 11,
                            color: COLORS.textSecondary,
                            fontWeight: 600,
                          }}
                        >
                          {it.k}
                        </div>
                        <div
                          style={{
                            fontFamily: FONTS.display,
                            fontSize: 22,
                            fontWeight: 800,
                            color: COLORS.forest,
                            marginTop: 4,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {it.v}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Sample Leaf Preview Strip */}
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: 18,
                      padding: 12,
                      border: `1px solid ${COLORS.borderSoft}`,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                    }}
                  >
                    <div
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: COLORS.textPrimary,
                      }}
                    >
                      Siap Deteksi Cepat
                    </div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: 8,
                      }}
                    >
                      {[
                        'assets/samples/healthy.jpg',
                        'assets/samples/early-blight.jpg',
                        'assets/samples/late-blight.jpg',
                      ].map((src) => (
                        <Img
                          key={src}
                          src={staticFile(src)}
                          style={{
                            width: '100%',
                            height: 66,
                            borderRadius: 10,
                            objectFit: 'cover',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </IPhoneMockup>
            </div>
          </SpringPop>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
