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
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { flip } from '@remotion/transitions/flip';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { ArrowUpRight, Globe } from 'lucide-react';
import { BRAND, COLORS, FONTS, VERIFIED_METRICS } from './theme';
import {
  EDITORIAL_EASE,
  FadeSlide,
  SubtleGridOverlay,
} from './components/MotionPrimitives';
import { DualDeviceStage, SNAP_SPRING } from './components/DualDeviceStage';
import { TapRipple } from './components/TapRipple';

export const REAL_16X9_DURATIONS = {
  intro: 196,     // VO 6.11s (184f)
  landing: 242,   // VO 7.63s (229f)
  login: 172,     // VO 5.22s (157f)
  dashboard: 206, // VO 6.37s (192f)
  diagnosis: 240, // VO 7.55s (227f)
  kebun3d: 214,   // VO 6.56s (197f)
  plants: 186,    // VO 5.72s (172f)
  weather: 228,   // VO 7.16s (215f)
  insights: 268,  // VO 8.41s (253f)
  outro: 268,     // VO 8.33s (250f) + crisp ending
  transition: 12, // snappy 0.4s cuts!
} as const;

export const REAL_16X9_TOTAL_FRAMES =
  Object.values(REAL_16X9_DURATIONS).reduce((a, b) => a + b, 0) -
  REAL_16X9_DURATIONS.transition -
  9 * REAL_16X9_DURATIONS.transition;

/* Scene 01: Opening Dual-Device Slam */
const RealScene1Intro: React.FC = () => (
  <DualDeviceStage
    stepBadge="01"
    sectionTitle="PanenPulse Web Asli"
    headline="Satu web cerdas."
    accentWord="Desktop & Mobile."
    urlPath=""
    desktopSrc="real-ui/landing_desktop.png"
    mobileSrc="real-ui/landing_mobile.png"
    dark
    accentPills={['AI On-Device', 'Kebun 3D', 'BMKG Live']}
    desktopPanScale={[1.0, 1.03]}
    mobilePanY={[0, 0]}
  />
);

/* Scene 02: Landing Page Tour (Hero -> REAL 3D Lorong -> Solusi) */
const RealScene2Landing: React.FC = () => {
  const frame = useCurrentFrame();
  const isTunnel = frame >= 56 && frame < 158;
  const isSolusi = frame >= 158;

  const activeDesktop = isSolusi
    ? 'real-ui/solusi_desktop.png'
    : isTunnel
      ? 'real-ui/landing_tunnel_desktop.png'
      : 'real-ui/landing_desktop.png';
  const activeMobile = isSolusi
    ? 'real-ui/solusi_mobile.png'
    : isTunnel
      ? 'real-ui/edukasi_mobile.png'
      : 'real-ui/infopenyakit_mobile.png';
  const path = isSolusi ? '/solusi' : isTunnel ? '/#lorong-3d' : '/';

  return (
    <DualDeviceStage
      stepBadge="02"
      sectionTitle="Landing Page Tour"
      headline="Scroll masuk"
      accentWord={
        isSolusi ? 'Solusi & Info.' : isTunnel ? 'Lorong 3D!' : 'Beranda HD.'
      }
      urlPath={path}
      desktopSrc={activeDesktop}
      mobileSrc={activeMobile}
      swapSides
      accentPills={['Lorong 3D', 'Solusi', 'Edukasi']}
      desktopPanScale={[1.0, 1.03]}
      desktopPanY={[0, 0]}
    />
  );
};

/* Scene 03: Real Login & Quick Demo Flow */
const RealScene3Login: React.FC = () => (
  <DualDeviceStage
    stepBadge="03"
    sectionTitle="Daftar & Login"
    headline="Masuk cepat."
    accentWord="Google atau Demo."
    urlPath="/login"
    desktopSrc="real-ui/login_desktop.png"
    mobileSrc="real-ui/login_mobile.png"
    accentPills={['Daftar Akun', 'Google OAuth', 'Demo 1-Klik']}
    desktopOverlay={
      <>
        <TapRipple x="77%" y="20%" triggerFrame={84} color={COLORS.forest} />
        <TapRipple x="68%" y="66%" triggerFrame={42} color={COLORS.freshGreen} />
      </>
    }
    mobileOverlay={
      <TapRipple x="50%" y="72%" triggerFrame={54} color={COLORS.freshGreen} />
    }
  />
);

