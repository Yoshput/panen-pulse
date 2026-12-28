import type { CSSProperties, ReactNode } from 'react';
import { COLORS, FONTS } from '../theme';

interface IPhoneMockupProps {
  children: ReactNode;
  timeText?: string;
  width?: number;
  height?: number;
  tiltDeg?: number;
  scale?: number;
  style?: CSSProperties;
}

/**
 * Sleek titanium iPhone 16 Pro style mockup with Dynamic Island,
 * side buttons, subtle glass sheen, and crisp drop shadow.
 */
export const IPhoneMockup: React.FC<IPhoneMockupProps> = ({
  children,
  timeText = '09:41',
  width = 396,
  height = 812,
  tiltDeg = 0,
  scale = 1,
  style,
}) => {
  return (
    <div
      style={{
        position: 'relative',
        width,
        height,
        transform: `perspective(1400px) rotateY(${tiltDeg}deg) scale(${scale})`,
        transformStyle: 'preserve-3d',
        flexShrink: 0,
        ...style,
      }}
    >
      {/* Titanium side hardware buttons */}
      <div
        style={{
          position: 'absolute',
          left: -4,
          top: 138,
          width: 4,
          height: 32,
          borderRadius: '4px 0 0 4px',
          backgroundColor: '#36413B',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: -4,
          top: 192,
          width: 4,
          height: 58,
          borderRadius: '4px 0 0 4px',
          backgroundColor: '#36413B',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: -4,
          top: 266,
          width: 4,
          height: 58,
          borderRadius: '4px 0 0 4px',
          backgroundColor: '#36413B',
        }}
      />
      <div
        style={{
          position: 'absolute',
          right: -4,
          top: 214,
          width: 4,
          height: 82,
          borderRadius: '0 4px 4px 0',
          backgroundColor: '#36413B',
        }}
      />

      {/* Outer Titanium Frame */}
      <div
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 60,
          padding: 12,
          background:
            'linear-gradient(145deg, #4B5751 0%, #1C2621 38%, #0E1612 72%, #39443F 100%)',
          boxShadow:
            '0 42px 92px rgba(8, 24, 18, 0.34), 0 12px 28px rgba(8, 24, 18, 0.2), inset 0 1px 1px rgba(255, 255, 255, 0.32)',
          boxSizing: 'border-box',
        }}
      >
        {/* Inner Black Bezel */}
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            borderRadius: 49,
            backgroundColor: '#050806',
            padding: 6,
            boxSizing: 'border-box',
          }}
        >
          {/* Screen Viewport */}
          <div
            style={{
              position: 'relative',
              width: '100%',
              height: '100%',
              borderRadius: 44,
              backgroundColor: COLORS.bgMain,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              fontFamily: FONTS.sans,
            }}
          >
            {/* Status Bar + Dynamic Island */}
            <div
              style={{
                position: 'relative',
                zIndex: 20,
                height: 46,
                padding: '10px 26px 0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: 'transparent',
                flexShrink: 0,
              }}
            >
              <span
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: COLORS.textPrimary,
                  letterSpacing: '0.01em',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {timeText}
              </span>

              {/* Dynamic Island */}
              <div
                style={{
                  position: 'absolute',
                  left: '50%',
                  top: 10,
                  transform: 'translateX(-50%)',
                  width: 106,
                  height: 30,
                  borderRadius: 999,
                  backgroundColor: '#070908',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  paddingRight: 10,
                  boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.06)',
                }}
              >
                <div
                  style={{
                    width: 10,
                    height: 10,
                    borderRadius: 999,
                    background:
                      'radial-gradient(circle at 35% 35%, #2B4E68 0%, #0D1B2A 55%, #03070A 100%)',
                  }}
                />
              </div>

              {/* Minimal Signal + Battery Icons */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2 }}>
                  {[5, 7, 9, 11].map((h) => (
                    <div
                      key={h}
                      style={{
                        width: 2.5,
                        height: h,
                        borderRadius: 1,
                        backgroundColor: COLORS.textPrimary,
                      }}
                    />
                  ))}
                </div>
                <div
                  style={{
                    width: 22,
                    height: 11,
                    borderRadius: 3,
                    border: `1.4px solid ${COLORS.textPrimary}`,
                    padding: 1.5,
                    boxSizing: 'border-box',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <div
                    style={{
                      width: '82%',
                      height: '100%',
                      borderRadius: 1,
                      backgroundColor: COLORS.textPrimary,
                    }}
                  />
                </div>
              </div>
            </div>

            {/* App Content */}
            <div
              style={{
                flex: 1,
                minHeight: 0,
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
              }}
            >
              {children}
            </div>

            {/* Home Indicator */}
            <div
              style={{
                height: 22,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                backgroundColor: 'rgba(255,255,255,0.6)',
              }}
            >
              <div
                style={{
                  width: 122,
                  height: 4.5,
                  borderRadius: 999,
                  backgroundColor: 'rgba(24,35,29,0.28)',
                }}
              />
            </div>

            {/* Subtle glass diagonal sheen */}
            <div
              style={{
                position: 'absolute',
                inset: 0,
                pointerEvents: 'none',
                background:
                  'linear-gradient(128deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 26%, transparent 46%)',
                zIndex: 30,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
