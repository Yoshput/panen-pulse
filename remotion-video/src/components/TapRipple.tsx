import { interpolate, useCurrentFrame } from 'remotion';
import { COLORS } from '../theme';

interface TapRippleProps {
  x: string | number;
  y: string | number;
  triggerFrame: number;
  color?: string;
}

/**
 * Clean interactive touch indicator ripple simulating a finger tap on screen.
 */
export const TapRipple: React.FC<TapRippleProps> = ({
  x,
  y,
  triggerFrame,
  color = COLORS.freshGreen,
}) => {
  const frame = useCurrentFrame();
  const rel = frame - triggerFrame;
  if (rel < -6 || rel > 28) return null;

  const ringScale = interpolate(rel, [0, 24], [0.4, 2.2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const ringOpacity = interpolate(rel, [0, 6, 24], [0, 0.75, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dotOpacity = interpolate(rel, [-6, 0, 12, 22], [0, 0.95, 0.95, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const dotScale = interpolate(rel, [-6, 0, 6, 12], [1.2, 0.85, 1.0, 0.9], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
        zIndex: 25,
      }}
    >
      <div
        style={{
          width: 44,
          height: 44,
          borderRadius: 999,
          border: `3px solid ${color}`,
          transform: `scale(${ringScale})`,
          opacity: ringOpacity,
          position: 'absolute',
          left: -22,
          top: -22,
        }}
      />
      <div
        style={{
          width: 24,
          height: 24,
          borderRadius: 999,
          backgroundColor: 'rgba(255,255,255,0.9)',
          border: `2.5px solid ${color}`,
          boxShadow: '0 6px 18px rgba(0,0,0,0.22)',
          transform: `scale(${dotScale})`,
          opacity: dotOpacity,
          position: 'absolute',
          left: -12,
          top: -12,
        }}
      />
    </div>
  );
};
