import type { CSSProperties, ReactNode } from 'react';
import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { COLORS, FONTS } from '../theme';

export const EDITORIAL_EASE = Easing.bezier(0.22, 1, 0.36, 1);

export const SMOOTH_SPRING = {
  damping: 18,
  stiffness: 110,
  mass: 0.9,
} as const;

export const GENTLE_SPRING = {
  damping: 24,
  stiffness: 85,
  mass: 1,
} as const;

interface RevealProps {
  children: ReactNode;
  delay?: number;
  distance?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  style?: CSSProperties;
}

export const FadeSlide: React.FC<RevealProps> = ({
  children,
  delay = 0,
  distance = 28,
  duration = 22,
  direction = 'up',
  style,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame - delay, [0, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  const offset = (1 - progress) * distance;
  let transform = 'none';
  if (direction === 'up') transform = `translate3d(0, ${offset}px, 0)`;
  else if (direction === 'down') transform = `translate3d(0, ${-offset}px, 0)`;
  else if (direction === 'left') transform = `translate3d(${offset}px, 0, 0)`;
  else if (direction === 'right') transform = `translate3d(${-offset}px, 0, 0)`;

  return (
    <div
      style={{
        opacity: progress,
        transform,
        willChange: 'opacity, transform',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

interface SpringPopProps {
  children: ReactNode;
  delay?: number;
  fromScale?: number;
  style?: CSSProperties;
}

export const SpringPop: React.FC<SpringPopProps> = ({
  children,
  delay = 0,
  fromScale = 0.88,
  style,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const progress = spring({
    frame: frame - delay,
    fps,
    config: SMOOTH_SPRING,
  });

  const scale = interpolate(progress, [0, 1], [fromScale, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const opacity = interpolate(frame - delay, [0, 12], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        opacity,
        transform: `scale(${scale})`,
        willChange: 'opacity, transform',
        ...style,
      }}
    >
      {children}
    </div>
  );
};

interface LineMaskProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  style?: CSSProperties;
}

export const LineMask: React.FC<LineMaskProps> = ({
  children,
  delay = 0,
  duration = 24,
  style,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame - delay, [0, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  const y = interpolate(progress, [0, 1], [105, 0]);

  return (
    <div style={{ overflow: 'hidden', ...style }}>
      <div
        style={{
          transform: `translate3d(0, ${y}%, 0)`,
          opacity: interpolate(progress, [0, 0.25], [0, 1], {
            extrapolateRight: 'clamp',
          }),
          willChange: 'transform, opacity',
        }}
      >
        {children}
      </div>
    </div>
  );
};

interface AnimatedCounterProps {
  to: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  delay?: number;
  duration?: number;
  style?: CSSProperties;
}

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({
  to,
  decimals = 0,
  suffix = '',
  prefix = '',
  delay = 0,
  duration = 42,
  style,
}) => {
  const frame = useCurrentFrame();
  const progress = interpolate(frame - delay, [0, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  const value = to * progress;
  const formatted =
    decimals > 0
      ? value.toFixed(decimals).replace('.', ',')
      : Math.round(value).toLocaleString('id-ID');

  return (
    <span
      style={{
        fontVariantNumeric: 'tabular-nums',
        ...style,
      }}
    >
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

export const EditorialProgressRail: React.FC<{
  step: number;
  total?: number;
  dark?: boolean;
}> = ({ step, total = 5, dark = false }) => {
  const frame = useCurrentFrame();
  const activeColor = dark ? COLORS.limeAccent : COLORS.forest;
  const trackColor = dark
    ? 'rgba(255, 255, 255, 0.2)'
    : 'rgba(24, 35, 29, 0.14)';

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        fontFamily: FONTS.sans,
      }}
    >
      {Array.from({ length: total }).map((_, idx) => {
        const isActive = idx + 1 === step;
        const isDone = idx + 1 < step;
        const width = isActive
          ? interpolate(frame, [0, 18], [16, 44], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
              easing: EDITORIAL_EASE,
            })
          : 16;

        return (
          <div
            key={idx}
            style={{
              height: 4,
              width,
              borderRadius: 999,
              backgroundColor: isActive || isDone ? activeColor : trackColor,
              opacity: isDone ? 0.55 : 1,
            }}
          />
        );
      })}
    </div>
  );
};

export const SubtleGridOverlay: React.FC<{ dark?: boolean }> = ({
  dark = false,
}) => {
  const line = dark
    ? 'rgba(184, 233, 134, 0.055)'
    : 'rgba(23, 76, 56, 0.045)';
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        backgroundImage: `linear-gradient(to right, ${line} 1px, transparent 1px), linear-gradient(to bottom, ${line} 1px, transparent 1px)`,
        backgroundSize: '90px 90px',
      }}
    />
  );
};
