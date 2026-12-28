import {
  AbsoluteFill,
  Audio,
  Img,
  OffthreadVideo,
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
import { EDITORIAL_EASE, FadeSlide } from './components/MotionPrimitives';
import { LiveClipStage, PRO_SPRING } from './components/LiveClipStage';

export const LIVE_PRO_DURATIONS = {
  intro: 196,     // VO 6.11s (184f)
  landing: 242,   // VO 7.63s (229f)
  login: 172,     // VO 5.22s (157f)
  sky: 206,       // VO 6.37s (192f)
  diagnosis: 240, // VO 7.55s (227f)
  kebun3d: 214,   // VO 6.56s (197f)
  plants: 186,    // VO 5.72s (172f)
  weather: 228,   // VO 7.16s (215f)
  analytics: 268, // VO 8.41s (253f)
  outro: 268,     // VO 8.33s (250f)
  transition: 12,
} as const;

export const LIVE_PRO_TOTAL_FRAMES =
  Object.values(LIVE_PRO_DURATIONS).reduce((a, b) => a + b, 0) -
  LIVE_PRO_DURATIONS.transition -
  9 * LIVE_PRO_DURATIONS.transition;

/* 01: Full-Bleed Cold Open — Live Scroll Dive into the 3D Greenhouse! */
const Live01Intro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const slam = spring({ frame: frame - 8, fps, config: PRO_SPRING });
  const logoIn = spring({ frame: frame - 2, fps, config: PRO_SPRING });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.obsidian, overflow: 'hidden', fontFamily: FONTS.sans }}>
      <OffthreadVideo
        src={staticFile('clips/clip_01_landing.mp4')}
        startFrom={210}
        playbackRate={4.0}
        muted
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${interpolate(frame, [0, 196], [1.0, 1.09], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: EDITORIAL_EASE,
          })})`,
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(8,24,18,0.68) 0%, rgba(10,30,22,0.3) 42%, rgba(8,24,18,0.88) 100%)',
        }}
      />

      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
          gap: 22,
          padding: 72,
        }}
      >
        <div
          style={{
            width: 110,
            height: 110,
            borderRadius: 30,
            backgroundColor: 'rgba(255,255,255,0.95)',
            padding: 16,
            boxShadow: '0 26px 56px rgba(0,0,0,0.4)',
            transform: `scale(${logoIn})`,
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

        <div
          style={{
            textAlign: 'center',
            transform: `translate3d(0, ${(1 - slam) * 32}px, 0) scale(${interpolate(slam, [0, 1], [0.86, 1])})`,
            opacity: slam,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.display,
              fontSize: 108,
              fontWeight: 800,
              color: '#FFFFFF',
              letterSpacing: '-0.04em',
              lineHeight: 0.98,
              textShadow: '0 18px 42px rgba(0,0,0,0.45)',
            }}
          >
            {BRAND.name}
          </div>
          <div
            style={{
              fontSize: 34,
              fontWeight: 700,
              color: COLORS.limeAccent,
              marginTop: 12,
              textShadow: '0 8px 24px rgba(0,0,0,0.4)',
            }}
          >
            {BRAND.tagline}
          </div>
        </div>

        <FadeSlide delay={34} distance={16}>
          <div
            style={{
              padding: '12px 26px',
              borderRadius: 999,
              backgroundColor: 'rgba(10,30,22,0.72)',
              border: '1px solid rgba(184,233,134,0.45)',
              color: '#FFFFFF',
              fontSize: 20,
              fontWeight: 700,
            }}
          >
            Live Walkthrough · Desktop & Mobile · {BRAND.domain}
          </div>
        </FadeSlide>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* 02: LIVE 3D Lorong Inspeksi Daun Walk-Through + Mobile Live Scroll PiP */
const Live02Landing: React.FC = () => (
  <LiveClipStage
    src="clips/clip_01_landing.mp4"
    startFrom={960}
    playbackRate={5.2}
    urlPath="/#lorong-3d"
    badge="02 · LIVE LANDING & LORONG 3D"
    title="Masuk langsung ke"
    highlight="Lorong 3D WebGL."
    subtitle="Gulir dari beranda ke inspeksi 6 penyakit daun, solusi, dan edukasi interaktif."
    zoomFrom={1.0}
    zoomTo={1.08}
    origin="52% 48%"
    mobileClipSrc="clips/clip_06_mobile_live.mp4"
    mobileStartFrom={360}
    mobilePlaybackRate={1.8}
    cornerTags={['Three.js 3D', '6 Titik Daun']}
  />
);

/* 03: LIVE Login Mouse Navigation -> Click Demo Petani -> Real Dashboard! */
const Live03Login: React.FC = () => (
  <LiveClipStage
    src="clips/clip_02_login_dash.mp4"
    startFrom={0}
    playbackRate={1.15}
    urlPath="/login"
    badge="03 · DAFTAR & LOGIN LIVE"
    title="Daftar, Google, atau"
    highlight="Demo 1-Klik."
    subtitle="Kursor langsung memilih Akses Cepat Demo dan membuka Portal Petani."
    zoomFrom={1.0}
    zoomTo={1.05}
    origin="60% 34%"
    darkBg={false}
    cornerTags={['Google OAuth', 'Supabase RLS']}
  />
);

/* 04: LIVE Dashboard Sky Mood Switching (Auto -> Sore -> Hujan -> Petir!) */
const Live04Sky: React.FC = () => (
  <LiveClipStage
    src="clips/clip_sky_live.mp4"
    startFrom={180}
    playbackRate={3.2}
    urlPath="/dashboard"
    badge="04 · DASHBOARD & LANGIT HIDUP"
    title="Langit berubah"
    highlight="secara real-time."
    subtitle="Tersinkron ke titik GPS dan zona waktu WIB, WITA, atau WIT."
    zoomFrom={1.0}
    zoomTo={1.05}
    origin="50% 34%"
    mobileClipSrc="clips/clip_06_mobile_live.mp4"
    mobileStartFrom={690}
    mobilePlaybackRate={0.65}
    cornerTags={['Pagi · Sore · Hujan', 'BMKG Live']}
  />
);

/* 05: LIVE AI Diagnosis Page + Real Mobile Diagnosis PiP + 4-Layer Overlay */
const Live05Diagnosis: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const badges = [
    '1. Validasi Biner',
    '2. Leaf Gatekeeper',
    '3. ONNX 5,82 MB',
    '4. Entropy Guard',
  ];

  return (
    <LiveClipStage
      src="clips/clip_03_diagnosis.mp4"
      startFrom={75}
      playbackRate={0.95}
      urlPath="/diagnosis"
      badge="05 · AI DIAGNOSIS ON-DEVICE"
      title="Scan daun lokal."
      highlight="4 Lapis Anti-Halusinasi."
      subtitle="MobileNetV3Small langsung berjalan di browser tanpa server GPU mahal."
      zoomFrom={1.0}
      zoomTo={1.04}
      origin="50% 50%"
      darkBg={false}
      mobileClipSrc="clips/clip_06_mobile_live.mp4"
      mobileStartFrom={860}
      mobilePlaybackRate={0.65}
      cornerTags={['WebGPU / WASM', 'Kode FRAC']}
      extraOverlay={
        <div
          style={{
            position: 'absolute',
            right: 26,
            bottom: 26,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          {badges.map((b, i) => {
            const p = spring({
              frame: frame - (38 + i * 16),
              fps,
              config: PRO_SPRING,
            });
            return (
              <div
                key={b}
                style={{
                  transform: `translate3d(${(1 - p) * 40}px, 0, 0)`,
                  opacity: p,
                  padding: '9px 16px',
                  borderRadius: 12,
                  backgroundColor: COLORS.forestDeep,
                  color: COLORS.limeAccent,
                  fontSize: 15,
                  fontWeight: 700,
                  border: '1px solid rgba(184,233,134,0.45)',
                  boxShadow: '0 10px 24px rgba(0,0,0,0.28)',
                }}
              >
                {b}
              </div>
            );
          })}
        </div>
      }
    />
  );
};

/* 06: HERO SHOWCASE — LIVE Three.js Digital Twin Kebun Saya 3D Orbiting! */
const Live06Kebun3D: React.FC = () => (
  <LiveClipStage
    src="clips/clip_04_kebun3d.mp4"
    startFrom={960}
    playbackRate={1.15}
    urlPath="/farms"
    badge="06 · LIVE DIGITAL TWIN KEBUN 3D"
    title="Orbit langsung di"
    highlight="Kebun 3D nyata."
    subtitle="Pantau bedengan, varietas Servo F1, umur HST, hingga Paspor QR per petak."
    zoomFrom={1.0}
    zoomTo={1.04}
    origin="50% 50%"
    darkBg
    cornerTags={['Three.js WebGL', 'HST Otomatis', 'Paspor QR']}
  />
);

/* 07: LIVE Sidebar Click -> Data Tanaman Scrolling! */
const Live07Plants: React.FC = () => (
  <LiveClipStage
    src="clips/clip_05_weather_more.mp4"
    startFrom={290}
    playbackRate={0.55}
    urlPath="/plants"
    badge="07 · DATA TANAMAN & RIWAYAT"
    title="Sinkron dua arah."
    highlight="Ekspor PDF A4."
    subtitle="Semua perubahan di Kebun 3D langsung memperbarui tabel tanaman dan riwayat."
    zoomFrom={1.0}
    zoomTo={1.04}
    origin="50% 48%"
    darkBg={false}
    cornerTags={['13/16 Petak', 'PDF A4 & CSV']}
  />
);

/* 08: LIVE Cuaca BMKG Page & Humidity Curve */
const Live08Weather: React.FC = () => (
  <LiveClipStage
    src="clips/clip_05_weather_more.mp4"
    startFrom={110}
    playbackRate={0.75}
    urlPath="/weather"
    badge="08 · CUACA BMKG LIVE"
    title="Cek suhu & lembap."
    highlight="Deteksi risiko jamur."
    subtitle="Ganti kota BMKG atau klik GPS, profil dan Dashboard langsung ikut sinkron."
    zoomFrom={1.0}
    zoomTo={1.04}
    origin="50% 44%"
    darkBg
    cornerTags={['BMKG ADM4', 'Open-Meteo']}
  />
);

/* 09: LIVE Analitik Kebun + Verified Repository Metrics Overlay! */
const Live09Analytics: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardIn = spring({ frame: frame - 120, fps, config: PRO_SPRING });

  return (
    <LiveClipStage
      src="clips/clip_05_weather_more.mp4"
      startFrom={410}
      playbackRate={0.55}
      urlPath="/insights"
      badge="09 · ANALITIK & DATA UJI"
      title="Proyeksi panen &"
      highlight="akurasi terukur."
      subtitle="Skor kesehatan kebun, estimasi kg panen, plus katalog penyakit & edukasi 3D."
      zoomFrom={1.0}
      zoomTo={1.04}
      origin="50% 42%"
      darkBg
      cornerTags={['100% Real UI', '6 Kelas Daun']}
      extraOverlay={
        frame >= 120 ? (
          <div
            style={{
              position: 'absolute',
              right: 28,
              bottom: 28,
              backgroundColor: COLORS.forestDeep,
              borderRadius: 22,
              padding: '18px 26px',
              border: '1.5px solid rgba(184,233,134,0.52)',
              boxShadow: '0 22px 48px rgba(0,0,0,0.42)',
              transform: `scale(${cardIn})`,
              display: 'flex',
              alignItems: 'center',
              gap: 20,
              color: '#FFFFFF',
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 40,
                  fontWeight: 800,
                  color: COLORS.limeAccent,
                  lineHeight: 1,
                }}
              >
                {String(VERIFIED_METRICS.accuracy).replace('.', ',')}%
              </div>
              <div style={{ fontSize: 13.5, opacity: 0.8, marginTop: 4 }}>
                Test Accuracy
              </div>
            </div>
            <div style={{ width: 1, height: 42, backgroundColor: 'rgba(255,255,255,0.2)' }} />
            <div>
              <div
                style={{
                  fontFamily: FONTS.display,
                  fontSize: 36,
                  fontWeight: 800,
                  lineHeight: 1,
                }}
              >
                {VERIFIED_METRICS.unitTestsPassed}/
                {VERIFIED_METRICS.unitTestsPassed}
              </div>
              <div style={{ fontSize: 13.5, opacity: 0.8, marginTop: 4 }}>
                Unit Test Lulus
              </div>
            </div>
          </div>
        ) : undefined
      }
    />
  );
};

/* 10: Living 3D Video Outro & CTA (CORRECT domain: panen-pulse.vercel.app) */
const Live10Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const cardPop = spring({ frame: frame - 8, fps, config: PRO_SPRING });
  const sheenX = interpolate(frame, [46, 94], [-120, 220], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: EDITORIAL_EASE,
  });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.obsidian, overflow: 'hidden', fontFamily: FONTS.sans }}>
      <OffthreadVideo
        src={staticFile('clips/clip_04_kebun3d.mp4')}
        startFrom={960}
        playbackRate={1.0}
        muted
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: 'blur(5px)',
          transform: 'scale(1.08)',
        }}
      />
      <AbsoluteFill
        style={{
          background:
            'linear-gradient(180deg, rgba(8,24,18,0.8) 0%, rgba(14,43,32,0.72) 50%, rgba(8,24,18,0.92) 100%)',
        }}
      />

      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', padding: 64 }}>
        <div
          style={{
            width: 1140,
            backgroundColor: '#FFFFFF',
            borderRadius: 46,
            padding: '62px 72px',
            boxShadow: '0 44px 104px rgba(0,0,0,0.45)',
            transform: `scale(${interpolate(cardPop, [0, 1], [0.84, 1])})`,
            opacity: cardPop,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 24,
          }}
        >
          <div
            style={{
              width: 114,
              height: 114,
              borderRadius: 30,
              backgroundColor: COLORS.surfaceSoft,
              border: `1.5px solid ${COLORS.borderSoft}`,
              padding: 16,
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

          <FadeSlide delay={20} distance={14}>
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

          <FadeSlide delay={30} distance={12}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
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
              <span style={{ fontSize: 20, fontWeight: 500, color: COLORS.textMuted }}>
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
          color: 'rgba(255,255,255,0.82)',
        }}
      >
        {BRAND.team} · Telkom University Purwokerto · {BRAND.event}
      </div>
    </AbsoluteFill>
  );
};

export const PanenPulseLivePro16x9: React.FC = () => {
  const t = linearTiming({ durationInFrames: LIVE_PRO_DURATIONS.transition });

  return (
    <AbsoluteFill>
      {/* Lively upbeat 112 BPM stereo BGM cleanly ducked behind energetic Jessica */}
      <Audio
        src={staticFile('audio/real/bgm-upbeat.wav')}
        volume={(f) =>
          interpolate(
            f,
            [0, 20, LIVE_PRO_TOTAL_FRAMES - 48, LIVE_PRO_TOTAL_FRAMES],
            [0, 0.16, 0.16, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          )
        }
      />

      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={LIVE_PRO_DURATIONS.intro} name="01 Live Cold Open">
          <Audio src={staticFile('audio/real/vo_r1_intro.mp3')} volume={1} />
          <Live01Intro />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={wipe({ direction: 'from-right' })} timing={t} />

        <TransitionSeries.Sequence durationInFrames={LIVE_PRO_DURATIONS.landing} name="02 Live Lorong 3D">
          <Audio src={staticFile('audio/real/vo_r2_landing.mp3')} volume={1} />
          <Live02Landing />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={flip({ direction: 'from-left' })} timing={t} />

        <TransitionSeries.Sequence durationInFrames={LIVE_PRO_DURATIONS.login} name="03 Live Login">
          <Audio src={staticFile('audio/real/vo_r3_login.mp3')} volume={1} />
          <Live03Login />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={slide({ direction: 'from-right' })} timing={t} />

        <TransitionSeries.Sequence durationInFrames={LIVE_PRO_DURATIONS.sky} name="04 Live Sky Switch">
          <Audio src={staticFile('audio/real/vo_r4_dashboard.mp3')} volume={1} />
          <Live04Sky />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={t} />

        <TransitionSeries.Sequence durationInFrames={LIVE_PRO_DURATIONS.diagnosis} name="05 Live AI Diagnosis">
          <Audio src={staticFile('audio/real/vo_r5_diagnosis.mp3')} volume={1} />
          <Live05Diagnosis />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={wipe({ direction: 'from-bottom' })} timing={t} />

        <TransitionSeries.Sequence durationInFrames={LIVE_PRO_DURATIONS.kebun3d} name="06 Live Kebun 3D">
          <Audio src={staticFile('audio/real/vo_r6_kebun3d.mp3')} volume={1} />
          <Live06Kebun3D />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={slide({ direction: 'from-left' })} timing={t} />

        <TransitionSeries.Sequence durationInFrames={LIVE_PRO_DURATIONS.plants} name="07 Live Data Tanaman">
          <Audio src={staticFile('audio/real/vo_r7_plants.mp3')} volume={1} />
          <Live07Plants />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={t} />

        <TransitionSeries.Sequence durationInFrames={LIVE_PRO_DURATIONS.weather} name="08 Live Cuaca BMKG">
          <Audio src={staticFile('audio/real/vo_r8_weather.mp3')} volume={1} />
          <Live08Weather />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={wipe({ direction: 'from-right' })} timing={t} />

        <TransitionSeries.Sequence durationInFrames={LIVE_PRO_DURATIONS.analytics} name="09 Live Analitik">
          <Audio src={staticFile('audio/real/vo_r9_insights.mp3')} volume={1} />
          <Live09Analytics />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={slide({ direction: 'from-bottom' })} timing={t} />

        <TransitionSeries.Sequence durationInFrames={LIVE_PRO_DURATIONS.outro} name="10 Live Outro & CTA">
          <Audio src={staticFile('audio/real/vo_r10_outro.mp3')} volume={1} />
          <Live10Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
