import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import {
  CloudRain,
  Compass,
  MapPin,
  Moon,
  Sun,
  Sunrise,
  Sunset,
} from 'lucide-react';
import { COLORS, FONTS } from '../theme';
import {
  EDITORIAL_EASE,
  EditorialProgressRail,
  FadeSlide,
  LineMask,
  SpringPop,
  SubtleGridOverlay,
} from '../components/MotionPrimitives';
import { IPhoneMockup } from '../components/IPhoneMockup';
import { TapRipple } from '../components/TapRipple';

const MOODS = [
  {
    id: 'Pagi',
    label: '07:15 WIB',
    temp: '21°C',
    cond: 'Cerah Sejuk',
    bg: 'linear-gradient(155deg, #2B7A67 0%, #63B389 56%, #F2D99B 100%)',
    Icon: Sunrise,
  },
  {
    id: 'Siang',
    label: '12:30 WIB',
    temp: '27°C',
    cond: 'Cerah Berawan',
    bg: 'linear-gradient(155deg, #176A87 0%, #3E9BB5 58%, #A3D9D6 100%)',
    Icon: Sun,
  },
  {
    id: 'Sore',
    label: '17:20 WIB',
    temp: '24°C',
    cond: 'Sore Sunset',
    bg: 'linear-gradient(155deg, #2E264F 0%, #A94F4E 55%, #F2A562 100%)',
    Icon: Sunset,
  },
  {
    id: 'Malam',
    label: '20:45 WIB',
    temp: '20°C',
    cond: 'Malam Tenang',
    bg: 'linear-gradient(155deg, #07111C 0%, #102A3A 58%, #1C4742 100%)',
    Icon: Moon,
  },
  {
    id: 'Hujan',
    label: '16:10 WIB',
    temp: '22°C',
    cond: 'Hujan Ringan',
    bg: 'linear-gradient(155deg, #1A2F3D 0%, #2C515C 58%, #4F7673 100%)',
    Icon: CloudRain,
  },
];

