import type { ReactNode } from 'react';
import {
  AbsoluteFill,
  OffthreadVideo,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { Lock } from 'lucide-react';
import { BRAND, COLORS, FONTS } from '../theme';
import { EDITORIAL_EASE } from './MotionPrimitives';
import { IPhoneMockup } from './IPhoneMockup';

export const PRO_SPRING = { damping: 16, stiffness: 155, mass: 0.78 } as const;

interface LiveClipStageProps {
  src: string;
  startFrom?: number;
  playbackRate?: number;
  urlPath?: string;
  badge: string;
  title: string;
  highlight: string;
  subtitle?: string;
  zoomFrom?: number;
  zoomTo?: number;
  origin?: string;
  mobileClipSrc?: string;
  mobileStartFrom?: number;
  mobilePlaybackRate?: number;
  darkBg?: boolean;
  extraOverlay?: ReactNode;
  cornerTags?: string[];
}

/**
 * International-grade SaaS product-film stage wrapping REAL recorded
 * <OffthreadVideo> navigation footage with smooth dynamic camera zooms,
 * floating lower-third kinetic titles, and optional live Mobile PiP video.
 */
export const LiveClipStage: React.FC<LiveClipStageProps> = ({
  src,
  startFrom = 0,
  playbackRate = 1,
  urlPath = '',
  badge,
  title,
  highlight,
  subtitle,
  zoomFrom = 1.0,
  zoomTo = 1.07,
  origin = '50% 45%',
  mobileClipSrc,
  mobileStartFrom = 0,
  mobilePlaybackRate = 1,
  darkBg = true,
  extraOverlay,
  cornerTags = [],
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const scale = interpolate(frame, [0, durationInFrames], [zoomFrom, zoomTo], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  const frameIn = spring({ frame: frame - 2, fps, config: PRO_SPRING });
  const titleIn = spring({ frame: frame - 8, fps, config: PRO_SPRING });
  const pipIn = spring({ frame: frame - 18, fps, config: PRO_SPRING });
  const pipFloat = Math.sin(frame / 16) * 5;

  const hasPip = Boolean(mobileClipSrc);

  return (
    <AbsoluteFill
      style={{
        background: darkBg
          ? `linear-gradient(155deg, ${COLORS.obsidian} 0%, ${COLORS.forestDeep} 52%, ${COLORS.forest} 100%)`
          : COLORS.bgMain,
        overflow: 'hidden',
        fontFamily: FONTS.sans,
      }}
    >
      {/* Subtle ambient glow behind the live video stage */}
      <div
        style={{
          position: 'absolute',
          left: '18%',
          top: '12%',
          width: 1100,
          height: 760,
          borderRadius: 999,
          background: darkBg
            ? 'radial-gradient(circle, rgba(184,233,134,0.12) 0%, rgba(184,233,134,0) 70%)'
            : 'radial-gradient(circle, rgba(29,154,92,0.1) 0%, rgba(29,154,92,0) 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Top Subtle Editorial Bar */}
      <div
        style={{
          position: 'absolute',
          top: 28,
          left: 52,
          right: 52,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          zIndex: 30,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 10,
            padding: '8px 18px',
            borderRadius: 999,
            backgroundColor: darkBg
              ? 'rgba(255,255,255,0.1)'
              : 'rgba(23,76,56,0.08)',
            border: darkBg
              ? '1px solid rgba(184,233,134,0.38)'
              : `1px solid ${COLORS.borderStrong}`,
            color: darkBg ? COLORS.limeAccent : COLORS.forest,
            fontSize: 15,
            fontWeight: 700,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              backgroundColor: '#34D399',
            }}
          />
          <span>{badge}</span>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          {cornerTags.map((tag, i) => {
            const tp = spring({
              frame: frame - (14 + i * 6),
              fps,
              config: PRO_SPRING,
            });
            return (
              <div
                key={tag}
                style={{
                  transform: `scale(${tp})`,
                  opacity: tp,
                  padding: '8px 16px',
                  borderRadius: 999,
                  backgroundColor: darkBg
                    ? 'rgba(255,255,255,0.08)'
                    : '#FFFFFF',
                  border: darkBg
                    ? '1px solid rgba(255,255,255,0.16)'
                    : `1px solid ${COLORS.borderSoft}`,
                  color: darkBg ? '#FFFFFF' : COLORS.forest,
                  fontSize: 14.5,
                  fontWeight: 600,
                }}
              >
                {tag}
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Live Recorded Desktop Video Window */}
      <div
        style={{
          position: 'absolute',
          left: 52,
          right: hasPip ? 390 : 52,
          top: 86,
          bottom: 132,
          borderRadius: 24,
          overflow: 'hidden',
          backgroundColor: '#FFFFFF',
          border: darkBg
            ? '1.5px solid rgba(255,255,255,0.22)'
            : `1.5px solid ${COLORS.borderStrong}`,
          boxShadow: '0 40px 96px rgba(0, 0, 0, 0.36)',
          display: 'flex',
          flexDirection: 'column',
          transform: `perspective(1600px) rotateX(${interpolate(frameIn, [0, 1], [6, 0])}deg) scale(${interpolate(frameIn, [0, 1], [0.94, 1])})`,
          opacity: interpolate(frame, [0, 10], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
          zIndex: 10,
        }}
      >
        {/* Crisp Minimal Browser Top Bar */}
        <div
          style={{
            height: 38,
            backgroundColor: '#F3F4F1',
            borderBottom: `1px solid ${COLORS.borderSoft}`,
            padding: '0 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', gap: 7 }}>
            {['#E06C65', '#E5B24C', '#34A866'].map((c) => (
              <div
                key={c}
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  backgroundColor: c,
                }}
              />
            ))}
          </div>
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '3px 16px',
              borderRadius: 999,
              backgroundColor: '#FFFFFF',
              border: `1px solid ${COLORS.borderSoft}`,
              fontSize: 12.5,
              fontWeight: 600,
              color: COLORS.textSecondary,
            }}
          >
            <Lock size={11} color={COLORS.freshGreen} />
            <span>
              {BRAND.domain}
              {urlPath}
            </span>
          </div>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              color: COLORS.freshGreen,
              letterSpacing: '0.04em',
            }}
          >
            LIVE
          </span>
        </div>

        {/* REAL Recorded Web Video with Dynamic Camera Punch-In */}
        <div
          style={{
            position: 'relative',
            flex: 1,
            minHeight: 0,
            overflow: 'hidden',
            backgroundColor: '#F3F4F1',
          }}
        >
          <OffthreadVideo
            src={staticFile(src)}
            startFrom={startFrom}
            playbackRate={playbackRate}
            muted
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              objectPosition: 'center center',
              backgroundColor: '#F3F4F1',
              transformOrigin: origin,
              transform: `scale(${scale})`,
            }}
          />
          {extraOverlay}
        </div>
      </div>

      {/* Optional Floating LIVE Mobile iPhone PiP Video */}
      {mobileClipSrc && (
        <div
          style={{
            position: 'absolute',
            right: 48,
            top: 96,
            transform: `translate3d(0, ${(1 - pipIn) * 60 + pipFloat}px, 0) scale(${interpolate(pipIn, [0, 1], [0.82, 1])})`,
            opacity: interpolate(frame, [14, 24], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            zIndex: 25,
          }}
        >
          <IPhoneMockup width={356} height={732} tiltDeg={-8}>
            <OffthreadVideo
              src={staticFile(mobileClipSrc)}
              startFrom={mobileStartFrom}
              playbackRate={mobilePlaybackRate}
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'top center',
              }}
            />
          </IPhoneMockup>
        </div>
      )}

      {/* Sleek Kinetic Lower-Third Editorial Caption */}
      <div
        style={{
          position: 'absolute',
          left: 52,
          right: 52,
          bottom: 24,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          transform: `translate3d(0, ${(1 - titleIn) * 28}px, 0)`,
          opacity: titleIn,
          zIndex: 35,
        }}
      >
        <div>
          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: 50,
              fontWeight: 800,
              lineHeight: 1.04,
              letterSpacing: '-0.03em',
              color: darkBg ? '#FFFFFF' : COLORS.textPrimary,
            }}
          >
            {title}{' '}
            <span style={{ color: darkBg ? COLORS.limeAccent : COLORS.forest }}>
              {highlight}
            </span>
          </div>
          {subtitle && (
            <div
              style={{
                fontSize: 19,
                fontWeight: 500,
                color: darkBg ? 'rgba(255,255,255,0.74)' : COLORS.textSecondary,
                marginTop: 5,
              }}
            >
              {subtitle}
            </div>
          )}
        </div>

        <span
          style={{
            fontSize: 17,
            fontWeight: 700,
            color: darkBg ? 'rgba(255,255,255,0.68)' : COLORS.forest,
          }}
        >
          {BRAND.domain}
        </span>
      </div>
    </AbsoluteFill>
  );
};
