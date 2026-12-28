import {
  AbsoluteFill,
  Audio,
  Img,
  interpolate,
  staticFile,
  useCurrentFrame,
} from 'remotion';
import { CloudRain, Droplets, MapPin, Thermometer, Wind } from 'lucide-react';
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

export const DemoScene4WeatherRisk: React.FC = () => {
  const frame = useCurrentFrame();

  const lineDraw = interpolate(frame, [40, 175], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  const gpsActive = frame >= 68;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bgMain,
        overflow: 'hidden',
        fontFamily: FONTS.sans,
      }}
    >
      <Audio src={staticFile('audio/vo_4_weather.mp3')} volume={1} />
      <SubtleGridOverlay />

      <AbsoluteFill
        style={{
          padding: '60px 88px',
          display: 'grid',
          gridTemplateColumns: '1.12fr 0.88fr',
          gap: 64,
          alignItems: 'center',
        }}
      >
        {/* Left: Editorial Headline & Microclimate Gauges */}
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
            <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
              <EditorialProgressRail step={4} total={6} />
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 600,
                  color: COLORS.textSecondary,
                }}
              >
                Cuaca BMKG & Skor Risiko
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
                  Ubah di Cuaca,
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
                  Dashboard ikut sinkron.
                </div>
              </LineMask>
            </div>

            <FadeSlide delay={34} distance={18}>
              <p
                style={{
                  margin: 0,
                  fontSize: 23,
                  lineHeight: 1.48,
                  color: COLORS.textSecondary,
                }}
              >
                Integrasi BMKG Open Data (ADM4) dan Open-Meteo memisahkan
                pengamatan aktual dari prakiraan, lalu menerjemahkannya jadi
                peringatan dini risiko jamur.
              </p>
            </FadeSlide>

            {/* 3 Microclimate Factor Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 18,
              }}
            >
              {[
                {
                  Icon: Thermometer,
                  label: 'Suhu Udara',
                  note: 'Rentan Phytophthora di 15-23°C',
                  color: COLORS.forest,
                  delay: 48,
                },
                {
                  Icon: Droplets,
                  label: 'Kelembapan',
                  note: 'Waspada spora saat RH ≥ 85%',
                  color: COLORS.info,
                  delay: 64,
                },
                {
                  Icon: Wind,
                  label: 'Curah Hujan',
                  note: 'Percikan spora ke daun bawah',
                  color: COLORS.warning,
                  delay: 80,
                },
              ].map(({ Icon, label, note, color, delay }) => (
                <SpringPop key={label} delay={delay} fromScale={0.9}>
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: 24,
                      padding: '24px 22px',
                      border: `1px solid ${COLORS.borderSoft}`,
                      boxShadow: '0 12px 28px rgba(23,76,56,0.05)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 12,
                      height: '100%',
                    }}
                  >
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 15,
                        backgroundColor: COLORS.surfacePill,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color,
                      }}
                    >
                      <Icon size={24} />
                    </div>
                    <div
                      style={{
                        fontFamily: FONTS.display,
                        fontSize: 21,
                        fontWeight: 700,
                        color: COLORS.textPrimary,
                      }}
                    >
                      {label}
                    </div>
                    <div
                      style={{
                        fontSize: 15.5,
                        color: COLORS.textSecondary,
                        lineHeight: 1.4,
                      }}
                    >
                      {note}
                    </div>
                  </div>
                </SpringPop>
              ))}
            </div>
          </div>

          <FadeSlide delay={108} distance={10}>
            <span style={{ fontSize: 17, color: COLORS.textMuted }}>
              Data contoh pada layar iPhone bersifat ilustratif; di aplikasi
              selalu menarik API BMKG/Open-Meteo live.
            </span>
          </FadeSlide>
        </div>

        {/* Right: iPhone Weather Sync Screen */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <SpringPop delay={12} fromScale={0.88}>
            <IPhoneMockup width={394} height={808} tiltDeg={-8}>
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
                {/* Header */}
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
                      Cuaca Wilayah
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      padding: '6px 12px',
                      borderRadius: 999,
                      backgroundColor: gpsActive ? COLORS.forest : '#FFFFFF',
                      color: gpsActive ? '#FFFFFF' : COLORS.forest,
                      border: `1px solid ${gpsActive ? COLORS.forest : COLORS.borderStrong}`,
                      fontSize: 11.5,
                      fontWeight: 700,
                    }}
                  >
                    <MapPin size={12} />
                    GPS
                  </div>
                  <TapRipple x="84%" y="5.5%" triggerFrame={62} />
                </div>

                {/* Synced Location Card */}
                <div
                  style={{
                    borderRadius: 22,
                    padding: 18,
                    background:
                      'linear-gradient(155deg, #174C38 0%, #0E2B20 100%)',
                    color: '#FFFFFF',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <span
                      style={{
                        fontSize: 12,
                        fontWeight: 600,
                        color: COLORS.limeAccent,
                      }}
                    >
                      {gpsActive
                        ? 'Tersinkron ke Dashboard'
                        : 'Pilih Kota / GPS'}
                    </span>
                    <CloudRain size={22} color={COLORS.limeAccent} />
                  </div>
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 22,
                      fontWeight: 800,
                    }}
                  >
                    {gpsActive ? 'Lokasi Koordinat Anda' : 'Menunggu GPS…'}
                  </div>
                  <div style={{ fontSize: 12, opacity: 0.8 }}>
                    Sumber: BMKG Open Data · ADM4
                  </div>
                </div>

                {/* Animated Hourly Curve Card */}
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: 22,
                    padding: 16,
                    border: `1px solid ${COLORS.borderSoft}`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 10,
                  }}
                >
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 700,
                      color: COLORS.textPrimary,
                    }}
                  >
                    Grafik Kelembapan (Ilustrasi)
                  </div>
                  <svg
                    viewBox="0 0 320 140"
                    style={{ width: '100%', height: 140 }}
                  >
                    {[30, 65, 100].map((y) => (
                      <line
                        key={y}
                        x1="0"
                        y1={y}
                        x2="320"
                        y2={y}
                        stroke="#E6E8E3"
                        strokeWidth="1"
                      />
                    ))}
                    <path
                      d="M 10 96 C 60 88, 95 48, 150 56 C 205 64, 240 28, 310 42"
                      fill="none"
                      stroke={COLORS.freshGreen}
                      strokeWidth="4"
                      strokeLinecap="round"
                      strokeDasharray={420}
                      strokeDashoffset={420 * (1 - lineDraw)}
                    />
                    <path
                      d="M 10 112 C 65 98, 105 78, 155 82 C 210 86, 255 62, 310 70"
                      fill="none"
                      stroke={COLORS.info}
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeDasharray={420}
                      strokeDashoffset={420 * (1 - lineDraw)}
                    />
                  </svg>
                </div>

                {/* Risk Summary Banner */}
                <div
                  style={{
                    borderRadius: 20,
                    padding: 16,
                    backgroundColor: '#FFFBEB',
                    border: '1px solid #FCD34D',
                    color: '#92400E',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                  }}
                >
                  <div style={{ fontSize: 13, fontWeight: 800 }}>
                    Peringatan Risiko Jamur
                  </div>
                  <div style={{ fontSize: 11.5, lineHeight: 1.4 }}>
                    Jika kelembapan tinggi bertahan, cek bagian bawah daun
                    sebelum spora menyebar.
                  </div>
                </div>
              </div>
            </IPhoneMockup>
          </SpringPop>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
