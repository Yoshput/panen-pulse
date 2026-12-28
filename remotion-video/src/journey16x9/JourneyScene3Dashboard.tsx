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
  CloudRain,
  MapPin,
  Moon,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { COLORS, FONTS } from '../theme';
import {
  EDITORIAL_EASE,
  LineMask,
  SubtleGridOverlay,
} from '../components/MotionPrimitives';
import { IPhoneMockup } from '../components/IPhoneMockup';
import { TapRipple } from '../components/TapRipple';

const POP = { damping: 14, stiffness: 160, mass: 0.72 } as const;

const SKY_MODES = [
  {
    id: 'Pagi',
    temp: '21°C',
    time: '07:15 WIB',
    bg: 'linear-gradient(155deg, #2D7D6A 0%, #6CC094 56%, #F6DF9F 100%)',
    orb: '#FFF2BA',
    Icon: Sunrise,
  },
  {
    id: 'Siang',
    temp: '27°C',
    time: '12:30 WIB',
    bg: 'linear-gradient(155deg, #136B8A 0%, #3EA1BD 56%, #AEE4DF 100%)',
    orb: '#FFF7CE',
    Icon: Sun,
  },
  {
    id: 'Sore',
    temp: '24°C',
    time: '17:25 WIB',
    bg: 'linear-gradient(155deg, #2D234A 0%, #AE4D4B 54%, #F4AA63 100%)',
    orb: '#FFD38E',
    Icon: Sunset,
  },
  {
    id: 'Malam',
    temp: '20°C',
    time: '21:00 WIB',
    bg: 'linear-gradient(155deg, #06101B 0%, #0E293A 56%, #1B4B44 100%)',
    orb: '#E2E8F0',
    Icon: Moon,
  },
  {
    id: 'Hujan',
    temp: '22°C',
    time: '16:15 WIB',
    bg: 'linear-gradient(155deg, #152938 0%, #264A57 58%, #476E6C 100%)',
    orb: '#CBD5E1',
    Icon: CloudRain,
  },
];