/* Scene 04: Real Farmer Dashboard (Living Sky + BMKG Live) */
const RealScene4Dashboard: React.FC = () => (
  <DualDeviceStage
    stepBadge="04"
    sectionTitle="Portal Petani"
    headline="Dashboard hidup."
    accentWord="GPS Real-Time."
    urlPath="/dashboard"
    desktopSrc="real-ui/dashboard_desktop.png"
    mobileSrc="real-ui/dashboard_mobile.png"
    swapSides
    accentPills={['Langit Dinamis', 'WIB/WITA/WIT', 'BMKG']}
    desktopPanY={[0, 0]}
    mobilePanY={[0, 0]}
  />
);

/* Scene 05: Real AI Diagnosis Page */
const RealScene5Diagnosis: React.FC = () => {
  const frame = useCurrentFrame();
  const scanOn = frame >= 52 && frame <= 148;
  const scanY = interpolate(frame, [52, 148], [26, 72], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  return (
    <DualDeviceStage
      stepBadge="05"
      sectionTitle="AI Diagnosis Daun"
      headline="Jepret kamera."
      accentWord="4 Lapis Anti-Halusinasi."
      urlPath="/diagnosis"
      desktopSrc="real-ui/diagnosis_desktop.png"
      mobileSrc="real-ui/diagnosis_mobile.png"
      accentPills={['5,82 MB ONNX', 'FRAC', 'Lokal']}
      desktopOverlay={
        <>
          <TapRipple x="39%" y="56%" triggerFrame={34} color={COLORS.forest} />
          {scanOn && (
            <div
              style={{
                position: 'absolute',
                left: '21%',
                width: '34%',
                top: `${scanY}%`,
                height: 4,
                borderRadius: 999,
                backgroundColor: COLORS.limeAccent,
                boxShadow:
                  '0 0 24px 8px rgba(184,233,134,0.85), 0 0 8px rgba(29,154,92,0.9)',
              }}
            />
          )}
        </>
      }
      mobileOverlay={
        <TapRipple x="66%" y="56%" triggerFrame={40} color={COLORS.freshGreen} />
      }
    />
  );
};

/* Scene 06: REAL Three.js Digital Twin Kebun Saya 3D! */
const RealScene6Kebun3D: React.FC = () => (
  <DualDeviceStage
    stepBadge="06"
    sectionTitle="Kebun Saya 3D"
    headline="Visualisasi"
    accentWord="Kebun 3D Nyata."
    urlPath="/farms"
    desktopSrc="real-ui/farms3d_open_desktop.png"
    mobileSrc="real-ui/farms3d_mobile.png"
    dark
    swapSides
    accentPills={['Three.js 3D', 'HST Otomatis', 'Paspor QR']}
    desktopPanScale={[1.0, 1.03]}
    desktopPanY={[0, 0]}
  />
);

/* Scene 07: Real Data Tanaman & Riwayat PDF */
const RealScene7Plants: React.FC = () => {
  const frame = useCurrentFrame();
  const isHistory = frame >= 102;

  return (
    <DualDeviceStage
      stepBadge="07"
      sectionTitle="Data & Riwayat"
      headline="Sinkron otomatis."
      accentWord={isHistory ? 'Ekspor PDF A4.' : 'Data Tanaman.'}
      urlPath={isHistory ? '/history' : '/plants'}
      desktopSrc={
        isHistory ? 'real-ui/history_desktop.png' : 'real-ui/plants_desktop.png'
      }
      mobileSrc="real-ui/plants_mobile.png"
      accentPills={['13/16 Petak', '4 Varietas', 'PDF & CSV']}
      desktopPanY={[0, 0]}
    />
  );
};

/* Scene 08: Real BMKG Weather & Sync Beam */
const RealScene8Weather: React.FC = () => {
  const frame = useCurrentFrame();
  const arc = interpolate(frame, [48, 98], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  return (
    <DualDeviceStage
      stepBadge="08"
      sectionTitle="Cuaca BMKG Live"
      headline="Ubah di Cuaca."
      accentWord="Dashboard Ikut."
      urlPath="/weather"
      desktopSrc="real-ui/weather_desktop.png"
      mobileSrc="real-ui/weather_mobile.png"
      swapSides
      accentPills={['GPS Aktif', 'BMKG ADM4', 'Risiko Jamur']}
      desktopOverlay={
        <>
          <TapRipple x="94%" y="15%" triggerFrame={38} color={COLORS.forest} />
          <svg
            viewBox="0 0 1268 736"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              pointerEvents: 'none',
            }}
          >
            <path
              d="M 1160 120 C 1020 340, 760 220, 460 350"
              fill="none"
              stroke={COLORS.freshGreen}
              strokeWidth="6"
              strokeDasharray="16 12"
              strokeLinecap="round"
              pathLength={1}
              strokeDashoffset={1 - arc}
              opacity={interpolate(arc, [0, 0.2], [0, 0.9], {
                extrapolateRight: 'clamp',
              })}
            />
          </svg>
        </>
      }
      mobileOverlay={
        <TapRipple x="82%" y="10%" triggerFrame={44} color={COLORS.freshGreen} />
      }
    />
  );
};

