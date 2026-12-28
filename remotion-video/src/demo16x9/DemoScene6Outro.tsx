import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ArrowUpRight, Globe } from 'lucide-react';
import { BRAND, COLORS, FONTS } from '../theme';
import {
  EDITORIAL_EASE,
  EditorialProgressRail,
  FadeSlide,
  SpringPop,
} from '../components/MotionPrimitives';

export const DemoScene6Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const bgScale = interpolate(frame, [0, durationInFrames], [1.03, 1.1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  const sheenX = interpolate(frame, [48, 96], [-120, 220], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.obsidian,
        overflow: 'hidden',
        fontFamily: FONTS.sans,
      }}
    >
      <Audio src={staticFile('audio/vo_6_outro.mp3')} volume={1} />

      <Img
        src={staticFile('assets/highland.jpg')}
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
            'linear-gradient(180deg, rgba(8,24,18,0.8) 0%, rgba(14,43,32,0.7) 50%, rgba(8,24,18,0.92) 100%)',
        }}
      />

      <AbsoluteFill
        style={{
          padding: '60px 88px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <FadeSlide delay={4} direction="down" distance={14} style={{ width: '100%' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <EditorialProgressRail step={6} total={6} dark />
            <span
              style={{
                fontSize: 18,
                fontWeight: 500,
                color: 'rgba(255,255,255,0.78)',
              }}
            >
              {BRAND.event}
            </span>
          </div>
        </FadeSlide>

        <SpringPop delay={10} fromScale={0.9}>
          <div
            style={{
              width: 1120,
              backgroundColor: '#FFFFFF',
              borderRadius: 44,
              padding: '64px 72px',
              boxShadow: '0 40px 96px rgba(0,0,0,0.36)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 24,
            }}
          >
            <SpringPop delay={16} fromScale={0.78}>
              <div
                style={{
                  width: 112,
                  height: 112,
                  borderRadius: 30,
                  backgroundColor: COLORS.surfaceSoft,
                  border: `1px solid ${COLORS.borderSoft}`,
                  padding: 16,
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

            <div>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 66,
                  fontWeight: 800,
                  color: COLORS.textPrimary,
                  letterSpacing: '-0.03em',
                  lineHeight: 1.05,
                }}
              >
                {BRAND.name}
              </div>
              <div
                style={{
                  fontSize: 27,
                  fontWeight: 600,
                  color: COLORS.freshGreen,
                  marginTop: 8,
                }}
              >
                {BRAND.tagline}
              </div>
            </div>

            <p
              style={{
                margin: 0,
                fontSize: 23,
                lineHeight: 1.48,
                color: COLORS.textSecondary,
                maxWidth: 740,
              }}
            >
              Buka sekarang di browser atau pasang ke layar utama HP sebagai
              PWA. Coba langsung dengan akun demo satu klik.
            </p>

            <FadeSlide delay={28} distance={16}>
              <div
                style={{
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '22px 44px',
                  borderRadius: 999,
                  backgroundColor: COLORS.forest,
                  color: '#FFFFFF',
                  fontFamily: FONTS.display,
                  fontSize: 26,
                  fontWeight: 700,
                  boxShadow: '0 18px 40px rgba(23,76,56,0.28)',
                }}
              >
                <span>Coba Demo Petani 1-Klik</span>
                <ArrowUpRight size={24} strokeWidth={2.5} />
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: `${sheenX}%`,
                    width: '32%',
                    background:
                      'linear-gradient(105deg, transparent 0%, rgba(184,233,134,0.35) 50%, transparent 100%)',
                    pointerEvents: 'none',
                  }}
                />
              </div>
            </FadeSlide>

            <FadeSlide delay={38} distance={12}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 32,
                  marginTop: 8,
                }}
              >
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                    fontSize: 23,
                    fontWeight: 700,
                    color: COLORS.forest,
                  }}
                >
                  <Globe size={22} />
                  <span>{BRAND.domain}</span>
                </div>
                <span style={{ color: COLORS.borderStrong }}>|</span>
                <span
                  style={{
                    fontSize: 19,
                    fontWeight: 500,
                    color: COLORS.textMuted,
                  }}
                >
                  {BRAND.repo}
                </span>
              </div>
            </FadeSlide>
          </div>
        </SpringPop>

        <FadeSlide delay={48} distance={10}>
          <div
            style={{
              fontSize: 19,
              fontWeight: 500,
              color: 'rgba(255,255,255,0.78)',
            }}
          >
            {BRAND.team} · Telkom University Purwokerto
          </div>
        </FadeSlide>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
