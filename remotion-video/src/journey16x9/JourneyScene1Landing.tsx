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
import {
  BookOpen,
  CloudSun,
  Compass,
  Leaf,
  Stethoscope,
} from 'lucide-react';
import { BRAND, COLORS, FONTS } from '../theme';
import { EDITORIAL_EASE, LineMask } from '../components/MotionPrimitives';

const POP_SPRING = { damping: 14, stiffness: 165, mass: 0.72 } as const;

const LANDING_CARDS = [
  {
    title: 'Lorong Kebun 3D',
    sub: 'Three.js · 4 Mode Cuaca',
    Icon: Compass,
    delay: 64,
    x: -615,
    y: -175,
    rot: -5,
    accent: COLORS.limeAccent,
    dark: true,
  },
  {
    title: 'Solusi & Edukasi 3D',
    sub: 'Interaktif untuk petani',
    Icon: BookOpen,
    delay: 86,
    x: 615,
    y: -165,
    rot: 4,
    accent: '#FFFFFF',
    dark: false,
  },
  {
    title: 'Info Penyakit & FRAC',
    sub: '6 Kelas Daun Tomat HD',
    Icon: Stethoscope,
    delay: 108,
    x: -610,
    y: 175,
    rot: 4,
    accent: '#FFFFFF',
    dark: false,
  },
  {
    title: 'Cuaca BMKG Live',
    sub: 'Sinkron GPS & ADM4',
    Icon: CloudSun,
    delay: 132,
    x: 615,
    y: 165,
    rot: -5,
    accent: COLORS.limeAccent,
    dark: true,
  },
];

