import type { ReactNode } from 'react';
import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS } from '../theme';
import {
  EDITORIAL_EASE,
  SubtleGridOverlay,
} from './MotionPrimitives';
import { DesktopFrame } from './DesktopFrame';
import { IPhoneMockup } from './IPhoneMockup';

export const SNAP_SPRING = { damping: 14, stiffness: 170, mass: 0.72 } as const;

interface DualDeviceStageProps {
  stepBadge: string;
  sectionTitle: string;
  headline: string;
  accentWord: string;
  urlPath: string;
  desktopSrc: string;
  mobileSrc: string;
  dark?: boolean;
  swapSides?: boolean;
  desktopOverlay?: ReactNode;
  mobileOverlay?: ReactNode;
  accentPills?: string[];
  desktopPanScale?: [number, number];
  desktopPanY?: [number, number];
  mobilePanY?: [number, number];
  footerNote?: string;
}

/**
 * Energetic 16:9 side-by-side showcase displaying REAL PanenPulse Desktop
 * and Mobile screenshots simultaneously with smooth 3D perspective drift,
 * overshoot springs, and subtle Ken Burns pans.
 */
export const DualDeviceStage: React.FC<DualDeviceStageProps> = ({
  stepBadge,
  sectionTitle,
  headline,
  accentWord,
  urlPath,
  desktopSrc,
  mobileSrc,
  dark = false,
  swapSides = false,
  desktopOverlay,
  mobileOverlay,
  accentPills = [],
  desktopPanScale = [1.0, 1.025],
  desktopPanY = [0, 0],
  mobilePanY = [0, 0],
  footerNote,
}) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const deskSpring = spring({ frame: frame - 4, fps, config: SNAP_SPRING });
  const mobSpring = spring({ frame: frame - 14, fps, config: SNAP_SPRING });

  const deskTiltY = interpolate(
    frame,
    [0, durationInFrames],
    swapSides ? [-9, -3] : [9, 3],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EDITORIAL_EASE }
  );
  const mobTiltY = interpolate(
    frame,
    [0, durationInFrames],
    swapSides ? [14, 6] : [-14, -6],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EDITORIAL_EASE }
  );
  const mobFloat = Math.sin(frame / 16) * 6;

  const dScale = interpolate(frame, [0, durationInFrames], desktopPanScale, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });
  const dY = interpolate(frame, [0, durationInFrames], desktopPanY, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });
  const mY = interpolate(frame, [0, durationInFrames], mobilePanY, {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  const headProg = spring({ frame: frame - 2, fps, config: SNAP_SPRING });

  const bg = dark
    ? `linear-gradient(155deg, ${COLORS.obsidian} 0%, ${COLORS.forestDeep} 52%, ${COLORS.forest} 100%)`
    : COLORS.bgMain;
  const fg = dark ? '#FFFFFF' : COLORS.textPrimary;
  const accent = dark ? COLORS.limeAccent : COLORS.forest;

  return (
    <AbsoluteFill
      style={{
        background: bg,
        overflow: 'hidden',
        fontFamily: FONTS.sans,
      }}
    >
      <SubtleGridOverlay dark={dark} />

      {/* Subtle ambient glow */}
      <div
        style={{
          position: 'absolute',
          left: swapSides ? -120 : 1280,
          top: -120,
          width: 720,
          height: 720,
          borderRadius: 999,
          background: dark
            ? 'radial-gradient(circle, rgba(184,233,134,0.14) 0%, rgba(184,233,134,0) 70%)'
            : 'radial-gradient(circle, rgba(29,154,92,0.12) 0%, rgba(29,154,92,0) 70%)',
          pointerEvents: 'none',
        }}
      />

      {/* Header Row */}
      <div
        style={{
          position: 'absolute',
          top: 34,
          left: 64,
          right: 64,
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          zIndex: 20,
        }}
      >
        <div
          style={{
            transform: `translate3d(0, ${(1 - headProg) * -22}px, 0)`,
            opacity: headProg,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 15,
              fontWeight: 700,
              color: accent,
              letterSpacing: '0.02em',
              marginBottom: 4,
            }}
          >
            <span>{stepBadge}</span>
            <span style={{ opacity: 0.45 }}>/</span>
            <span style={{ color: dark ? 'rgba(255,255,255,0.75)' : COLORS.textSecondary }}>
              {sectionTitle}
            </span>
          </div>
          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: 48,
              fontWeight: 800,
              color: fg,
              letterSpacing: '-0.03em',
              lineHeight: 1.05,
            }}
          >
            {headline}{' '}
            <span style={{ color: accent }}>{accentWord}</span>
          </div>
        </div>

        {/* Right Quick Highlight Pills */}
        {accentPills.length > 0 && (
          <div style={{ display: 'flex', gap: 10 }}>
            {accentPills.map((p, i) => {
              const sp = spring({
                frame: frame - (16 + i * 7),
                fps,
                config: SNAP_SPRING,
              });
              return (
                <div
                  key={p}
                  style={{
                    transform: `scale(${sp})`,
                    opacity: sp,
                    padding: '10px 18px',
                    borderRadius: 999,
                    backgroundColor: dark
                      ? 'rgba(255,255,255,0.1)'
                      : '#FFFFFF',
                    border: dark
                      ? '1px solid rgba(184,233,134,0.34)'
                      : `1px solid ${COLORS.borderSoft}`,
                    color: dark ? COLORS.limeAccent : COLORS.forest,
                    fontSize: 16,
                    fontWeight: 700,
                    boxShadow: dark
                      ? 'none'
                      : '0 8px 20px rgba(23,76,56,0.06)',
                  }}
                >
                  {p}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Main Dual-Device Composition: Desktop + Mobile side-by-side */}
      <AbsoluteFill
        style={{
          padding: '148px 64px 58px',
          display: 'flex',
          flexDirection: swapSides ? 'row-reverse' : 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 38,
        }}
      >
        {/* Real Desktop Browser Window */}
        <div
          style={{
            transform: `translate3d(0, ${(1 - deskSpring) * 44}px, 0) scale(${interpolate(deskSpring, [0, 1], [0.88, 1])})`,
            opacity: interpolate(frame, [0, 12], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          <DesktopFrame
            path={urlPath}
            width={1232}
            height={780}
            tiltY={deskTiltY}
          >
            <Img
              src={staticFile(desktopSrc)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                objectPosition: 'center center',
                backgroundColor: dark ? '#0E2B20' : COLORS.bgMain,
                transform: `scale(${dScale}) translate3d(0, ${dY}px, 0)`,
              }}
            />
            {desktopOverlay}
          </DesktopFrame>
        </div>

        {/* Real Mobile iPhone 16 Pro */}
        <div
          style={{
            transform: `translate3d(0, ${(1 - mobSpring) * 60 + mobFloat}px, 0) scale(${interpolate(mobSpring, [0, 1], [0.8, 1])})`,
            opacity: interpolate(frame, [8, 22], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
          }}
        >
          <IPhoneMockup width={394} height={810} tiltDeg={mobTiltY}>
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '100%',
                overflow: 'hidden',
                backgroundColor: '#FFFFFF',
              }}
            >
              <Img
                src={staticFile(mobileSrc)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  objectPosition: 'top center',
                  backgroundColor: COLORS.bgMain,
                  transform: `translate3d(0, ${mY}px, 0)`,
                }}
              />
              {mobileOverlay}
            </div>
          </IPhoneMockup>
        </div>
      </AbsoluteFill>

      {/* Bottom Subtle Label */}
      <div
        style={{
          position: 'absolute',
          bottom: 20,
          left: 64,
          right: 64,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 14.5,
          fontWeight: 500,
          color: dark ? 'rgba(255,255,255,0.58)' : COLORS.textMuted,
        }}
      >
        <span>Tangkapan layar asli web PanenPulse (Desktop 1440px & Mobile 390px)</span>
        <span>{footerNote ?? 'panen-pulse.vercel.app'}</span>
      </div>
    </AbsoluteFill>
  );
};
