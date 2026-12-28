import { loadFont as loadPlusJakartaSans } from '@remotion/google-fonts/PlusJakartaSans';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';

const displayFont = loadPlusJakartaSans('normal', {
  weights: ['500', '600', '700', '800'],
  subsets: ['latin'],
});

const sansFont = loadInter('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin'],
});

export const FONTS = {
  display: displayFont.fontFamily,
  sans: sansFont.fontFamily,
};

/**
 * Exact brand tokens pulled from PanenPulse src/index.css
 */
export const COLORS = {
  forest: '#174C38',
  forestDeep: '#0E2B20',
  obsidian: '#081812',
  freshGreen: '#1D9A5C',
  limeAccent: '#B8E986',
  limeSoft: '#E3F5CD',

  bgMain: '#F3F4F1',
  surface: '#FFFFFF',
  surfaceSoft: '#F6F7F4',
  surfacePill: '#EFF1EC',
  borderSoft: '#E6E8E3',
  borderStrong: '#D3D9D0',

  textPrimary: '#18231D',
  textSecondary: '#5B6961',
  textMuted: '#8B9690',

  warning: '#D99A35',
  danger: '#D65B58',
  bacterial: '#E87536',
  leafMold: '#C39A34',
  targetSpot: '#A66A35',
  info: '#5588C8',
} as const;

export const LAYOUT = {
  width: 1080,
  height: 1350,
  fps: 30,
  padX: 72,
  padY: 76,
  radiusLg: 36,
  radiusMd: 24,
  radiusSm: 16,
  radiusPill: 999,
} as const;

export const SCENE_DURATIONS = {
  intro: 165, // 5.5s
  problem: 210, // 7.0s
  demo: 270, // 9.0s
  highlight: 210, // 7.0s
  outro: 165, // 5.5s
  transition: 15, // 0.5s
} as const;

export const TOTAL_DURATION_FRAMES =
  SCENE_DURATIONS.intro +
  SCENE_DURATIONS.problem +
  SCENE_DURATIONS.demo +
  SCENE_DURATIONS.highlight +
  SCENE_DURATIONS.outro -
  4 * SCENE_DURATIONS.transition;

/**
 * Verified repository metrics from public/models/model_metadata.json
 * and local Vitest execution.
 */
export const VERIFIED_METRICS = {
  accuracy: 98.52,
  macroF1: 98.51,
  modelSizeMb: 5.82,
  datasetImages: 3600,
  testImages: 540,
  classesCount: 6,
  portalsCount: 3,
  rlsTablesCount: 10,
  unitTestsPassed: 42,
  unitTestSuites: 8,
} as const;

export const BRAND = {
  name: 'PANENPULSE',
  tagline: 'Grow Smarter. Harvest Better.',
  domain: 'panen-minpulse.vercel.app',
  domainUrl: 'https://panen-minpulse.vercel.app',
  repo: 'github.com/Xoltvez/panen-pulse',
  team: 'Tim Ijin Kompe',
  event: 'IT Competition 2026',
} as const;
