import {
  AbsoluteFill,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { ArrowUpRight, Globe } from 'lucide-react';
import { BRAND, COLORS, FONTS, LAYOUT } from '../theme';
import {
  EDITORIAL_EASE,
  EditorialProgressRail,
  FadeSlide,
  SpringPop,
} from './MotionPrimitives';

export const Scene5Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();

  const bgScale = interpolate(frame, [0, durationInFrames], [1.04, 1.11], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  // Subtle sheen sweep across CTA pill once
  const sheenX = interpolate(frame, [52, 92], [-120, 220], {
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
      {/* Dimmed Highland Greenhouse Finale Backdrop */}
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
            'linear-gradient(180deg, rgba(8,24,18,0.82) 0%, rgba(14,43,32,0.72) 50%, rgba(8,24,18,0.94) 100%)',
        }}
      />

      <AbsoluteFill
        style={{
          padding: `${LAYOUT.padY}px ${LAYOUT.padX}px`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        {/* Top Row */}
        <FadeSlide
          delay={2}
          direction="down"
          distance={14}
          style={{ width: '100%' }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <EditorialProgressRail step={5} dark />
            <span
              style={{
                fontSize: 20,
                fontWeight: 500,
                color: 'rgba(255,255,255,0.78)',
              }}
            >
              {BRAND.event}
            </span>
          </div>
        </FadeSlide>

        {/* Elevated Center White Editorial Card */}
        <SpringPop delay={12} fromScale={0.9} style={{ width: '100%' }}>
          <div
            style={{
              backgroundColor: '#FFFFFF',
              borderRadius: 42,
              padding: '64px 56px',
              boxShadow: '0 36px 90px rgba(0, 0, 0, 0.34)',
              border: '1px solid rgba(255,255,255,0.7)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              textAlign: 'center',
              gap: 24,
            }}
          >
            <SpringPop delay={20} fromScale={0.78}>
              <div
                style={{
                  width: 124,
                  height: 124,
                  borderRadius: 34,
                  backgroundColor: COLORS.surfaceSoft,
                  border: `1px solid ${COLORS.borderSoft}`,
                  padding: 18,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 14px 32px rgba(23, 76, 56, 0.1)',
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
                  fontSize: 64,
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
                  fontSize: 26,
                  fontWeight: 600,
                  color: COLORS.freshGreen,
                  marginTop: 8,
                }}
              >
                {BRAND.tagline}
              </div>
            </div>

            <div
              style={{
                width: 84,
                height: 2,
                backgroundColor: COLORS.borderStrong,
              }}
            />

            <p
              style={{
                margin: 0,
                fontSize: 24,
                lineHeight: 1.5,
                color: COLORS.textSecondary,
                maxWidth: 680,
              }}
            >
              AI on-device, Digital Twin Kebun 3D, Peta Satelit 3D, dan cuaca
              BMKG dalam satu ekosistem web progresif.
            </p>

            {/* Primary CTA Pill with Single Subtle Sheen */}
            <FadeSlide delay={34} distance={18}>
              <div
                style={{
                  marginTop: 8,
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 12,
                  padding: '20px 38px',
                  borderRadius: 999,
                  backgroundColor: COLORS.forest,
                  color: '#FFFFFF',
                  fontFamily: FONTS.display,
                  fontSize: 25,
                  fontWeight: 700,
                  boxShadow: '0 16px 36px rgba(23, 76, 56, 0.28)',
                }}
              >
                <span>Jelajahi Demo 1-Klik</span>
                <ArrowUpRight size={24} strokeWidth={2.5} />
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: `${sheenX}%`,
                    width: '32%',
                    background:
                      'linear-gradient(105deg, transparent 0%, rgba(184,233,134,0.34) 50%, transparent 100%)',
                    pointerEvents: 'none',
                  }}
                />
              </div>
            </FadeSlide>

            {/* Official Domain & Repo */}
            <FadeSlide delay={44} distance={14}>
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  marginTop: 10,
                  alignItems: 'center',
                }}
              >
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                    fontSize: 22,
                    fontWeight: 700,
                    color: COLORS.forest,
                  }}
                >
                  <Globe size={20} />
                  <span>{BRAND.domain}</span>
                </div>
                <div
                  style={{
                    fontSize: 18,
                    fontWeight: 500,
                    color: COLORS.textMuted,
                  }}
                >
                  {BRAND.repo}
                </div>
              </div>
            </FadeSlide>
          </div>
        </SpringPop>

        {/* Footer Credit */}
        <FadeSlide delay={54} distance={12}>
          <div
            style={{
              fontSize: 20,
              fontWeight: 500,
              color: 'rgba(255,255,255,0.78)',
              letterSpacing: '0.01em',
            }}
          >
            {BRAND.team} · Telkom University Purwokerto
          </div>
        </FadeSlide>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