/* Scene 09: Real Insights, Diseases & Education 3D Montage */
const RealScene9Insights: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const step = frame < 92 ? 0 : frame < 180 ? 1 : 2;
  const desktops = [
    'real-ui/insights_desktop.png',
    'real-ui/diseases_desktop.png',
    'real-ui/education_desktop.png',
  ];
  const mobiles = [
    'real-ui/insights_mobile.png',
    'real-ui/diseases_mobile.png',
    'real-ui/education_mobile.png',
  ];
  const paths = ['/insights', '/diseases', '/education'];
  const titles = ['Analitik Panen.', 'Katalog Obat.', 'Edukasi 3D.'];
  const badgePop = spring({ frame: frame - 196, fps, config: SNAP_SPRING });

  return (
    <DualDeviceStage
      stepBadge="09"
      sectionTitle="Analitik & Edukasi"
      headline="Lengkap sampai"
      accentWord={titles[step]!}
      urlPath={paths[step]!}
      desktopSrc={desktops[step]!}
      mobileSrc={mobiles[step]!}
      accentPills={['98,52% Uji', '42/42 Test', '6 Kelas']}
      desktopPanY={[0, 0]}
      desktopOverlay={
        frame >= 196 ? (
          <div
            style={{
              position: 'absolute',
              right: 36,
              bottom: 36,
              backgroundColor: COLORS.forestDeep,
              color: '#FFFFFF',
              padding: '18px 26px',
              borderRadius: 22,
              border: '1.5px solid rgba(184,233,134,0.5)',
              boxShadow: '0 20px 44px rgba(0,0,0,0.34)',
              transform: `scale(${badgePop})`,
              display: 'flex',
              alignItems: 'center',
              gap: 18,
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 38,
                  fontWeight: 800,
                  color: COLORS.limeAccent,
                  lineHeight: 1,
                }}
              >
                {String(VERIFIED_METRICS.accuracy).replace('.', ',')}%
              </div>
              <div style={{ fontSize: 14, opacity: 0.8, marginTop: 4 }}>
                Akurasi Uji · 540 citra
              </div>
            </div>
            <div
              style={{
                width: 1,
                height: 44,
                backgroundColor: 'rgba(255,255,255,0.2)',
              }}
            />
            <div>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 34,
                  fontWeight: 800,
                  lineHeight: 1,
                }}
              >
                {VERIFIED_METRICS.unitTestsPassed}/
                {VERIFIED_METRICS.unitTestsPassed}
              </div>
              <div style={{ fontSize: 14, opacity: 0.8, marginTop: 4 }}>
                Unit Test Lulus
              </div>
            </div>
          </div>
        ) : undefined
      }
    />
  );
};

