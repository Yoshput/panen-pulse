import type { CSSProperties, ReactNode } from 'react';
import { Lock } from 'lucide-react';
import { BRAND, COLORS, FONTS } from '../theme';

interface DesktopFrameProps {
  children: ReactNode;
  path?: string;
  width?: number;
  height?: number;
  tiltY?: number;
  tiltX?: number;
  scale?: number;
  style?: CSSProperties;
}

/**
 * Sleek minimalist desktop browser frame displaying REAL PanenPulse web screenshots
 * with the exact official URL (panen-pulse.vercel.app).
 */
export const DesktopFrame: React.FC<DesktopFrameProps> = ({
  children,
  path = '',
  width = 1140,
  height = 720,
  tiltY = 0,
  tiltX = 0,
  scale = 1,
  style,
}) => {
  return (
    <div
      style={{
        width,
        height,
        borderRadius: 24,
        backgroundColor: '#FFFFFF',
        border: '1.5px solid rgba(255,255,255,0.8)',
        boxShadow:
          '0 42px 96px rgba(8, 24, 18, 0.24), 0 12px 28px rgba(8, 24, 18, 0.12)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        transform: `perspective(1600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale(${scale})`,
        transformStyle: 'preserve-3d',
        flexShrink: 0,
        ...style,
      }}
    >
      {/* Top Minimal Browser Bar */}
      <div
        style={{
          height: 44,
          backgroundColor: '#F3F4F1',
          borderBottom: `1px solid ${COLORS.borderSoft}`,
          padding: '0 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexShrink: 0,
          fontFamily: FONTS.sans,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {['#E06C65', '#E5B24C', '#34A866'].map((c) => (
            <div
              key={c}
              style={{
                width: 11,
                height: 11,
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
            gap: 7,
            padding: '5px 18px',
            borderRadius: 999,
            backgroundColor: '#FFFFFF',
            border: `1px solid ${COLORS.borderSoft}`,
            fontSize: 13,
            fontWeight: 600,
            color: COLORS.textSecondary,
          }}
        >
          <Lock size={12} color={COLORS.freshGreen} />
          <span>
            {BRAND.domain}
            {path}
          </span>
        </div>

        <div style={{ width: 52 }} />
      </div>

      {/* Real Web Screenshot Viewport */}
      <div
        style={{
          position: 'relative',
          flex: 1,
          minHeight: 0,
          overflow: 'hidden',
          backgroundColor: COLORS.bgMain,
        }}
      >
        {children}
      </div>
    </div>
  );
};