export const JourneyScene3Dashboard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const idx =
    frame < 42 ? 0 : frame < 80 ? 1 : frame < 118 ? 2 : frame < 156 ? 3 : 4;
  const mood = SKY_MODES[idx]!;
  const MoodIcon = mood.Icon;

  const phoneIn = spring({ frame: frame - 4, fps, config: POP });
  const phoneYaw = interpolate(frame, [0, 202], [18, -6], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bgMain,
        overflow: 'hidden',
        fontFamily: FONTS.sans,
      }}
    >
      <Audio src={staticFile('audio/journey/vo_j3_dashboard.mp3')} volume={1} />
      <SubtleGridOverlay />

      {/* Top Tag */}
      <div
        style={{
          position: 'absolute',
          top: 42,
          left: 72,
          right: 72,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            fontFamily: FONTS.display,
            fontSize: 24,
            fontWeight: 800,
            color: COLORS.forest,
          }}
        >
          Portal Petani
        </div>
        <div
          style={{
            padding: '10px 20px',
            borderRadius: 999,
            backgroundColor: '#FFFFFF',
            border: `1px solid ${COLORS.borderSoft}`,
            color: COLORS.forest,
            fontSize: 16,
            fontWeight: 700,
          }}
        >
          03 · Dashboard & Langit Live
        </div>
      </div>

      <AbsoluteFill
        style={{
          padding: '96px 88px 60px',
          display: 'grid',
          gridTemplateColumns: '1fr 0.92fr',
          gap: 56,
          alignItems: 'center',
        }}
      >
        {/* Left Punchy Kinetic Headlines */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 26 }}>
          <div>
            <LineMask delay={4} duration={20}>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 78,
                  fontWeight: 800,
                  color: COLORS.textPrimary,
                  lineHeight: 1.03,
                  letterSpacing: '-0.035em',
                }}
              >
                Ikut GPS kamu.
              </div>
            </LineMask>
            <LineMask delay={14} duration={20}>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 78,
                  fontWeight: 800,
                  color: COLORS.forest,
                  lineHeight: 1.03,
                  letterSpacing: '-0.035em',
                }}
              >
                Langit ikut hidup.
              </div>
            </LineMask>
          </div>

          {/* Interactive Pop-up Mood Selector Chips */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
            {SKY_MODES.map((m, i) => {
              const Icon = m.Icon;
              const active = i === idx;
              const pop = spring({
                frame: frame - (20 + i * 6),
                fps,
                config: POP,
              });
              return (
                <div
                  key={m.id}
                  style={{
                    transform: `scale(${interpolate(pop, [0, 1], [0.6, active ? 1.08 : 1])})`,
                    opacity: pop,
                    padding: '14px 22px',
                    borderRadius: 999,
                    backgroundColor: active ? COLORS.forest : '#FFFFFF',
                    color: active ? '#FFFFFF' : COLORS.textPrimary,
                    border: `1.5px solid ${active ? COLORS.forest : COLORS.borderSoft}`,
                    boxShadow: active
                      ? '0 16px 34px rgba(23,76,56,0.28)'
                      : '0 6px 16px rgba(23,76,56,0.06)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 10,
                    fontSize: 20,
                    fontWeight: 700,
                  }}
                >
                  <Icon
                    size={22}
                    color={active ? COLORS.limeAccent : COLORS.forest}
                  />
                  <span>{m.id}</span>
                </div>
              );
            })}
          </div>

          {/* Active Location Badge Pop */}
          <div
            style={{
              alignSelf: 'flex-start',
              padding: '18px 26px',
              borderRadius: 24,
              backgroundColor: '#FFFFFF',
              border: `1.5px solid ${COLORS.borderSoft}`,
              boxShadow: '0 16px 38px rgba(23,76,56,0.08)',
              display: 'flex',
              alignItems: 'center',
              gap: 14,
            }}
          >
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                backgroundColor: COLORS.limeSoft,
                color: COLORS.forest,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <MapPin size={24} />
            </div>
            <div>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 22,
                  fontWeight: 800,
                  color: COLORS.textPrimary,
                }}
              >
                WIB · WITA · WIT Otomatis
              </div>
              <div style={{ fontSize: 16, color: COLORS.textSecondary }}>
                Real-time mengikuti lokasi koordinat perangkatmu.
              </div>
            </div>
          </div>
        </div>

        {/* Right: Titanium iPhone 16 Pro with Animated Sky & Rain */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <div
            style={{
              transform: `scale(${interpolate(phoneIn, [0, 1], [0.8, 1])})`,
            }}
          >
            <IPhoneMockup width={400} height={820} tiltDeg={phoneYaw}>
              <div
                style={{
                  flex: 1,
                  padding: '12px 16px 14px',
                  backgroundColor: COLORS.bgMain,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Img
                      src={staticFile('assets/logo.png')}
                      style={{ width: 24, height: 24, objectFit: 'contain' }}
                    />
                    <span
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 15,
                        fontWeight: 800,
                      }}
                    >
                      Dashboard
                    </span>
                  </div>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: 999,
                      backgroundColor: '#FFFFFF',
                      border: `1px solid ${COLORS.borderSoft}`,
                      color: COLORS.forest,
                    }}
                  >
                    GPS Live
                  </span>
                </div>

                {/* Living Sky Banner with Animated Orb & Falling Rain */}
                <div
                  style={{
                    position: 'relative',
                    height: 270,
                    borderRadius: 26,
                    background: mood.bg,
                    overflow: 'hidden',
                    padding: 20,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    color: '#FFFFFF',
                    boxShadow: '0 18px 36px rgba(14,43,32,0.2)',
                  }}
                >
                  {/* Animated Sun / Moon Orb */}
                  <div
                    style={{
                      position: 'absolute',
                      right: 26,
                      top: mood.id === 'Sore' ? 110 : 32,
                      width: 68,
                      height: 68,
                      borderRadius: 999,
                      backgroundColor: mood.orb,
                      boxShadow: `0 0 42px 14px ${mood.orb}66`,
                      opacity: mood.id === 'Hujan' ? 0.35 : 0.95,
                    }}
                  />

                  {/* Falling Rain Streaks in Hujan mode */}
                  {mood.id === 'Hujan' &&
                    Array.from({ length: 18 }).map((_, r) => {
                      const ry = ((frame * 14 + r * 37) % 300) - 30;
                      const rx = (r * 23) % 350;
                      return (
                        <div
                          key={r}
                          style={{
                            position: 'absolute',
                            left: rx,
                            top: ry,
                            width: 2,
                            height: 24,
                            borderRadius: 999,
                            backgroundColor: 'rgba(226,232,240,0.55)',
                            transform: 'rotate(14deg)',
                          }}
                        />
                      );
                    })}

                  <div
                    style={{
                      position: 'relative',
                      zIndex: 2,
                      display: 'inline-flex',
                      alignSelf: 'flex-start',
                      alignItems: 'center',
                      gap: 6,
                      padding: '5px 12px',
                      borderRadius: 999,
                      backgroundColor: 'rgba(255,255,255,0.2)',
                      fontSize: 11.5,
                      fontWeight: 700,
                    }}
                  >
                    <MoodIcon size={14} />
                    <span>Mode {mood.id}</span>
                  </div>

                  <div style={{ position: 'relative', zIndex: 2 }}>
                    <div
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 46,
                        fontWeight: 800,
                        lineHeight: 1,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {mood.temp}
                    </div>
                    <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 6 }}>
                      {mood.time} · Koordinat Anda
                    </div>
                  </div>
                </div>

                {/* Quick Mode Switch Bar */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(5, 1fr)',
                    gap: 6,
                    position: 'relative',
                  }}
                >
                  {SKY_MODES.map((m, i) => (
                    <div
                      key={m.id}
                      style={{
                        padding: '8px 2px',
                        borderRadius: 12,
                        textAlign: 'center',
                        fontSize: 11,
                        fontWeight: 700,
                        backgroundColor: i === idx ? COLORS.forest : '#FFFFFF',
                        color: i === idx ? '#FFFFFF' : COLORS.textSecondary,
                        border: `1px solid ${i === idx ? COLORS.forest : COLORS.borderSoft}`,
                      }}
                    >
                      {m.id}
                    </div>
                  ))}
                  <TapRipple x="30%" y="50%" triggerFrame={42} />
                  <TapRipple x="50%" y="50%" triggerFrame={80} />
                  <TapRipple x="70%" y="50%" triggerFrame={118} />
                  <TapRipple x="90%" y="50%" triggerFrame={156} />
                </div>

                {/* KPI Preview Cards */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 10,
                  }}
                >
                  {[
                    { k: 'Total Scan', v: 'Siap AI' },
                    { k: 'Cuaca', v: 'BMKG Live' },
                  ].map((c) => (
                    <div
                      key={c.k}
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: 18,
                        padding: 14,
                        border: `1px solid ${COLORS.borderSoft}`,
                      }}
                    >
                      <div style={{ fontSize: 11, color: COLORS.textSecondary }}>
                        {c.k}
                      </div>
                      <div
                        style={{
                          fontFamily: FONTS.display,
                          fontSize: 19,
                          fontWeight: 800,
                          color: COLORS.forest,
                          marginTop: 4,
                        }}
                      >
                        {c.v}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </IPhoneMockup>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
