import { Composition } from 'remotion';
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
