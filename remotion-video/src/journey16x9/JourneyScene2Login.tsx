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
import { ArrowRight, CheckCircle2, Mail, ShieldCheck } from 'lucide-react';
import { BRAND, COLORS, FONTS } from '../theme';
import {
  EDITORIAL_EASE,
  SubtleGridOverlay,
} from '../components/MotionPrimitives';
import { TapRipple } from '../components/TapRipple';

const POP = { damping: 14, stiffness: 160, mass: 0.75 } as const;

export const JourneyScene2Login: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const cardIn = spring({ frame: frame - 4, fps, config: POP });
  const zoomOut = interpolate(frame, [156, 194], [1, 1.18], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  const googlePressed = frame >= 74 && frame < 110;
  const demoPressed = frame >= 118;
  const successPop = spring({ frame: frame - 134, fps, config: POP });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bgMain,
        overflow: 'hidden',
        fontFamily: FONTS.sans,
      }}
    >
      <Audio src={staticFile('audio/journey/vo_j2_login.mp3')} volume={1} />
      <SubtleGridOverlay />

      {/* Moving emerald halo */}
      <div
        style={{
          position: 'absolute',
          right: interpolate(frame, [0, 194], [-220, 120]),
          top: -120,
          width: 720,
          height: 720,
          borderRadius: 999,
          background:
            'radial-gradient(circle, rgba(29,154,92,0.16) 0%, rgba(29,154,92,0) 70%)',
        }}
      />

      {/* Top Tag */}
      <div
        style={{
          position: 'absolute',
          top: 42,
          left: 72,
          right: 72,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 10,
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
          Daftar · Login · 1-Klik
        </div>
        <div
          style={{
            padding: '10px 20px',
            borderRadius: 999,
            backgroundColor: COLORS.surface,
            border: `1px solid ${COLORS.borderSoft}`,
            color: COLORS.forest,
            fontSize: 16,
            fontWeight: 700,
          }}
        >
          02 · Masuk Portal Petani
        </div>
      </div>

      {/* Main Split Login Card Morph */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          transform: `scale(${zoomOut})`,
        }}
      >
        <div
          style={{
            width: 1180,
            height: 670,
            borderRadius: 42,
            backgroundColor: '#FFFFFF',
            border: `1.5px solid ${COLORS.borderSoft}`,
            boxShadow: '0 38px 96px rgba(23,76,56,0.14)',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            overflow: 'hidden',
            transform: `perspective(1400px) rotateY(${interpolate(cardIn, [0, 1], [-14, 0])}deg) scale(${interpolate(cardIn, [0, 1], [0.84, 1])})`,
            opacity: interpolate(frame, [0, 12], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          {/* Left Botanical Brand Side */}
          <div style={{ position: 'relative', overflow: 'hidden' }}>
            <Img
              src={staticFile('assets/greenhouse-hd.jpg')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${interpolate(frame, [0, 194], [1.04, 1.12])})`,
              }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(170deg, rgba(23,76,56,0.92) 0%, rgba(10,30,22,0.88) 100%)',
                padding: '48px 46px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                color: '#FFFFFF',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <div
                  style={{
                    width: 52,
                    height: 52,
                    borderRadius: 16,
                    backgroundColor: '#FFFFFF',
                    padding: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Img
                    src={staticFile('assets/logo.png')}
                    style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  />
                </div>
                <div>
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 26,
                      fontWeight: 800,
                    }}
                  >
                    {BRAND.name}
                  </div>
                  <div style={{ fontSize: 14, color: COLORS.limeAccent }}>
                    {BRAND.tagline}
                  </div>
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 46,
                    fontWeight: 800,
                    lineHeight: 1.08,
                    letterSpacing: '-0.03em',
                  }}
                >
                  Masuk dalam
                  <br />
                  <span style={{ color: COLORS.limeAccent }}>satu detik.</span>
                </div>
                <p
                  style={{
                    margin: '16px 0 0',
                    fontSize: 19,
                    color: 'rgba(255,255,255,0.82)',
                    lineHeight: 1.45,
                  }}
                >
                  Pilih daftar akun baru, Google OAuth, atau langsung coba akun
                  demo terisolasi.
                </p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  fontSize: 15,
                  color: 'rgba(255,255,255,0.78)',
                }}
              >
                <ShieldCheck size={18} color={COLORS.limeAccent} />
                <span>Aman · Supabase RLS · UU PDP</span>
              </div>
            </div>
          </div>

          {/* Right Interactive Auth Controls */}
          <div
            style={{
              padding: '50px 54px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: 18,
              position: 'relative',
            }}
          >
            {/* Top Demo Quick Access Dropdown Pill */}
            <div
              style={{
                alignSelf: 'flex-end',
                padding: '10px 20px',
                borderRadius: 999,
                backgroundColor: demoPressed ? COLORS.forest : COLORS.limeSoft,
                color: demoPressed ? '#FFFFFF' : COLORS.forest,
                fontSize: 15,
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                transform: `scale(${demoPressed ? 0.96 : 1})`,
                boxShadow: demoPressed
                  ? '0 10px 24px rgba(23,76,56,0.28)'
                  : 'none',
              }}
            >
              <span>Akses Cepat Demo · Petani</span>
              <ArrowRight size={16} />
            </div>
            <TapRipple x="74%" y="19%" triggerFrame={116} />

            <div>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 34,
                  fontWeight: 800,
                  color: COLORS.textPrimary,
                }}
              >
                Selamat Datang
              </div>
              <div
                style={{
                  fontSize: 17,
                  color: COLORS.textSecondary,
                  marginTop: 4,
                }}
              >
                Daftar akun petani atau masuk instan.
              </div>
            </div>

            {/* Email Input Mock */}
            <div
              style={{
                height: 58,
                borderRadius: 16,
                border: `1.5px solid ${COLORS.borderSoft}`,
                backgroundColor: COLORS.surfaceSoft,
                padding: '0 18px',
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                color: COLORS.textSecondary,
                fontSize: 16,
              }}
            >
              <Mail size={19} />
              <span>petani@kebuntomat.id</span>
            </div>

            {/* Primary Login Button */}
            <div
              style={{
                height: 58,
                borderRadius: 16,
                backgroundColor: COLORS.forest,
                color: '#FFFFFF',
                fontFamily: FONTS.display,
                fontSize: 19,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 10,
              }}
            >
              <span>Daftar / Masuk Akun</span>
              <ArrowRight size={19} />
            </div>

            {/* Divider */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                color: COLORS.textMuted,
                fontSize: 14,
                fontWeight: 600,
              }}
            >
              <div
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: COLORS.borderSoft,
                }}
              />
              <span>atau</span>
              <div
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: COLORS.borderSoft,
                }}
              />
            </div>

            {/* Google OAuth Button */}
            <div
              style={{
                position: 'relative',
                height: 58,
                borderRadius: 16,
                border: `1.5px solid ${googlePressed ? COLORS.freshGreen : COLORS.borderStrong}`,
                backgroundColor: googlePressed ? '#F1F7F2' : '#FFFFFF',
                color: COLORS.textPrimary,
                fontFamily: FONTS.display,
                fontSize: 18,
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 12,
                transform: `scale(${googlePressed ? 0.96 : 1})`,
              }}
            >
              <span
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 999,
                  background:
                    'conic-gradient(#EA4335 0 25%, #FBBC05 25% 50%, #34A853 50% 75%, #4285F4 75% 100%)',
                  display: 'inline-block',
                }}
              />
              <span>Masuk dengan Google</span>
            </div>
            <TapRipple x="50%" y="76%" triggerFrame={70} />

            {/* Portal Ready Pop-up Toast */}
            {frame >= 134 && (
              <div
                style={{
                  position: 'absolute',
                  bottom: 26,
                  left: 54,
                  right: 54,
                  borderRadius: 18,
                  padding: '14px 18px',
                  backgroundColor: '#102C20',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  boxShadow: '0 18px 36px rgba(16,44,32,0.34)',
                  transform: `translate3d(0, ${(1 - successPop) * 32}px, 0) scale(${interpolate(successPop, [0, 1], [0.9, 1])})`,
                  opacity: successPop,
                }}
              >
                <CheckCircle2 size={22} color={COLORS.limeAccent} />
                <span style={{ fontSize: 16, fontWeight: 700 }}>
                  Masuk ke Portal Petani...
                </span>
              </div>
            )}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