export const DemoScene2Dashboard: React.FC = () => {
  const frame = useCurrentFrame();

  const moodIndex =
    frame < 85 ? 0 : frame < 145 ? 1 : frame < 205 ? 2 : frame < 265 ? 3 : 4;
  const activeMood = MOODS[moodIndex]!;
  const MoodIcon = activeMood.Icon;

  const moodFade = interpolate(
    frame % 60,
    [0, 12],
    [0.75, 1],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const phoneTilt = interpolate(frame, [0, 360], [10, 4], {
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
      <Audio src={staticFile('audio/vo_2_dashboard.mp3')} volume={1} />
      <SubtleGridOverlay />

      <AbsoluteFill
        style={{
          padding: '60px 88px',
          display: 'grid',
          gridTemplateColumns: '0.88fr 1.12fr',
          gap: 64,
          alignItems: 'center',
        }}
      >
        {/* Left iPhone Mockup */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <SpringPop delay={10} fromScale={0.88}>
            <IPhoneMockup width={394} height={808} tiltDeg={phoneTilt}>
              <div
                style={{
                  flex: 1,
                  backgroundColor: COLORS.bgMain,
                  padding: '12px 16px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                  position: 'relative',
                }}
              >
                {/* Top App Header */}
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
                        color: COLORS.textPrimary,
                      }}
                    >
                      Dashboard Petani
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '4px 10px',
                      borderRadius: 999,
                      backgroundColor: '#FFFFFF',
                      border: `1px solid ${COLORS.borderSoft}`,
                      fontSize: 11,
                      fontWeight: 600,
                      color: COLORS.forest,
                    }}
                  >
                    <MapPin size={11} />
                    GPS Aktif
                  </div>
                </div>

                {/* Live Sky Mood Board */}
                <div
                  style={{
                    borderRadius: 24,
                    padding: 18,
                    height: 224,
                    background: activeMood.bg,
                    color: '#FFFFFF',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxShadow: '0 16px 32px rgba(23,76,56,0.18)',
                    position: 'relative',
                    overflow: 'hidden',
                    opacity: moodFade,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '5px 11px',
                        borderRadius: 999,
                        backgroundColor: 'rgba(255,255,255,0.18)',
                        fontSize: 11.5,
                        fontWeight: 600,
                      }}
                    >
                      <MapPin size={11} />
                      <span>Koordinat Anda (WIB)</span>
                    </div>
                    <MoodIcon size={24} color="#FFFFFF" />
                  </div>

                  <div>
                    <div
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 38,
                        fontWeight: 800,
                        lineHeight: 1,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {activeMood.temp}
                    </div>
                    <div
                      style={{
                        fontSize: 14,
                        fontWeight: 600,
                        marginTop: 6,
                      }}
                    >
                      {activeMood.cond} · {activeMood.id}
                    </div>
                    <div
                      style={{
                        fontSize: 11.5,
                        opacity: 0.85,
                        marginTop: 2,
                      }}
                    >
                      Waktu lokal: {activeMood.label}
                    </div>
                  </div>
                </div>

                {/* Mode Switcher Row */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(5, 1fr)',
                    gap: 6,
                    position: 'relative',
                  }}
                >
                  {MOODS.map((m, idx) => {
                    const active = idx === moodIndex;
                    return (
                      <div
                        key={m.id}
                        style={{
                          padding: '8px 4px',
                          borderRadius: 12,
                          textAlign: 'center',
                          fontSize: 11,
                          fontWeight: 700,
                          backgroundColor: active ? COLORS.forest : '#FFFFFF',
                          color: active ? '#FFFFFF' : COLORS.textSecondary,
                          border: `1px solid ${active ? COLORS.forest : COLORS.borderSoft}`,
                        }}
                      >
                        {m.id}
                      </div>
                    );
                  })}
                  <TapRipple x="30%" y="50%" triggerFrame={85} />
                  <TapRipple x="50%" y="50%" triggerFrame={145} />
                  <TapRipple x="70%" y="50%" triggerFrame={205} />
                  <TapRipple x="90%" y="50%" triggerFrame={265} />
                </div>

                {/* Sync Notice Card */}
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 20,
                    padding: 15,
                    border: `1px solid ${COLORS.borderSoft}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 13,
                      fontWeight: 700,
                      color: COLORS.textPrimary,
                    }}
                  >
                    <Compass size={16} color={COLORS.freshGreen} />
                    <span>Sinkron Lokasi Otomatis</span>
                  </div>
                  <div
                    style={{
                      fontSize: 11.5,
                      color: COLORS.textSecondary,
                      lineHeight: 1.45,
                    }}
                  >
                    Ubah kota di halaman Cuaca atau aktifkan GPS, Dashboard
                    langsung ikut berubah permanen ke lokasi akun kamu.
                  </div>
                </div>

                {/* Bottom Quick Stats */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 10,
                  }}
                >
                  {[
                    { l: 'Sumber Cuaca', v: 'BMKG ADM4' },
                    { l: 'Zona Waktu', v: 'WIB / WITA / WIT' },
                  ].map((x) => (
                    <div
                      key={x.l}
                      style={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: 16,
                        padding: '12px 12px',
                        border: `1px solid ${COLORS.borderSoft}`,
                      }}
                    >
                      <div
                        style={{ fontSize: 10.5, color: COLORS.textSecondary }}
                      >
                        {x.l}
                      </div>
                      <div
                        style={{
                          fontSize: 13,
                          fontWeight: 700,
                          color: COLORS.forest,
                          marginTop: 4,
                        }}
                      >
                        {x.v}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </IPhoneMockup>
          </SpringPop>
        </div>

        {/* Right Editorial Storyboard Column */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            height: '100%',
            padding: '16px 0',
          }}
        >
          <FadeSlide delay={4} direction="down" distance={14}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <EditorialProgressRail step={2} total={6} />
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 600,
                  color: COLORS.textSecondary,
                }}
              >
                Dashboard & Lokasi Real-Time
              </span>
            </div>
          </FadeSlide>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            <div>
              <LineMask delay={10} duration={24}>
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 64,
                    fontWeight: 800,
                    color: COLORS.textPrimary,
                    lineHeight: 1.06,
                    letterSpacing: '-0.03em',
                  }}
                >
                  Lokasi akurat.
                </div>
              </LineMask>
              <LineMask delay={20} duration={24}>
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 64,
                    fontWeight: 800,
                    color: COLORS.forest,
                    lineHeight: 1.06,
                    letterSpacing: '-0.03em',
                  }}
                >
                  Langit ikut hidup.
                </div>
              </LineMask>
            </div>

            <FadeSlide delay={34} distance={18}>
              <p
                style={{
                  margin: 0,
                  fontSize: 24,
                  lineHeight: 1.5,
                  color: COLORS.textSecondary,
                }}
              >
                Dashboard Petani langsung membaca titik koordinat GPS atau kota
                pilihanmu. Tidak lagi nyangkut di satu kota default.
              </p>
            </FadeSlide>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {[
                {
                  num: '01',
                  title: 'Sinkron dua arah Cuaca ke Dashboard',
                  desc: 'Pilihan GPS, kota BMKG, atau pencarian disimpan langsung ke profil akun.',
                  delay: 52,
                },
                {
                  num: '02',
                  title: 'Atmosfer waktu & hujan otomatis',
                  desc: 'Pagi, siang, sore, malam, hingga hujan menyesuaikan jam lokal WIB, WITA, dan WIT.',
                  delay: 72,
                },
                {
                  num: '03',
                  title: 'Ringan di Android, iPhone, dan desktop',
                  desc: 'Navigasi bersih satu layar penuh dengan dukungan tema gelap Forest Obsidian.',
                  delay: 92,
                },
              ].map((item) => (
                <FadeSlide
                  key={item.num}
                  delay={item.delay}
                  direction="left"
                  distance={24}
                >
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: 22,
                      padding: '20px 26px',
                      border: `1px solid ${COLORS.borderSoft}`,
                      boxShadow: '0 10px 28px rgba(23,76,56,0.05)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 18,
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontFamily: FONTS.display,
                          fontSize: 22,
                          fontWeight: 700,
                          color: COLORS.textPrimary,
                        }}
                      >
                        {item.title}
                      </div>
                      <div
                        style={{
                          fontSize: 17,
                          color: COLORS.textSecondary,
                          marginTop: 4,
                        }}
                      >
                        {item.desc}
                      </div>
                    </div>
                    <span
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 22,
                        fontWeight: 700,
                        color: COLORS.textMuted,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {item.num}
                    </span>
                  </div>
                </FadeSlide>
              ))}
            </div>
          </div>

          <FadeSlide delay={112} distance={10}>
            <span style={{ fontSize: 17, color: COLORS.textMuted }}>
              Tampilan UI disederhanakan untuk simulasi video demo.
            </span>
          </FadeSlide>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
