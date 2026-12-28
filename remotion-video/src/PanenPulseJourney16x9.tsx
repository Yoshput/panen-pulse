import { AbsoluteFill, Audio, interpolate, staticFile } from 'remotion';
import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { flip } from '@remotion/transitions/flip';
import { slide } from '@remotion/transitions/slide';
import { wipe } from '@remotion/transitions/wipe';
import { JourneyScene1Landing } from './journey16x9/JourneyScene1Landing';
import { JourneyScene2Login } from './journey16x9/JourneyScene2Login';
import { JourneyScene3Dashboard } from './journey16x9/JourneyScene3Dashboard';
import { JourneyScene4Scan } from './journey16x9/JourneyScene4Scan';
import { JourneyScene5Weather } from './journey16x9/JourneyScene5Weather';
import { JourneyScene6Garden } from './journey16x9/JourneyScene6Garden';
import { JourneyScene7Outro } from './journey16x9/JourneyScene7Outro';

export const JOURNEY_16X9_DURATIONS = {
  landing: 288,   // ElevenLabs Jessica 9.12s (274f) + punch
  login: 194,     // 5.90s (178f)
  dashboard: 202, // 6.19s (186f)
  scan: 240,      // 7.45s (224f)
  weather: 186,   // 5.64s (170f)
  garden: 220,    // 6.79s (204f)
  outro: 230,     // 6.71s (202f) + crisp tail
  transition: 14, // snappy 0.46s pro transitions
} as const;

export const JOURNEY_16X9_TOTAL_FRAMES =
  JOURNEY_16X9_DURATIONS.landing +
  JOURNEY_16X9_DURATIONS.login +
  JOURNEY_16X9_DURATIONS.dashboard +
  JOURNEY_16X9_DURATIONS.scan +
  JOURNEY_16X9_DURATIONS.weather +
  JOURNEY_16X9_DURATIONS.garden +
  JOURNEY_16X9_DURATIONS.outro -
  6 * JOURNEY_16X9_DURATIONS.transition;

export const PanenPulseJourney16x9: React.FC = () => {
  const t = linearTiming({ durationInFrames: JOURNEY_16X9_DURATIONS.transition });

  return (
    <AbsoluteFill>
      {/* Clean upbeat subtle BGM ducked neatly behind Jessica's ElevenLabs voice */}
      <Audio
        src={staticFile('audio/bgm-clean.wav')}
        volume={(f) =>
          interpolate(
            f,
            [0, 24, JOURNEY_16X9_TOTAL_FRAMES - 48, JOURNEY_16X9_TOTAL_FRAMES],
            [0, 0.19, 0.19, 0],
            { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
          )
        }
      />

      <TransitionSeries>
        <TransitionSeries.Sequence
          durationInFrames={JOURNEY_16X9_DURATIONS.landing}
          name="01 Landing Page"
        >
          <JourneyScene1Landing />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: 'from-right' })}
          timing={t}
        />

        <TransitionSeries.Sequence
          durationInFrames={JOURNEY_16X9_DURATIONS.login}
          name="02 Daftar & Login"
        >
          <JourneyScene2Login />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={flip({ direction: 'from-left' })}
          timing={t}
        />

        <TransitionSeries.Sequence
          durationInFrames={JOURNEY_16X9_DURATIONS.dashboard}
          name="03 Dashboard & GPS"
        >
          <JourneyScene3Dashboard />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-right' })}
          timing={t}
        />

        <TransitionSeries.Sequence
          durationInFrames={JOURNEY_16X9_DURATIONS.scan}
          name="04 Scan AI & FRAC"
        >
          <JourneyScene4Scan />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition presentation={fade()} timing={t} />

        <TransitionSeries.Sequence
          durationInFrames={JOURNEY_16X9_DURATIONS.weather}
          name="05 Cuaca Sinkron"
        >
          <JourneyScene5Weather />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={wipe({ direction: 'from-bottom' })}
          timing={t}
        />

        <TransitionSeries.Sequence
          durationInFrames={JOURNEY_16X9_DURATIONS.garden}
          name="06 Kebun 3D & PDF"
        >
          <JourneyScene6Garden />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={slide({ direction: 'from-bottom' })}
          timing={t}
        />

        <TransitionSeries.Sequence
          durationInFrames={JOURNEY_16X9_DURATIONS.outro}
          name="07 Outro & CTA"
        >
          <JourneyScene7Outro />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </AbsoluteFill>
  );
};
