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
import { ArrowUpRight, Globe } from 'lucide-react';
import { BRAND, COLORS, FONTS } from '../theme';
import { EDITORIAL_EASE, FadeSlide } from '../components/MotionPrimitives';

const POP = { damping: 14, stiffness: 155, mass: 0.78 } as const;

export const JourneyScene7Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const bgScale = interpolate(frame, [0, durationInFrames], [1.03, 1.12], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  const cardPop = spring({ frame: frame - 8, fps, config: POP });
  const logoBounce = spring({ frame: frame - 18, fps, config: POP });
  const sheenX = interpolate(frame, [44, 88], [-120, 220], {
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
      <Audio src={staticFile('audio/journey/vo_j7_outro.mp3')} volume={1} />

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
            'linear-gradient(180deg, rgba(8,24,18,0.78) 0%, rgba(14,43,32,0.68) 50%, rgba(8,24,18,0.92) 100%)',
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: 72,
        }}
      >
        <div
          style={{
            width: 1120,
            backgroundColor: '#FFFFFF',
            borderRadius: 46,
            padding: '64px 72px',
            boxShadow: '0 44px 100px rgba(0,0,0,0.42)',
            transform: `scale(${interpolate(cardPop, [0, 1], [0.82, 1])})`,
            opacity: interpolate(frame, [6, 18], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 24,
          }}
        >
          <div
            style={{
              width: 116,
              height: 116,
              borderRadius: 32,
              backgroundColor: COLORS.surfaceSoft,
              border: `1.5px solid ${COLORS.borderSoft}`,
              padding: 16,
              transform: `scale(${logoBounce})`,
              boxShadow: '0 18px 36px rgba(23,76,56,0.12)',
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
                fontSize: 70,
                fontWeight: 800,
                color: COLORS.textPrimary,
                letterSpacing: '-0.035em',
                lineHeight: 1.04,
              }}
            >
              {BRAND.name}
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: COLORS.freshGreen,
                marginTop: 8,
              }}
            >
              {BRAND.tagline}
            </div>
          </div>

          <FadeSlide delay={24} distance={14}>
            <div
              style={{
                position: 'relative',
                overflow: 'hidden',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                padding: '22px 46px',
                borderRadius: 999,
                backgroundColor: COLORS.forest,
                color: '#FFFFFF',
                fontFamily: FONTS.display,
                fontSize: 27,
                fontWeight: 700,
                boxShadow: '0 18px 42px rgba(23,76,56,0.3)',
              }}
            >
              <span>Coba Sekarang · Gratis</span>
              <ArrowUpRight size={25} strokeWidth={2.5} />
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${sheenX}%`,
                  width: '32%',
                  background:
                    'linear-gradient(105deg, transparent 0%, rgba(184,233,134,0.38) 50%, transparent 100%)',
                }}
              />
            </div>
          </FadeSlide>

          <FadeSlide delay={34} distance={12}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                marginTop: 6,
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  fontSize: 24,
                  fontWeight: 800,
                  color: COLORS.forest,
                }}
              >
                <Globe size={23} />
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
      </AbsoluteFill>

      <div
        style={{
          position: 'absolute',
          bottom: 42,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: 19,
          fontWeight: 500,
          color: 'rgba(255,255,255,0.8)',
        }}
      >
        {BRAND.team} · Telkom University Purwokerto · {BRAND.event}
      </div>
    </AbsoluteFill>
  );
};
