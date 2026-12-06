import {
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from 'react';
import { Link } from 'react-router-dom';
import {
  Upload,
  Camera,
  Cpu,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  RefreshCw,
  Save,
  ArrowUpRight,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { MetricIllustration } from '@/components/ui/MetricIllustration';
import { WeatherIllustration } from '@/components/ui/WeatherIllustration';
import { LiveCameraModal } from '@/components/diagnosis/LiveCameraModal';
import { useAuth } from '@/hooks/useAuth';
import {
  loadOnnxModel,
  runTomatoLeafInference,
  type ModelAvailabilityState,
} from '@/services/ai/onnxService';
import { NonLeafImageError } from '@/services/ai/leafGatekeeper';
import { checkImageQuality } from '@/services/ai/preprocessing';
import { saveDiagnosisRecord } from '@/services/diagnosisService';
import { listFarms } from '@/services/farmService';
import {
  assessEnvironmentalDiseaseRisk,
  fetchWeatherForLocationName,
} from '@/services/weatherService';
import type { Farm, InferenceResult, WeatherSnapshot } from '@/types/domain';
import { DISEASE_GUIDES } from '@/data/diseases';
import { formatConfidencePercent, formatIndonesianDate } from '@/lib/utils';

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ACCEPTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const HELD_OUT_SAMPLES = [
  { label: 'Healthy', title: 'Daun Sehat', src: '/samples/healthy.jpg' },
  { label: 'Early Blight', title: 'Bercak Kering', src: '/samples/early-blight.jpg' },
  { label: 'Late Blight', title: 'Hawar Daun', src: '/samples/late-blight.jpg' },
  { label: 'Bacterial Spot', title: 'Bercak Bakteri', src: '/samples/bacterial-spot.jpg' },
  { label: 'Leaf Mold', title: 'Jamur Daun', src: '/samples/leaf-mold.jpg' },
  { label: 'Target Spot', title: 'Bercak Target', src: '/samples/target-spot.jpg' },
] as const;

export function DiagnosisPage() {
  const { user, isConfigured } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [modelState, setModelState] = useState<ModelAvailabilityState>({
    status: 'loading',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageDimensions, setImageDimensions] = useState<{
    width: number;
    height: number;
  } | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [qualityWarnings, setQualityWarnings] = useState<string[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isRunningInference, setIsRunningInference] = useState(false);
  const [inferenceError, setInferenceError] = useState<string | null>(null);
  const [nonLeafRejection, setNonLeafRejection] = useState<{
    reason: string;
    foliagePct: number;
  } | null>(null);
  const [result, setResult] = useState<InferenceResult | null>(null);

  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [weatherContext, setWeatherContext] = useState<WeatherSnapshot | null>(
    null
  );

  const initModel = () => {
    setModelState({ status: 'loading' });
    loadOnnxModel()
      .then(({ backend, metadata }) => {
        setModelState({ status: 'ready', backend, metadata });
      })
      .catch((err) => {
        setModelState({
          status: 'unavailable',
          reason:
            err instanceof Error
              ? err.message
              : 'Model ONNX belum tersedia di server.',
        });
      });
  };

  useEffect(() => {
    initModel();
  }, []);

  useEffect(() => {
    if (!user || !isConfigured) return;
    listFarms()
      .then((data) => setFarms(data))
      .catch(() => {});
  }, [user, isConfigured]);

  useEffect(() => {
    let active = true;
    const activeFarm = farms.find((f) => f.id === selectedFarmId);
    fetchWeatherForLocationName(activeFarm?.location ?? '')
      .then((snap) => {
        if (active) setWeatherContext(snap);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [farms, selectedFarmId]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const handleSelectedFile = (file: File) => {
    setFileError(null);
    setInferenceError(null);
    setNonLeafRejection(null);
    setSaveMessage(null);
    setSaveError(null);
    setResult(null);
    setQualityWarnings([]);

    if (!ACCEPTED_MIME_TYPES.includes(file.type)) {
      setFileError(
        'Format file tidak didukung. Gunakan foto berformat JPEG, PNG, atau WebP.'
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFileError(
        'Ukuran file melebihi batas 10 MB. Silakan pilih gambar yang lebih kecil.'
      );
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const qc = checkImageQuality(img);
      setQualityWarnings(qc.warnings);
      if (!qc.isValid) {
        URL.revokeObjectURL(objectUrl);
        setFileError(
          `Resolusi gambar terlalu kecil (${qc.width}×${qc.height} px). Minimal 64×64 px.`
        );
        return;
      }
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(objectUrl);
      setSelectedFile(file);
      setImageDimensions({ width: qc.width, height: qc.height });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setFileError('Berkas gambar rusak atau tidak dapat dibaca.');
    };
    img.src = objectUrl;
  };

  const onFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleSelectedFile(file);
    e.target.value = '';
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleSelectedFile(file);
  };

  const handleAnalyze = async (sourceUrl?: string) => {
    const targetUrl = sourceUrl ?? previewUrl;
    if (!targetUrl || modelState.status !== 'ready') return;

    setIsRunningInference(true);
    setInferenceError(null);
    setNonLeafRejection(null);
    setSaveMessage(null);
    setSaveError(null);
    setResult(null);

    try {
      const img = new Image();
      img.src = targetUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Gagal memuat pratinjau gambar.'));
      });

      const inferenceResult = await runTomatoLeafInference(img);
      setResult(inferenceResult);
    } catch (err) {
      if (err instanceof NonLeafImageError) {
        setNonLeafRejection({
          reason: err.message,
          foliagePct: Math.round(err.metrics.totalFoliageRatio * 1000) / 10,
        });
      } else {
        setInferenceError(
          err instanceof Error
            ? err.message
            : 'Gagal menjalankan inferensi ONNX Runtime Web.'
        );
      }
    } finally {
      setIsRunningInference(false);
    }
  };

  const handleQuickSampleTest = async (sample: (typeof HELD_OUT_SAMPLES)[number]) => {
    if (modelState.status !== 'ready') return;
    setFileError(null);
    setInferenceError(null);
    setNonLeafRejection(null);
    setSaveMessage(null);
    setSaveError(null);
    setResult(null);

    try {
      const res = await fetch(sample.src);
      if (!res.ok) throw new Error('Sampel daun uji tidak ditemukan.');
      const blob = await res.blob();
      const file = new File([blob], `${sample.src.split('/').pop() ?? 'sample.jpg'}`, {
        type: 'image/jpeg',
      });
      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.src = objectUrl;
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Gagal membaca gambar sampel.'));
      });
      const qc = checkImageQuality(img);
      setQualityWarnings(qc.warnings);
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(objectUrl);
      setSelectedFile(file);
      setImageDimensions({ width: qc.width, height: qc.height });

      await handleAnalyze(objectUrl);
    } catch (err) {
      setFileError(
        err instanceof Error ? err.message : 'Gagal memuat sampel uji.'
      );
    }
  };

  const handleSaveDiagnosis = async () => {
    if (!result || !user || !isConfigured) return;
    setIsSaving(true);
    setSaveError(null);
    setSaveMessage(null);
    try {
      await saveDiagnosisRecord({
        result,
        farmId: selectedFarmId || null,
        notes,
        imageFile: selectedFile,
        imageDimensions,
      });
      setSaveMessage(
        'Hasil diagnosis dan foto daun berhasil disimpan ke Supabase.'
      );
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Gagal menyimpan hasil diagnosis.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setSelectedFile(null);
    setImageDimensions(null);
    setFileError(null);
    setQualityWarnings([]);
    setInferenceError(null);
    setNonLeafRejection(null);
    setSaveMessage(null);
    setSaveError(null);
    setNotes('');
    setResult(null);
  };

  const weatherRisk = weatherContext
    ? assessEnvironmentalDiseaseRisk(
        weatherContext.current.temperatureC,
        weatherContext.current.relativeHumidity,
        weatherContext.current.precipitationMm
      )
    : null;

  const guide = result ? DISEASE_GUIDES[result.predictedClass] : null;

  return (
    <AppShell
      title="AI Diagnosis Daun Tomat"
      subtitle="Skrining visual daun tomat langsung di browser menggunakan MobileNetV3Small (ONNX)."
    >
      {modelState.status === 'unavailable' && (
        <Alert tone="warning" title="AI Model Not Available" className="mb-5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p>
              Model ONNX terlatih belum terpasang ({modelState.reason}). Tidak
              ada prediksi buatan yang ditampilkan.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full bg-white shrink-0"
              onClick={initModel}
              leftIcon={<RefreshCw className="h-3.5 w-3.5" />}
            >
              Periksa Ulang
            </Button>
          </div>
        </Alert>
      )}

      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader
            title="1. Foto Daun Tomat"
            description="Pastikan pencahayaan cukup dan fokus pada satu helai daun."
          />

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={onFileChange}
          />
          <input
            ref={cameraInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={onFileChange}
          />

          {!previewUrl ? (
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={onDrop}
              className={`flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-14 text-center transition-colors ${
                isDragging
                  ? 'border-[#174C38] bg-[#174C38]/5'
                  : 'border-[#D7DDD2] bg-[#F6F7F4]'
              }`}
            >
              <MetricIllustration kind="leaf-scan" size="lg" />
              <p className="mt-4 text-sm font-semibold text-[#18231D]">
                Tarik & lepas foto daun di sini
              </p>
              <p className="mt-1 text-xs text-[#718078]">
                JPEG, PNG, atau WebP · Maksimal 10 MB
              </p>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <Button
                  size="sm"
                  className="rounded-full px-5"
                  onClick={() => fileInputRef.current?.click()}
                  leftIcon={<Upload className="h-4 w-4" />}
                >
                  Pilih Foto
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-full bg-white px-5"
                  onClick={() => setCameraOpen(true)}
                  leftIcon={<Camera className="h-4 w-4" />}
                >
                  Kamera
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative overflow-hidden rounded-2xl border border-[#E6E8E3] bg-[#F6F7F4]">
                <img
                  src={previewUrl}
                  alt="Pratinjau daun tomat"
                  className="max-h-80 w-full object-contain"
                />
                {isRunningInference && (
                  <motion.div
                    aria-hidden="true"
                    initial={{ top: '0%' }}
                    animate={{ top: ['6%', '88%', '6%'] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="pointer-events-none absolute left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-[#B8E986] to-transparent shadow-[0_0_16px_3px_rgba(184,233,134,0.85)]"
                  />
                )}
              </div>

              <div className="flex items-center justify-between text-xs text-[#718078]">
                <span className="truncate font-medium text-[#18231D]">
                  {selectedFile?.name}
                  {imageDimensions
                    ? ` (${imageDimensions.width}×${imageDimensions.height})`
                    : ''}
                </span>
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-1 text-[#D65B58] hover:underline cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Ganti Foto
                </button>
              </div>

              {qualityWarnings.map((w, idx) => (
                <Alert key={idx} tone="warning">
                  {w}
                </Alert>
              ))}

              <Button
                size="lg"
                className="w-full rounded-full"
                onClick={() => handleAnalyze()}
                isLoading={isRunningInference}
                disabled={modelState.status !== 'ready'}
                leftIcon={<Cpu className="h-4 w-4" />}
              >
                {modelState.status === 'ready'
                  ? 'Analisis Daun Sekarang'
                  : 'Menunggu Model AI Tersedia'}
              </Button>
            </div>
          )}

          {modelState.status === 'ready' && (
            <div className="mt-5 border-t border-[#E6E8E3] pt-4">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#18231D]">
                  Uji Cepat Sampel Daun (Held-Out Test Split)
                </span>
                <span className="text-[11px] text-[#718078]">
                  Klik untuk inferensi ONNX real-time
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {HELD_OUT_SAMPLES.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    disabled={isRunningInference}
                    onClick={() => handleQuickSampleTest(sample)}
                    className="group flex flex-col items-center rounded-xl border border-[#E6E8E3] bg-[#F6F7F4] p-1.5 text-center transition-all hover:border-[#1D9A5C] hover:bg-white disabled:opacity-50 cursor-pointer"
                  >
                    <img
                      src={sample.src}
                      alt={sample.title}
                      className="h-11 w-full rounded-lg object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                    <span className="mt-1 truncate w-full text-[10px] font-medium text-[#18231D]">
                      {sample.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {fileError && (
            <Alert tone="danger" className="mt-4">
              {fileError}
            </Alert>
          )}
          {inferenceError && (
            <Alert tone="danger" className="mt-4">
              {inferenceError}
            </Alert>
          )}
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader
            title="2. Hasil Skrining AI"
            description="Kelas prediksi, skor keyakinan, dan opsi penyimpanan ke riwayat."
          />

          {nonLeafRejection ? (
            <motion.div
              key="non-leaf-rejection"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="space-y-4"
            >
              <div className="rounded-2xl border border-[#F3C5C4] bg-[#FEF2F2] p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-[#B91C1C] shadow-xs">
                      <AlertTriangle className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-[#B91C1C]">
                        Validasi Daun Gagal
                      </p>
                      <h4 className="mt-0.5 text-base font-semibold text-[#7F1D1D]">
                        Objek Tidak Terdeteksi Sebagai Daun Tomat
                      </h4>
                    </div>
                  </div>
                  <Badge tone="danger">Bukan Daun</Badge>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-[#7F1D1D]">
                  {nonLeafRejection.reason}
                </p>
                <p className="mt-2 inline-flex rounded-full bg-white/85 px-2.5 py-0.5 text-[11px] font-medium text-[#991B1B] tabular-nums">
                  Proporsi jaringan daun terdeteksi:{' '}
                  {nonLeafRejection.foliagePct}%
                </p>
              </div>

              <div className="rounded-2xl border border-[#E6E8E3] bg-[#F6F7F4] p-4 space-y-2">
                <p className="text-xs font-semibold text-[#18231D]">
                  Tips Agar Daun Terdeteksi Akurat
                </p>
                <ul className="list-disc pl-5 space-y-1 text-xs text-[#5E6D64]">
                  <li>
                    Arahkan kamera dekat pada <strong>satu helai daun tomat</strong> (mengisi minimal setengah bingkai).
                  </li>
                  <li>
                    Hindari memotret ruangan, wajah/orang, layar monitor, atau pemandangan luas.
                  </li>
                  <li>
                    Gunakan pencahayaan alami yang cukup agar warna hijau daun dan bercak gejala terlihat jelas.
                  </li>
                </ul>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                className="w-full rounded-full bg-white"
                onClick={() => {
                  handleReset();
                  fileInputRef.current?.click();
                }}
                leftIcon={<Upload className="h-4 w-4" />}
              >
                Ganti dengan Foto Daun
              </Button>
            </motion.div>
          ) : !result ? (
            <div className="flex flex-col items-center justify-center rounded-2xl bg-[#F6F7F4] px-6 py-16 text-center">
              <MetricIllustration kind="analytics" size="lg" />
              <p className="mt-3 text-sm font-medium text-[#18231D]">
                Belum Ada Hasil Analisis
              </p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-[#718078]">
                {modelState.status === 'unavailable'
                  ? 'Inferensi dinonaktifkan hingga berkas model ONNX tersedia.'
                  : 'Unggah foto daun tomat lalu tekan tombol analisis.'}
              </p>
            </div>
          ) : (
            <motion.div
              key={result.timestamp}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="space-y-5"
            >
              <div className="rounded-2xl bg-[#F6F7F4] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#718078]">
                      Prediksi Teratas
                    </p>
                    <h4 className="mt-1 text-xl font-semibold text-[#18231D]">
                      {guide?.indonesianName ?? result.predictedClass}
                    </h4>
                    <p className="text-xs text-[#718078]">
                      Kelas: <strong>{result.predictedClass}</strong>
                    </p>
                  </div>
                  <Badge
                    tone={
                      result.isUncertain
                        ? 'warning'
                        : result.predictedClass === 'Healthy'
                          ? 'healthy'
                          : 'danger'
                    }
                  >
                    {formatConfidencePercent(result.confidence)}
                  </Badge>
                </div>

                {result.isUncertain && (
                  <Alert tone="warning" className="mt-3">
                    <div className="flex items-start gap-1.5">
                      <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>
                        Keyakinan model rendah. Gambar mungkin kurang jelas atau
                        di luar kategori yang dikenali.
                      </span>
                    </div>
                  </Alert>
                )}

                <div className="mt-3 flex flex-wrap gap-3 text-[11px] text-[#718078]">
                  <span>Versi: {result.modelVersion}</span>
                  <span>·</span>
                  <span>Runtime: {result.backend.toUpperCase()}</span>
                  <span>·</span>
                  <span>Durasi: {result.inferenceDurationMs} ms</span>
                  <span>·</span>
                  <span>{formatIndonesianDate(result.timestamp)}</span>
                </div>
              </div>

              <div>
                <p className="mb-2.5 text-xs font-semibold text-[#18231D]">
                  Distribusi Probabilitas 6 Kelas
                </p>
                <div className="space-y-2">
                  {result.probabilities.map((item) => (
                    <div key={item.label} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-[#18231D]">
                          {item.label}
                        </span>
                        <span className="text-[#718078] tabular-nums">
                          {formatConfidencePercent(item.probability)}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[#EFF1EC]">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{
                            width: `${Math.round(item.probability * 100)}%`,
                          }}
                          transition={{ duration: 0.55, ease: 'easeOut' }}
                          className="h-full rounded-full bg-[#1D9A5C]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {guide && (
                <div className="rounded-2xl border border-[#E6E8E3] p-4 space-y-2">
                  <p className="text-xs font-semibold text-[#18231D] flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#1D9A5C]" />
                    Langkah Penanganan Awal
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-xs text-[#718078]">
                    {guide.management.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Save to Supabase Block */}
              <div className="rounded-2xl border border-[#E6E8E3] bg-[#F6F7F4]/60 p-4 space-y-3">
                <p className="text-xs font-semibold text-[#18231D]">
                  Simpan ke Riwayat Kebun
                </p>
                {!isConfigured || !user ? (
                  <p className="text-xs text-[#718078]">
                    <Link to="/login" className="font-semibold text-[#174C38] underline">
                      Masuk ke akun Supabase
                    </Link>{' '}
                    untuk menyimpan hasil diagnosis ini beserta foto daun.
                  </p>
                ) : (
                  <>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <select
                        aria-label="Pilih Kebun"
                        value={selectedFarmId}
                        onChange={(e) => setSelectedFarmId(e.target.value)}
                        className="h-10 rounded-xl border border-[#E3E7DF] bg-white px-3 text-xs text-[#18231D] focus:border-[#174C38] focus:outline-none"
                      >
                        <option value="">Tanpa Kebun Spesifik</option>
                        {farms.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        placeholder="Catatan singkat (opsional)"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className="h-10 rounded-xl border border-[#E3E7DF] bg-white px-3 text-xs text-[#18231D] placeholder:text-[#9AA49D] focus:border-[#174C38] focus:outline-none"
                      />
                    </div>
                    <Button
                      size="sm"
                      className="rounded-full px-5"
                      onClick={handleSaveDiagnosis}
                      isLoading={isSaving}
                      leftIcon={<Save className="h-3.5 w-3.5" />}
                    >
                      Simpan Diagnosis
                    </Button>
                    {saveMessage && <Alert tone="healthy">{saveMessage}</Alert>}
                    {saveError && <Alert tone="danger">{saveError}</Alert>}
                  </>
                )}
              </div>

              {weatherContext && weatherRisk && (
                <div className="rounded-2xl border border-[#E6E8E3] bg-[#F6F7F4]/70 p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#18231D]">
                      <WeatherIllustration
                        conditionLabel={weatherContext.current.conditionLabel}
                        size="sm"
                      />
                      Konteks Cuaca ({weatherContext.locationName})
                    </span>
                    <Badge
                      tone={
                        weatherRisk.level === 'tinggi'
                          ? 'danger'
                          : weatherRisk.level === 'sedang'
                            ? 'warning'
                            : 'healthy'
                      }
                    >
                      Risiko {weatherRisk.level.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#718078]">
                    Suhu {weatherContext.current.temperatureC}°C · Kelembapan{' '}
                    {weatherContext.current.relativeHumidity}% ·{' '}
                    {weatherRisk.summary}
                  </p>
                  <Link
                    to="/weather"
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#174C38] hover:underline"
                  >
                    Buka Pemantauan Cuaca Lengkap
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                </div>
              )}

              <Alert tone="info">
                Prediksi AI merupakan hasil skrining awal dan bukan diagnosis
                pasti. Konsultasikan dengan penyuluh pertanian atau ahli tanaman
                untuk memastikan kondisi tanaman.
              </Alert>
            </motion.div>
          )}
        </Card>
      </div>

      <LiveCameraModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCaptureFile={handleSelectedFile}
        onFallbackFilePick={() => cameraInputRef.current?.click()}
      />
    </AppShell>
  );
}
