import { AbsoluteFill, Audio, interpolate, staticFile } from 'remotion';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { DemoScene1Intro } from './demo16x9/DemoScene1Intro';
import { DemoScene2Dashboard } from './demo16x9/DemoScene2Dashboard';
import { DemoScene3ScanAI } from './demo16x9/DemoScene3ScanAI';
import { DemoScene4WeatherRisk } from './demo16x9/DemoScene4WeatherRisk';
import { DemoScene5Garden3D } from './demo16x9/DemoScene5Garden3D';
import { DemoScene6Outro } from './demo16x9/DemoScene6Outro';

export const DEMO_16X9_DURATIONS = {
  intro: 305,     // VO 9.50s (286f) + breath
  dashboard: 380, // VO 12.05s (362f) + breath
  scan: 335,      // VO 10.54s (317f) + breath
  weather: 336,   // VO 10.58s (318f) + breath
  garden3d: 355,  // VO 11.16s (335f) + breath
  outro: 300,     // VO 9.02s (271f) + tail
  transition: 18, // 0.6s smooth crossfade/slide
} as const;

export const DEMO_16X9_TOTAL_FRAMES =
  DEMO_16X9_DURATIONS.intro +
  DEMO_16X9_DURATIONS.dashboard +
  DEMO_16X9_DURATIONS.scan +
  DEMO_16X9_DURATIONS.weather +
  DEMO_16X9_DURATIONS.garden3d +
  DEMO_16X9_DURATIONS.outro -
  5 * DEMO_16X9_DURATIONS.transition;

export const PanenPulseDemo16x9: React.FC = () => {
  const transitionTiming = linearTiming({
    durationInFrames: DEMO_16X9_DURATIONS.transition,
  });

  return (
    <AbsoluteFill>
      {/* Clean subtle ambient backsound gently ducked behind narration */}
      <Audio
        src={staticFile('audio/bgm-clean.wav')}
        volume={(f) =>
          interpolate(
            f,
            [0, 36, DEMO_16X9_TOTAL_FRAMES - 60, DEMO_16X9_TOTAL_FRAMES],
            [0, 0.18, 0.18, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          )
        }
      />

      <TransitionSeries>
        <TransitionSeries.Sequence
          durationInFrames={DEMO_16X9_DURATIONS.intro}
          name="01 Intro & Hook"
        >
          <DemoScene1Intro />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={transitionTiming}
        />

        <TransitionSeries.Sequence
          durationInFrames={DEMO_16X9_DURATIONS.dashboard}
          name="02 Dashboard & Lokasi Live"
        >
          <DemoScene2Dashboard />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-right' })}
          timing={transitionTiming}
        />

        <TransitionSeries.Sequence
          durationInFrames={DEMO_16X9_DURATIONS.scan}
          name="03 Scan Daun AI & iPhone"
        >
          <DemoScene3ScanAI />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={transitionTiming}
        />

        <TransitionSeries.Sequence
          durationInFrames={DEMO_16X9_DURATIONS.weather}
          name="04 Cuaca BMKG & Risiko"
        >
          <DemoScene4WeatherRisk />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-right' })}
          timing={transitionTiming}
        />

        <TransitionSeries.Sequence
          durationInFrames={DEMO_16X9_DURATIONS.garden3d}
          name="05 Kebun 3D & Data Uji"
        >
          <DemoScene5Garden3D />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={transitionTiming}
        />

        <TransitionSeries.Sequence
          durationInFrames={DEMO_16X9_DURATIONS.outro}
          name="06 Outro & CTA"
        >
          <DemoScene6Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
