export const TOMATO_DISEASE_CLASSES = [
  'Healthy',
  'Early Blight',
  'Late Blight',
  'Bacterial Spot',
  'Leaf Mold',
  'Target Spot',
] as const;

export type TomatoDiseaseClass = (typeof TOMATO_DISEASE_CLASSES)[number];

export interface ClassProbability {
  label: TomatoDiseaseClass;
  probability: number;
}

export interface ModelMetadata {
  modelName: string;
  architecture: 'MobileNetV3Small';
  modelVersion: string;
  inputSize: [number, number];
  classes: readonly TomatoDiseaseClass[];
  normalization: {
    mean: [number, number, number];
    std: [number, number, number];
  };
  confidenceThreshold: number;
  trainedOn?: string;
  evaluationSummary?: {
    testAccuracy?: number;
    macroF1?: number;
    modelSizeMb?: number;
  };
}

export type InferenceBackend = 'webgpu' | 'wasm';

export interface InferenceResult {
  predictedClass: TomatoDiseaseClass;
  confidence: number;
  isUncertain: boolean;
  probabilities: ClassProbability[];
  inferenceDurationMs: number;
  backend: InferenceBackend;
  modelVersion: string;
  timestamp: string;
}

export interface UserProfile {
  id: string;
  fullName: string;
  defaultLocation: string;
  createdAt: string;
  updatedAt: string;
}

export interface Farm {
  id: string;
  userId: string;
  name: string;
  location: string;
  notes?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DiagnosisRecord {
  id: string;
  userId: string;
  farmId?: string | null;
  farmName?: string | null;
  predictedClass: TomatoDiseaseClass;
  confidence: number;
  isUncertain: boolean;
  probabilities: ClassProbability[];
  modelVersion: string;
  inferenceDurationMs?: number | null;
  backend?: InferenceBackend | null;
  imagePath?: string | null;
  imageUrl?: string | null;
  notes?: string | null;
  createdAt: string;
}

export interface WeatherCurrent {
  temperatureC: number;
  relativeHumidity: number;
  precipitationMm: number;
  windSpeedKmh: number;
  conditionLabel: string;
  observedAt: string;
  source: 'Open-Meteo' | 'BMKG Open Data';
  dataType: 'current_observation';
}

export interface WeatherForecastPoint {
  time: string;
  temperatureC: number;
  relativeHumidity: number;
  precipitationMm: number;
  dataType: 'forecast';
}

export interface WeatherSnapshot {
  locationName: string;
  latitude: number;
  longitude: number;
  current: WeatherCurrent;
  hourlyForecast: WeatherForecastPoint[];
  fetchedAt: string;
}
