import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { BRAND, COLORS, FONTS, LAYOUT } from '../theme';
import {
  EDITORIAL_EASE,
  EditorialProgressRail,
  FadeSlide,
  LineMask,
  SpringPop,
} from './MotionPrimitives';

export const Scene1Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const imgScale = interpolate(frame, [0, durationInFrames], [1.03, 1.12], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  const imgY = interpolate(frame, [0, durationInFrames], [0, -24], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const dividerScale = interpolate(frame, [38, 72], [0, 1], {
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
      {/* Full-bleed HD Greenhouse Backdrop with Ken Burns */}
      <Img
        src={staticFile('assets/greenhouse-hd.jpg')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${imgScale}) translate3d(0, ${imgY}px, 0)`,
          willChange: 'transform',
        }}
      />

      {/* Editorial Forest Scrim */}
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(8,24,18,0.72) 0%, rgba(14,43,32,0.34) 36%, rgba(10,30,22,0.78) 70%, rgba(8,24,18,0.95) 100%)',
        }}
      />

      {/* Subtle architectural frame lines */}
      <div
        style={{
          position: 'absolute',
          inset: 32,
          borderRadius: 28,
          border: '1px solid rgba(255,255,255,0.14)',
          pointerEvents: 'none',
        }}
      />

      {/* Content Container */}
      <AbsoluteFill
        style={{
          padding: `${LAYOUT.padY}px ${LAYOUT.padX}px`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Top Row */}
        <FadeSlide delay={4} direction="down" distance={16}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <EditorialProgressRail step={1} dark />
            <span
              style={{
                fontSize: 20,
                fontWeight: 500,
                color: 'rgba(255,255,255,0.82)',
                letterSpacing: '0.02em',
              }}
            >
              {BRAND.event}
            </span>
          </div>
        </FadeSlide>

        {/* Bottom Hero Editorial Block */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {/* Brand Lockup */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
            <SpringPop delay={10} fromScale={0.78}>
              <div
                style={{
                  width: 96,
                  height: 96,
                  borderRadius: 26,
                  backgroundColor: 'rgba(255,255,255,0.94)',
                  border: '1px solid rgba(255,255,255,0.5)',
                  boxShadow: '0 22px 48px rgba(0,0,0,0.28)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: 14,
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

            <FadeSlide delay={18} direction="left" distance={22}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                <span
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 44,
                    fontWeight: 800,
                    color: '#FFFFFF',
                    letterSpacing: '-0.025em',
                    lineHeight: 1.05,
                  }}
                >
                  {BRAND.name}
                </span>
                <span
                  style={{
                    fontSize: 22,
                    fontWeight: 500,
                    color: COLORS.limeAccent,
                    letterSpacing: '0.01em',
                  }}
                >
                  {BRAND.tagline}
                </span>
              </div>
            </FadeSlide>
          </div>

          {/* Hairline Accent */}
          <div
            style={{
              height: 2,
              width: 140,
              backgroundColor: COLORS.limeAccent,
              transformOrigin: 'left center',
              transform: `scaleX(${dividerScale})`,
            }}
          />

          {/* Main Opening Hook */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <LineMask delay={24} duration={26}>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 80,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  lineHeight: 1.04,
                  letterSpacing: '-0.035em',
                }}
              >
                Panen lebih pasti.
              </div>
            </LineMask>
            <LineMask delay={34} duration={26}>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 80,
                  fontWeight: 800,
                  color: COLORS.limeAccent,
                  lineHeight: 1.04,
                  letterSpacing: '-0.035em',
                }}
              >
                Mulai dari satu daun.
              </div>
            </LineMask>
          </div>

          <FadeSlide delay={48} distance={20}>
            <p
              style={{
                margin: 0,
                fontSize: 28,
                fontWeight: 400,
                lineHeight: 1.45,
                color: 'rgba(255,255,255,0.84)',
                maxWidth: 840,
              }}
            >
              Platform kecerdasan tanaman tomat dengan AI on-device, Digital
              Twin Kebun 3D, dan pemantauan cuaca aktual BMKG.
            </p>
          </FadeSlide>

          {/* Clean Pillar Strip */}
          <FadeSlide delay={62} distance={18}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 18,
                paddingTop: 8,
                fontSize: 21,
                fontWeight: 600,
                color: 'rgba(255,255,255,0.9)',
              }}
            >
              <span>AI On-Device</span>
              <span style={{ color: COLORS.limeAccent }}>/</span>
              <span>Digital Twin 3D</span>
              <span style={{ color: COLORS.limeAccent }}>/</span>
              <span>BMKG Live</span>
            </div>
          </FadeSlide>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
