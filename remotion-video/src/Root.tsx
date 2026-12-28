import { Composition } from 'remotion';
import { PanenPulseIntro } from './PanenPulseIntro';
import { LAYOUT, TOTAL_DURATION_FRAMES } from './theme';

export const RemotionRoot: React.FC = () => {
  return (
    <>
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
