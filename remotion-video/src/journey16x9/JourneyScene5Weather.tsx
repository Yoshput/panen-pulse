import {
  AbsoluteFill,
  Audio,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import { CloudRain, Droplets, MapPin, RefreshCw, Thermometer } from 'lucide-react';
import { COLORS, FONTS } from '../theme';
import {
  EDITORIAL_EASE,
  LineMask,
  SubtleGridOverlay,
} from '../components/MotionPrimitives';
import { IPhoneMockup } from '../components/IPhoneMockup';
import { TapRipple } from '../components/TapRipple';

const POP = { damping: 14, stiffness: 160, mass: 0.72 } as const;

export const JourneyScene5Weather: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const synced = frame >= 66;
  const arcDraw = interpolate(frame, [52, 92], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });
  const curveDraw = interpolate(frame, [28, 130], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });
  const syncPop = spring({ frame: frame - 84, fps, config: POP });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bgMain,
        overflow: 'hidden',
        fontFamily: FONTS.sans,
      }}
    >
      <Audio src={staticFile('audio/journey/vo_j5_weather.mp3')} volume={1} />
      <SubtleGridOverlay />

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
          Sinkron Cuaca BMKG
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
          05 · Real-Time & Risiko Jamur
        </div>
      </div>

      {/* Animated curved sync beam cleanly connecting phone edge to Dashboard card */}
      <svg
        viewBox="0 0 1920 1080"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 4,
        }}
      >
        <path
          d="M 612 690 C 710 740, 795 725, 868 680"
          fill="none"
          stroke={COLORS.freshGreen}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="16 12"
          opacity={interpolate(arcDraw, [0, 0.2], [0, 0.9], {
            extrapolateRight: 'clamp',
          })}
          pathLength={1}
          strokeDashoffset={1 - arcDraw}
        />
        <circle
          cx="868"
          cy="680"
          r="9"
          fill={COLORS.freshGreen}
          opacity={interpolate(arcDraw, [0.85, 1], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })}
        />
      </svg>

      <AbsoluteFill
        style={{
          padding: '96px 88px 60px',
          display: 'grid',
          gridTemplateColumns: '0.86fr 1.14fr',
          gap: 96,
          alignItems: 'center',
        }}
      >
        {/* Left: iPhone Weather Page */}
        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <IPhoneMockup width={394} height={808} tiltDeg={8}>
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
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <span
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 15,
                    fontWeight: 800,
                  }}
                >
                  Cuaca BMKG
                </span>
                <div
                  style={{
                    padding: '6px 12px',
                    borderRadius: 999,
                    backgroundColor: synced ? COLORS.forest : '#FFFFFF',
                    color: synced ? '#FFFFFF' : COLORS.forest,
                    border: `1px solid ${synced ? COLORS.forest : COLORS.borderStrong}`,
                    fontSize: 11.5,
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <MapPin size={12} />
                  GPS
                </div>
                <TapRipple x="84%" y="5%" triggerFrame={48} />
              </div>

              <div
                style={{
                  borderRadius: 22,
                  padding: 18,
                  background: 'linear-gradient(155deg, #174C38 0%, #0E2B20 100%)',
                  color: '#FFFFFF',
                }}
              >
                <div style={{ fontSize: 11.5, color: COLORS.limeAccent, fontWeight: 700 }}>
                  {synced ? 'Tersimpan ke Profil Akun' : 'Pilih Kota / GPS'}
                </div>
                <div
                  style={{
                    fontFamily: FONTS.display,
                    fontSize: 22,
                    fontWeight: 800,
                    marginTop: 6,
                  }}
                >
                  {synced ? 'Koordinat Anda Live' : 'Pilih Lokasi...'}
                </div>
              </div>

              {/* Animated Trend Curve */}
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  borderRadius: 22,
                  padding: 16,
                  border: `1px solid ${COLORS.borderSoft}`,
                }}
              >
                <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>
                  Kelembapan & Suhu (Ilustrasi)
                </div>
                <svg viewBox="0 0 320 150" style={{ width: '100%', height: 150 }}>
                  {[35, 75, 115].map((y) => (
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
                    d="M 10 102 C 60 88, 100 44, 155 58 C 210 72, 245 28, 310 40"
                    fill="none"
                    stroke={COLORS.freshGreen}
                    strokeWidth="4.5"
                    strokeLinecap="round"
                    strokeDasharray={420}
                    strokeDashoffset={420 * (1 - curveDraw)}
                  />
                  <path
                    d="M 10 118 C 70 104, 115 78, 165 88 C 215 96, 255 62, 310 74"
                    fill="none"
                    stroke={COLORS.info}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={420}
                    strokeDashoffset={420 * (1 - curveDraw)}
                  />
                </svg>
              </div>

              <div
                style={{
                  borderRadius: 20,
                  padding: 14,
                  backgroundColor: '#FFFBEB',
                  border: '1px solid #FCD34D',
                  color: '#92400E',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                Peringatan Dini: Cek spora saat lembap tinggi!
              </div>
            </div>
          </IPhoneMockup>
        </div>

        {/* Right: Synced Dashboard Mini Card + Microclimate Pillars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          <div>
            <LineMask delay={4} duration={20}>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 70,
                  fontWeight: 800,
                  color: COLORS.textPrimary,
                  lineHeight: 1.05,
                  letterSpacing: '-0.03em',
                }}
              >
                Ubah sekali.
              </div>
            </LineMask>
            <LineMask delay={14} duration={20}>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 70,
                  fontWeight: 800,
                  color: COLORS.forest,
                  lineHeight: 1.05,
                  letterSpacing: '-0.03em',
                }}
              >
                Semua ikut sinkron.
              </div>
            </LineMask>
          </div>

          {/* Live Synced Target Card */}
          <div
            style={{
              backgroundColor: synced ? '#102C20' : '#FFFFFF',
              color: synced ? '#FFFFFF' : COLORS.textPrimary,
              borderRadius: 30,
              padding: '32px 34px',
              border: synced
                ? '1.5px solid rgba(184,233,134,0.45)'
                : `1.5px solid ${COLORS.borderSoft}`,
              boxShadow: '0 24px 56px rgba(16,44,32,0.16)',
              transform: `scale(${synced ? interpolate(syncPop, [0, 1], [0.94, 1.02]) : 1})`,
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <span
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 24,
                  fontWeight: 800,
                }}
              >
                Dashboard Petani
              </span>
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '8px 16px',
                  borderRadius: 999,
                  backgroundColor: synced
                    ? 'rgba(184,233,134,0.18)'
                    : COLORS.surfacePill,
                  color: synced ? COLORS.limeAccent : COLORS.textSecondary,
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                <RefreshCw
                  size={15}
                  style={{
                    transform: `rotate(${frame * (synced ? 3 : 0)}deg)`,
                  }}
                />
                <span>{synced ? 'Synced!' : 'Menunggu...'}</span>
              </div>
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: 14,
              }}
            >
              {[
                { Icon: Thermometer, label: 'Suhu', note: '15-23°C rawan' },
                { Icon: Droplets, label: 'Lembap', note: 'RH ≥ 85%' },
                { Icon: CloudRain, label: 'Hujan', note: 'Cek percikan' },
              ].map(({ Icon, label, note }) => (
                <div
                  key={label}
                  style={{
                    borderRadius: 18,
                    padding: '18px 16px',
                    backgroundColor: synced
                      ? 'rgba(255,255,255,0.08)'
                      : COLORS.surfaceSoft,
                  }}
                >
                  <Icon
                    size={22}
                    color={synced ? COLORS.limeAccent : COLORS.forest}
                  />
                  <div
                    style={{
                      fontFamily: FONTS.display,
                      fontSize: 19,
                      fontWeight: 700,
                      marginTop: 10,
                    }}
                  >
                    {label}
                  </div>
                  <div style={{ fontSize: 14, opacity: 0.78, marginTop: 2 }}>
                    {note}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
