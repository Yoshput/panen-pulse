import { linearTiming, TransitionSeries } from '@remotion/transitions';
import { fade } from '@remotion/transitions/fade';
import { slide } from '@remotion/transitions/slide';
import { SCENE_DURATIONS } from './theme';
import { Scene1Intro } from './components/Scene1Intro';
import { Scene2Problem } from './components/Scene2Problem';
import { Scene3Demo } from './components/Scene3Demo';
import { Scene4Highlight } from './components/Scene4Highlight';
import { Scene5Outro } from './components/Scene5Outro';

export const PanenPulseIntro: React.FC = () => {
  const transitionTiming = linearTiming({
    durationInFrames: SCENE_DURATIONS.transition,
  });

  return (
    <TransitionSeries>
      <TransitionSeries.Sequence
        durationInFrames={SCENE_DURATIONS.intro}
        name="01 Intro & Logo"
      >
        <Scene1Intro />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={transitionTiming}
      />

      <TransitionSeries.Sequence
        durationInFrames={SCENE_DURATIONS.problem}
        name="02 Masalah & Solusi"
      >
        <Scene2Problem />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: 'from-right' })}
        timing={transitionTiming}
      />

      <TransitionSeries.Sequence
        durationInFrames={SCENE_DURATIONS.demo}
        name="03 Simulasi Alur UI"
      >
        <Scene3Demo />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={fade()}
        timing={transitionTiming}
      />

      <TransitionSeries.Sequence
        durationInFrames={SCENE_DURATIONS.highlight}
        name="04 Angka Terverifikasi"
      >
        <Scene4Highlight />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={slide({ direction: 'from-bottom' })}
        timing={transitionTiming}
      />

      <TransitionSeries.Sequence
        durationInFrames={SCENE_DURATIONS.outro}
        name="05 Outro & CTA"
      >
        <Scene5Outro />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
