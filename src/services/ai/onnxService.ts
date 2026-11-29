import type * as OrtModule from 'onnxruntime-web';
import {
  TOMATO_DISEASE_CLASSES,
  type ClassProbability,
  type InferenceBackend,
  type InferenceResult,
  type ModelMetadata,
} from '@/types/domain';
import {
  IMAGENET_MEAN,
  IMAGENET_STD,
  MODEL_INPUT_SIZE,
  preprocessImageToNCHW,
} from './preprocessing';

const DEFAULT_MODEL_URL = '/models/panenpulse_mobilenetv3_small.onnx';
const DEFAULT_METADATA_URL = '/models/model_metadata.json';
const ORT_WASM_CDN = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/';

export type ModelAvailabilityState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; backend: InferenceBackend; metadata: ModelMetadata }
  | { status: 'unavailable'; reason: string };

let ortPromise: Promise<typeof OrtModule> | null = null;
let cachedSession: OrtModule.InferenceSession | null = null;
let cachedBackend: InferenceBackend | null = null;
let cachedMetadata: ModelMetadata | null = null;

async function getOrt(): Promise<typeof OrtModule> {
  if (!ortPromise) {
    ortPromise = import('onnxruntime-web').then((mod) => {
      mod.env.wasm.wasmPaths = ORT_WASM_CDN;
      return mod;
    });
  }
  return ortPromise;
}

function softmax(logits: Float32Array): number[] {
  let maxLogit = -Infinity;
  for (let i = 0; i < logits.length; i++) {
    const val = logits[i] ?? -Infinity;
    if (val > maxLogit) maxLogit = val;
  }

  const exps: number[] = [];
  let sumExp = 0;
  for (let i = 0; i < logits.length; i++) {
    const e = Math.exp((logits[i] ?? 0) - maxLogit);
    exps.push(e);
    sumExp += e;
  }

  return exps.map((e) => e / (sumExp || 1));
}

async function fetchModelMetadata(): Promise<ModelMetadata> {
  const res = await fetch(DEFAULT_METADATA_URL, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(
      `Metadata model tidak ditemukan (${DEFAULT_METADATA_URL}, HTTP ${res.status}).`
    );
  }
  const contentType = res.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    throw new Error(
      `Berkas model terlatih (${DEFAULT_MODEL_URL}) dan metadata belum tersedia.`
    );
  }
  const parsed = (await res.json()) as ModelMetadata;
  if (
    !Array.isArray(parsed.classes) ||
    parsed.classes.length !== TOMATO_DISEASE_CLASSES.length
  ) {
    throw new Error(
      'Pemetaan kelas pada metadata model tidak sesuai dengan 6 kelas target PANENPULSE.'
    );
  }
  return parsed;
}

export async function loadOnnxModel(): Promise<{
  backend: InferenceBackend;
  metadata: ModelMetadata;
}> {
  if (cachedSession && cachedBackend && cachedMetadata) {
    return { backend: cachedBackend, metadata: cachedMetadata };
  }

  const metadata = await fetchModelMetadata();

  const headRes = await fetch(DEFAULT_MODEL_URL, {
    method: 'HEAD',
    cache: 'no-store',
  });
  const contentType = headRes.headers.get('content-type') ?? '';
  if (!headRes.ok || contentType.includes('text/html')) {
    throw new Error(
      `Berkas model terlatih (${DEFAULT_MODEL_URL}) belum tersedia di server.`
    );
  }

  const ort = await getOrt();

  let session: OrtModule.InferenceSession | null = null;
  let backend: InferenceBackend = 'wasm';

  if (typeof navigator !== 'undefined' && 'gpu' in navigator) {
    try {
      session = await ort.InferenceSession.create(DEFAULT_MODEL_URL, {
        executionProviders: ['webgpu'],
      });
      backend = 'webgpu';
    } catch {
      session = null;
    }
  }

  if (!session) {
    session = await ort.InferenceSession.create(DEFAULT_MODEL_URL, {
      executionProviders: ['wasm'],
    });
    backend = 'wasm';
  }

  cachedSession = session;
  cachedBackend = backend;
  cachedMetadata = metadata;

  return { backend, metadata };
}

export async function runTomatoLeafInference(
  image: HTMLImageElement
): Promise<InferenceResult> {
  const ort = await getOrt();
  const { backend, metadata } = await loadOnnxModel();
  if (!cachedSession) {
    throw new Error('Sesi ONNX Runtime Web belum siap.');
  }

  const mean = metadata.normalization?.mean ?? IMAGENET_MEAN;
  const std = metadata.normalization?.std ?? IMAGENET_STD;
  const inputTensorData = preprocessImageToNCHW(image, mean, std);

  const inputName = cachedSession.inputNames[0];
  if (!inputName) {
    throw new Error('Model ONNX tidak memiliki nama tensor input.');
  }

  const inputTensor = new ort.Tensor('float32', inputTensorData, [
    1,
    3,
    MODEL_INPUT_SIZE,
    MODEL_INPUT_SIZE,
  ]);

  const start = performance.now();
  const outputs = await cachedSession.run({ [inputName]: inputTensor });
  const durationMs = Math.round(performance.now() - start);

  const outputName = cachedSession.outputNames[0];
  if (!outputName || !outputs[outputName]) {
    throw new Error('Model ONNX tidak mengembalikan tensor output.');
  }

  const logits = outputs[outputName].data as Float32Array;
  const probs = softmax(logits);

  const probabilities: ClassProbability[] = metadata.classes
    .map((label, idx) => ({
      label,
      probability: probs[idx] ?? 0,
    }))
    .sort((a, b) => b.probability - a.probability);

  const top = probabilities[0];
  if (!top) {
    throw new Error('Hasil probabilitas model kosong.');
  }

  const threshold = metadata.confidenceThreshold ?? 0.6;

  return {
    predictedClass: top.label,
    confidence: top.probability,
    isUncertain: top.probability < threshold,
    probabilities,
    inferenceDurationMs: durationMs,
    backend,
    modelVersion: metadata.modelVersion,
    timestamp: new Date().toISOString(),
  };
}
