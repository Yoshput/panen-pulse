import { Composition } from 'remotion';
import {
  LIVE_PRO_TOTAL_FRAMES,
  PanenPulseLivePro16x9,
} from './PanenPulseLivePro16x9';
import {
  PanenPulseReal16x9,
  REAL_16X9_TOTAL_FRAMES,
} from './PanenPulseReal16x9';
import {
  JOURNEY_16X9_TOTAL_FRAMES,
  PanenPulseJourney16x9,
} from './PanenPulseJourney16x9';
import {
  DEMO_16X9_TOTAL_FRAMES,
  PanenPulseDemo16x9,
} from './PanenPulseDemo16x9';
import { PanenPulseIntro } from './PanenPulseIntro';
import { LAYOUT, TOTAL_DURATION_FRAMES } from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="PanenPulseLivePro16x9"
        component={PanenPulseLivePro16x9}
        durationInFrames={LIVE_PRO_TOTAL_FRAMES}
        fps={LAYOUT.fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="PanenPulseReal16x9"
        component={PanenPulseReal16x9}
        durationInFrames={REAL_16X9_TOTAL_FRAMES}
        fps={LAYOUT.fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="PanenPulseJourney16x9"
        component={PanenPulseJourney16x9}
        durationInFrames={JOURNEY_16X9_TOTAL_FRAMES}
        fps={LAYOUT.fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="PanenPulseDemo16x9"
        component={PanenPulseDemo16x9}
        durationInFrames={DEMO_16X9_TOTAL_FRAMES}
        fps={LAYOUT.fps}
        width={1920}
        height={1080}
      />
      <Composition
        id="PanenPulseIntro"
        component={PanenPulseIntro}
        durationInFrames={TOTAL_DURATION_FRAMES}
        fps={LAYOUT.fps}
        width={LAYOUT.width}
        height={LAYOUT.height}
      />
    </>
  );
};