/* Scene 10: Finale CTA with EXACT domain panen-pulse.vercel.app */
const RealScene10Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();

  const bgScale = interpolate(frame, [0, durationInFrames], [1.03, 1.1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });
  const cardPop = spring({ frame: frame - 8, fps, config: SNAP_SPRING });
  const logoPop = spring({ frame: frame - 18, fps, config: SNAP_SPRING });
  const sheenX = interpolate(frame, [46, 94], [-120, 220], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.obsidian,
        overflow: 'hidden',
        fontFamily: FONTS.sans,
      }}
    >
      <Img
        src={staticFile('real-ui/landing_desktop.png')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${bgScale})`,
          filter: 'blur(4px)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(8,24,18,0.84) 0%, rgba(14,43,32,0.74) 50%, rgba(8,24,18,0.94) 100%)',
        }}
      />
      <SubtleGridOverlay dark />

      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          padding: 64,
        }}
      >
        <div
          style={{
            width: 1180,
            backgroundColor: '#FFFFFF',
            borderRadius: 46,
            padding: '62px 72px',
            boxShadow: '0 44px 104px rgba(0,0,0,0.44)',
            transform: `scale(${interpolate(cardPop, [0, 1], [0.84, 1])})`,
            opacity: interpolate(frame, [6, 18], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            }),
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 24,
          }}
        >
          <div
            style={{
              width: 118,
              height: 118,
              borderRadius: 32,
              backgroundColor: COLORS.surfaceSoft,
              border: `1.5px solid ${COLORS.borderSoft}`,
              padding: 16,
              transform: `scale(${logoPop})`,
              boxShadow: '0 18px 36px rgba(23,76,56,0.12)',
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

          <div>
            <div
              style={{
                fontFamily: FONTS.display,
                fontSize: 72,
                fontWeight: 800,
                color: COLORS.textPrimary,
                letterSpacing: '-0.035em',
                lineHeight: 1.03,
              }}
            >
              {BRAND.name}
            </div>
            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: COLORS.freshGreen,
                marginTop: 8,
              }}
            >
              {BRAND.tagline}
            </div>
          </div>

          <FadeSlide delay={22} distance={14}>
            <div
              style={{
                position: 'relative',
                overflow: 'hidden',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                padding: '22px 48px',
                borderRadius: 999,
                backgroundColor: COLORS.forest,
                color: '#FFFFFF',
                fontFamily: FONTS.display,
                fontSize: 28,
                fontWeight: 700,
                boxShadow: '0 18px 42px rgba(23,76,56,0.3)',
              }}
            >
              <span>Coba Sekarang · Gratis</span>
              <ArrowUpRight size={26} strokeWidth={2.5} />
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  bottom: 0,
                  left: `${sheenX}%`,
                  width: '32%',
                  background:
                    'linear-gradient(105deg, transparent 0%, rgba(184,233,134,0.38) 50%, transparent 100%)',
                }}
              />
            </div>
          </FadeSlide>

          <FadeSlide delay={34} distance={12}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 28,
                marginTop: 4,
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 10,
                  fontSize: 28,
                  fontWeight: 800,
                  color: COLORS.forest,
                }}
              >
                <Globe size={26} />
                <span>{BRAND.domain}</span>
              </div>
              <span style={{ color: COLORS.borderStrong }}>|</span>
              <span
                style={{
                  fontSize: 20,
                  fontWeight: 500,
                  color: COLORS.textMuted,
                }}
              >
                {BRAND.repo}
              </span>
            </div>
          </FadeSlide>
        </div>
      </AbsoluteFill>

      <div
        style={{
          position: 'absolute',
          bottom: 40,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: 19,
          fontWeight: 500,
          color: 'rgba(255,255,255,0.8)',
        }}
      >
        {BRAND.team} · Telkom University Purwokerto · {BRAND.event}
      </div>
    </AbsoluteFill>
  );
};

export const PanenPulseReal16x9: React.FC = () => {
  const t = linearTiming({ durationInFrames: REAL_16X9_DURATIONS.transition });

  return (
    <AbsoluteFill>
      {/* Lively upbeat 112 BPM stereo clean BGM ducked cleanly underneath Jessica */}
      <Audio
        src={staticFile('audio/real/bgm-upbeat.wav')}
        volume={(f) =>
          interpolate(
            f,
            [0, 24, REAL_16X9_TOTAL_FRAMES - 48, REAL_16X9_TOTAL_FRAMES],
            [0, 0.16, 0.16, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          )
        }
      />

      <TransitionSeries>
        <TransitionSeries.Sequence
          durationInFrames={REAL_16X9_DURATIONS.intro}
          name="01 Intro Dual-Device"
        >
          <Audio src={staticFile('audio/real/vo_r1_intro.mp3')} volume={1} />
          <RealScene1Intro />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: 'from-right' })}
          timing={t}
        />

        <TransitionSeries.Sequence
          durationInFrames={REAL_16X9_DURATIONS.landing}
          name="02 Landing & Lorong 3D"
        >
          <Audio src={staticFile('audio/real/vo_r2_landing.mp3')} volume={1} />
          <RealScene2Landing />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={flip({ direction: 'from-left' })}
          timing={t}
        />

        <TransitionSeries.Sequence
          durationInFrames={REAL_16X9_DURATIONS.login}
          name="03 Daftar & Login"
        >
          <Audio src={staticFile('audio/real/vo_r3_login.mp3')} volume={1} />
          <RealScene3Login />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-right' })}
          timing={t}
        />

        <TransitionSeries.Sequence
          durationInFrames={REAL_16X9_DURATIONS.dashboard}
          name="04 Dashboard & GPS"
        >
          <Audio src={staticFile('audio/real/vo_r4_dashboard.mp3')} volume={1} />
          <RealScene4Dashboard />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={t} />

        <TransitionSeries.Sequence
          durationInFrames={REAL_16X9_DURATIONS.diagnosis}
          name="05 AI Diagnosis"
        >
          <Audio src={staticFile('audio/real/vo_r5_diagnosis.mp3')} volume={1} />
          <RealScene5Diagnosis />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: 'from-bottom' })}
          timing={t}
        />

        <TransitionSeries.Sequence
          durationInFrames={REAL_16X9_DURATIONS.kebun3d}
          name="06 Kebun Saya 3D"
        >
          <Audio src={staticFile('audio/real/vo_r6_kebun3d.mp3')} volume={1} />
          <RealScene6Kebun3D />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-left' })}
          timing={t}
        />

        <TransitionSeries.Sequence
          durationInFrames={REAL_16X9_DURATIONS.plants}
          name="07 Tanaman & PDF"
        >
          <Audio src={staticFile('audio/real/vo_r7_plants.mp3')} volume={1} />
          <RealScene7Plants />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={t} />

        <TransitionSeries.Sequence
          durationInFrames={REAL_16X9_DURATIONS.weather}
          name="08 Cuaca BMKG"
        >
          <Audio src={staticFile('audio/real/vo_r8_weather.mp3')} volume={1} />
          <RealScene8Weather />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: 'from-right' })}
          timing={t}
        />

        <TransitionSeries.Sequence
          durationInFrames={REAL_16X9_DURATIONS.insights}
          name="09 Analitik & Edukasi 3D"
        >
          <Audio src={staticFile('audio/real/vo_r9_insights.mp3')} volume={1} />
          <RealScene9Insights />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-bottom' })}
          timing={t}
        />

        <TransitionSeries.Sequence
          durationInFrames={REAL_16X9_DURATIONS.outro}
          name="10 Outro & CTA"
        >
          <Audio src={staticFile('audio/real/vo_r10_outro.mp3')} volume={1} />
          <RealScene10Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