export const JourneyScene1Landing: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  // Dynamic camera dive into greenhouse
  const bgScale = interpolate(frame, [0, 32, durationInFrames], [1.22, 1.06, 1.14], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  // Logo slam
  const logoSpring = spring({ frame: frame - 4, fps, config: POP_SPRING });

  // Center desktop browser preview frame pops in at frame 42
  const browserSpring = spring({ frame: frame - 40, fps, config: POP_SPRING });
  const browserTiltX = interpolate(frame, [40, 140, 288], [14, 4, -2], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });
  const browserTiltY = interpolate(frame, [40, 160, 288], [-6, 3, -3], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  // Subtle vertical drift for floating satellites
  const floatA = Math.sin(frame / 14) * 10;
  const floatB = Math.cos(frame / 16) * 9;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.obsidian,
        overflow: 'hidden',
        fontFamily: FONTS.sans,
      }}
    >
      <Audio src={staticFile('audio/journey/vo_j1_landing.mp3')} volume={1} />

      <Img
        src={staticFile('assets/greenhouse-hd.jpg')}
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
            'radial-gradient(circle at 50% 48%, rgba(14,43,32,0.56) 0%, rgba(8,24,18,0.88) 72%, rgba(5,16,12,0.96) 100%)',
        }}
      />

      {/* Top Kinetic Progress Pills */}
      <div
        style={{
          position: 'absolute',
          top: 42,
          left: 72,
          right: 72,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 20,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 13,
              backgroundColor: 'rgba(255,255,255,0.95)',
              padding: 7,
              transform: `scale(${logoSpring})`,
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
          <span
            style={{
              fontFamily: FONTS.display,
              fontSize: 22,
              fontWeight: 800,
              color: '#FFFFFF',
              letterSpacing: '-0.02em',
            }}
          >
            {BRAND.name}
          </span>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            padding: '10px 20px',
            borderRadius: 999,
            backgroundColor: 'rgba(184,233,134,0.16)',
            border: '1px solid rgba(184,233,134,0.45)',
            color: COLORS.limeAccent,
            fontSize: 16,
            fontWeight: 700,
          }}
        >
          <Leaf size={16} />
          <span>01 · Landing Page Tour</span>
        </div>
      </div>

      {/* Beat 1 (0-48f): Opening Slam Headline */}
      {frame < 56 && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            opacity: interpolate(frame, [40, 56], [1, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            transform: `scale(${interpolate(frame, [40, 56], [1, 1.14], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })})`,
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <LineMask delay={6} duration={18}>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 108,
                  fontWeight: 800,
                  color: '#FFFFFF',
                  letterSpacing: '-0.04em',
                  lineHeight: 1.02,
                }}
              >
                Yuk intip
              </div>
            </LineMask>
            <LineMask delay={14} duration={18}>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 118,
                  fontWeight: 800,
                  color: COLORS.limeAccent,
                  letterSpacing: '-0.04em',
                  lineHeight: 1.02,
                }}
              >
                PanenPulse.
              </div>
            </LineMask>
          </div>
        </AbsoluteFill>
      )}

      {/* Beat 2 (40f+): Dynamic 3D Landing Page Browser + Orbiting Feature Cards */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          opacity: interpolate(frame, [40, 52], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          }),
        }}
      >
        {/* Center Mini Browser Window Preview */}
        <div
          style={{
            width: 740,
            borderRadius: 28,
            overflow: 'hidden',
            backgroundColor: '#FFFFFF',
            border: '2px solid rgba(255,255,255,0.65)',
            boxShadow: '0 44px 110px rgba(0,0,0,0.52)',
            transform: `perspective(1500px) rotateX(${browserTiltX}deg) rotateY(${browserTiltY}deg) scale(${interpolate(browserSpring, [0, 1], [0.76, 1])})`,
          }}
        >
          {/* Browser Chrome */}
          <div
            style={{
              height: 44,
              backgroundColor: '#F6F7F4',
              borderBottom: `1px solid ${COLORS.borderSoft}`,
              padding: '0 18px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <div style={{ display: 'flex', gap: 7 }}>
              {['#D65B58', '#D99A35', '#1D9A5C'].map((c) => (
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
                padding: '4px 18px',
                borderRadius: 999,
                backgroundColor: '#FFFFFF',
                border: `1px solid ${COLORS.borderSoft}`,
                fontSize: 13,
                fontWeight: 600,
                color: COLORS.textSecondary,
              }}
            >
              {BRAND.domain}
            </div>
            <div style={{ width: 52 }} />
          </div>

          {/* Landing Page Hero Mock */}
          <div style={{ position: 'relative', height: 430 }}>
            <Img
              src={staticFile('assets/greenhouse-hd.jpg')}
              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                background:
                  'linear-gradient(180deg, rgba(10,30,22,0.18) 0%, rgba(10,30,22,0.84) 100%)',
                padding: 36,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              {/* Navbar inside landing */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  backgroundColor: 'rgba(255,255,255,0.92)',
                  borderRadius: 999,
                  padding: '8px 18px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Img
                    src={staticFile('assets/logo.png')}
                    style={{ width: 22, height: 22, objectFit: 'contain' }}
                  />
                  <span
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 14,
                      fontWeight: 800,
                      color: COLORS.textPrimary,
                    }}
                  >
                    PANENPULSE
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: 16,
                    fontSize: 12.5,
                    fontWeight: 600,
                    color: COLORS.textSecondary,
                  }}
                >
                  <span>Solusi</span>
                  <span>Info Penyakit</span>
                  <span>Edukasi</span>
                  <span>Cuaca</span>
                </div>
                <div
                  style={{
                    padding: '6px 14px',
                    borderRadius: 999,
                    backgroundColor: COLORS.forest,
                    color: '#FFFFFF',
                    fontSize: 12,
                    fontWeight: 700,
                  }}
                >
                  Mulai Diagnosis
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 46,
                    fontWeight: 800,
                    color: '#FFFFFF',
                    lineHeight: 1.06,
                  }}
                >
                  Lorong Inspeksi Daun 3D
                </div>
                <div
                  style={{
                    fontSize: 19,
                    color: COLORS.limeAccent,
                    fontWeight: 600,
                    marginTop: 8,
                  }}
                >
                  {BRAND.tagline}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 4 Popping Feature Cards Orbiting the Landing Frame */}
        {LANDING_CARDS.map((card, idx) => {
          const pop = spring({
            frame: frame - card.delay,
            fps,
            config: POP_SPRING,
          });
          const Icon = card.Icon;
          const fy = idx % 2 === 0 ? floatA : floatB;
          return (
            <div
              key={card.title}
              style={{
                position: 'absolute',
                transform: `translate3d(${card.x * pop}px, ${card.y * pop + fy}px, 0) rotate(${card.rot}deg) scale(${interpolate(pop, [0, 1], [0.4, 1])})`,
                opacity: interpolate(frame - card.delay, [0, 8], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                }),
                backgroundColor: card.dark ? '#102C20' : '#FFFFFF',
                color: card.dark ? '#FFFFFF' : COLORS.textPrimary,
                border: card.dark
                  ? '1.5px solid rgba(184,233,134,0.48)'
                  : `1.5px solid ${COLORS.borderSoft}`,
                borderRadius: 24,
                padding: '16px 20px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                boxShadow: '0 24px 56px rgba(0,0,0,0.34)',
                width: 286,
              }}
            >
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 15,
                  backgroundColor: card.dark
                    ? 'rgba(184,233,134,0.16)'
                    : COLORS.limeSoft,
                  color: card.dark ? COLORS.limeAccent : COLORS.forest,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon size={24} />
              </div>
              <div>
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 21,
                    fontWeight: 800,
                  }}
                >
                  {card.title}
                </div>
                <div
                  style={{
                    fontSize: 15,
                    opacity: 0.78,
                    marginTop: 2,
                  }}
                >
                  {card.sub}
                </div>
              </div>
            </div>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
