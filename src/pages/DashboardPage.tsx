import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ScanLine,
  Sprout,
  Activity,
  Droplets,
  Thermometer,
  Wind,
  ArrowUpRight,
  CheckCircle2,
  MapPin,
  ShieldAlert,
  FileCheck2,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { IconTile } from '@/components/ui/IconTile';
import { WeatherIllustration } from '@/components/ui/WeatherIllustration';
import { useAuth } from '@/hooks/useAuth';
import { useBentoReveal } from '@/hooks/useBentoReveal';
import {
  assessEnvironmentalDiseaseRisk,
  fetchWeatherForLocationName,
} from '@/services/weatherService';
import { listDiagnoses } from '@/services/diagnosisService';
import { listFarms } from '@/services/farmService';
import { getUserProfile } from '@/services/profileService';
import type { DiagnosisRecord, Farm, WeatherSnapshot } from '@/types/domain';
import { formatConfidencePercent, formatIndonesianDate } from '@/lib/utils';

export function DashboardPage() {
  const { user, isConfigured } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  useBentoReveal(containerRef);

  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  const [farms, setFarms] = useState<Farm[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<string>('all');
  const [diagnoses, setDiagnoses] = useState<DiagnosisRecord[]>([]);
  const [profileLocation, setProfileLocation] = useState<string>('');

  useEffect(() => {
    if (!user || !isConfigured) {
      setFarms([]);
      setDiagnoses([]);
      setProfileLocation('');
      return;
    }

    let active = true;
    Promise.all([listFarms(), listDiagnoses(100), getUserProfile(user.id)])
      .then(([farmList, diagList, profile]) => {
        if (!active) return;
        setFarms(farmList);
        setDiagnoses(diagList);
        setProfileLocation(profile?.defaultLocation ?? '');
      })
      .catch(() => {
        // Keep empty arrays safely when tables aren't initialized yet
      });

    return () => {
      active = false;
    };
  }, [user, isConfigured]);

  useEffect(() => {
    let active = true;
    const selectedFarm = farms.find((f) => f.id === selectedFarmId);
    const targetLocation = selectedFarm?.location || profileLocation || '';

    setWeatherLoading(true);
    fetchWeatherForLocationName(targetLocation)
      .then((snapshot) => {
        if (active) {
          setWeather(snapshot);
          setWeatherError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setWeatherError(
            err instanceof Error ? err.message : 'Gagal memuat data cuaca.'
          );
        }
      })
      .finally(() => {
        if (active) setWeatherLoading(false);
      });

    return () => {
      active = false;
    };
  }, [farms, selectedFarmId, profileLocation]);

  const filteredDiagnoses = useMemo(() => {
    if (selectedFarmId === 'all') return diagnoses;
    return diagnoses.filter((d) => d.farmId === selectedFarmId);
  }, [diagnoses, selectedFarmId]);

  const stats = useMemo(() => {
    const total = filteredDiagnoses.length;
    const healthy = filteredDiagnoses.filter(
      (d) => d.predictedClass === 'Healthy'
    ).length;
    const suspected = total - healthy;
    const healthyPct = total > 0 ? Math.round((healthy / total) * 100) : 0;
    return { total, healthy, suspected, healthyPct };
  }, [filteredDiagnoses]);

  const greetingName =
    (user?.user_metadata?.full_name as string | undefined) ||
    user?.email?.split('@')[0] ||
    'Petani';

  const risk = weather
    ? assessEnvironmentalDiseaseRisk(
        weather.current.temperatureC,
        weather.current.relativeHumidity,
        weather.current.precipitationMm
      )
    : null;

  const humidityBars = weather?.hourlyForecast.slice(0, 18) ?? [];
  const latestDiagnosis = filteredDiagnoses[0] ?? null;

  const todayFormatted = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date());

  const arcLength = 220;
  const arcOffset =
    stats.total > 0
      ? arcLength - (arcLength * stats.healthyPct) / 100
      : arcLength;

  const riskTone =
    risk?.level === 'tinggi'
      ? 'coral'
      : risk?.level === 'sedang'
        ? 'amber'
        : 'emerald';

  return (
    <AppShell
      title={`Halo, ${greetingName}!`}
      subtitle="Ringkasan kondisi kebun tomat dan pemantauan lingkungan hari ini."
      headerRight={
        <>
          {farms.length > 0 ? (
            <div className="inline-flex h-10 items-center gap-2 rounded-full border border-[#E6E8E3] bg-white px-3.5 text-xs font-medium text-[#18231D]">
              <MapPin className="h-3.5 w-3.5 text-[#1D9A5C]" />
              <select
                aria-label="Pilih Kebun"
                value={selectedFarmId}
                onChange={(e) => setSelectedFarmId(e.target.value)}
                className="bg-transparent text-xs font-medium text-[#18231D] focus:outline-none cursor-pointer"
              >
                <option value="all">Semua Kebun ({farms.length})</option>
                {farms.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <Link
              to="/farms"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-[#E6E8E3] bg-white px-4 text-xs font-medium text-[#18231D] hover:bg-[#F6F7F4] transition-colors"
            >
              <MapPin className="h-3.5 w-3.5 text-[#1D9A5C]" />
              <span>{weather?.locationName ?? 'Lembang, Jawa Barat'}</span>
            </Link>
          )}

          <Link to="/diagnosis">
            <Button
              size="sm"
              className="h-10 rounded-full px-4"
              leftIcon={<ScanLine className="h-3.5 w-3.5 text-[#B8E986]" />}
            >
              Mulai Diagnosis
            </Button>
          </Link>
        </>
      }
    >
      <div ref={containerRef}>
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-7 flex flex-col gap-4 min-w-0">
            <Card data-bento className="p-5 sm:p-6">
              {weatherLoading ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Skeleton className="h-32" />
                  <Skeleton className="h-32" />
                </div>
              ) : weather ? (
                <div className="grid gap-5 sm:grid-cols-12 sm:items-center">
                  <div className="sm:col-span-5 flex flex-col justify-between">
                    <div className="flex items-center justify-between sm:flex-col sm:items-start gap-2">
                      <span className="text-base font-semibold text-[#18231D]">
                        {weather.current.conditionLabel}
                      </span>
                      <WeatherIllustration
                        conditionLabel={weather.current.conditionLabel}
                        size="lg"
                      />
                    </div>

                    <div className="mt-2 sm:mt-3">
                      <p className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#18231D] tabular-nums">
                        {weather.current.temperatureC}°C
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#5E6D64]">
                        {todayFormatted}
                      </p>
                      <p className="mt-0.5 text-xs text-[#808F86]">
                        {weather.current.source} ·{' '}
                        {formatIndonesianDate(weather.current.observedAt)}
                      </p>
                    </div>
                  </div>

                  <div className="sm:col-span-7 space-y-2.5">
                    <div className="flex items-center justify-between rounded-full border border-[#E2E8DF] bg-[#F7F9F6] px-4 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                      <span className="inline-flex items-center gap-2.5 text-xs sm:text-[13px] font-medium text-[#5E6D64]">
                        <IconTile tone="amber" size="xs">
                          <Thermometer className="h-3.5 w-3.5" />
                        </IconTile>
                        Suhu Udara
                      </span>
                      <span className="text-sm font-semibold text-[#18231D] tabular-nums">
                        {weather.current.temperatureC} °C
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-full border border-[#E2E8DF] bg-[#F7F9F6] px-4 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                      <span className="inline-flex items-center gap-2.5 text-xs sm:text-[13px] font-medium text-[#5E6D64]">
                        <IconTile tone="teal" size="xs">
                          <Wind className="h-3.5 w-3.5" />
                        </IconTile>
                        Kecepatan Angin
                      </span>
                      <span className="text-sm font-semibold text-[#18231D] tabular-nums">
                        {weather.current.windSpeedKmh} km/j
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-full border border-[#E2E8DF] bg-[#F7F9F6] px-4 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]">
                      <span className="inline-flex items-center gap-2.5 text-xs sm:text-[13px] font-medium text-[#5E6D64]">
                        <IconTile tone="sky" size="xs">
                          <Droplets className="h-3.5 w-3.5" />
                        </IconTile>
                        Kelembapan
                      </span>
                      <span className="text-sm font-semibold text-[#18231D] tabular-nums">
                        {weather.current.relativeHumidity} %
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-[#D65B58]">
                  {weatherError ?? 'Data cuaca tidak tersedia saat ini.'}
                </p>
              )}
            </Card>

            {/* Mobile: Horizontal Snap Strip; Desktop: 4-Col Bento Grid */}
            <div className="-mx-4 px-4 flex gap-3 overflow-x-auto snap-x snap-mandatory sm:mx-0 sm:px-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-4 sm:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              <Card
                data-bento
                tone="green"
                className="min-w-[205px] snap-start sm:min-w-0 flex flex-col justify-between p-4 sm:p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <IconTile tone="glass" size="xs">
                      <Sprout className="h-3.5 w-3.5" />
                    </IconTile>
                    <span className="text-xs font-medium text-white/95">
                      Kondisi Sehat
                    </span>
                  </div>
                  <Link
                    to="/diagnosis"
                    aria-label="Mulai AI Diagnosis"
                    className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
                  >
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <div className="mt-4">
                  <p className="font-display text-3xl font-semibold tabular-nums">
                    {stats.total > 0 ? `${stats.healthyPct}%` : '—'}
                  </p>
                  <p className="mt-1 text-xs leading-snug text-white/85">
                    {stats.total > 0
                      ? `${stats.healthy} dari ${stats.total} pemindaian sehat.`
                      : 'Belum ada pemindaian tersimpan.'}
                  </p>
                </div>
              </Card>

              <Card
                data-bento
                className="min-w-[185px] snap-start sm:min-w-0 flex flex-col justify-between p-4 sm:p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <IconTile tone="indigo" size="xs">
                      <FileCheck2 className="h-3.5 w-3.5" />
                    </IconTile>
                    <span className="text-xs font-medium text-[#5E6D64]">
                      Total Diagnosis
                    </span>
                  </div>
                  <Link
                    to="/history"
                    aria-label="Lihat Riwayat"
                    className="text-[#718078] hover:text-[#18231D]"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="mt-4">
                  <p className="font-display text-3xl font-semibold text-[#18231D] tabular-nums">
                    {stats.total}
                  </p>
                  <p className="mt-1 text-xs text-[#66766D]">
                    {user && isConfigured
                      ? 'Rekaman akun Anda'
                      : 'Masuk untuk menyimpan'}
                  </p>
                </div>
              </Card>

              <Card
                data-bento
                className="min-w-[185px] snap-start sm:min-w-0 flex flex-col justify-between p-4 sm:p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <IconTile tone="amber" size="xs">
                      <Activity className="h-3.5 w-3.5" />
                    </IconTile>
                    <span className="text-xs font-medium text-[#5E6D64]">
                      Dugaan Gejala
                    </span>
                  </div>
                </div>
                <div className="mt-4">
                  <p className="font-display text-3xl font-semibold text-[#18231D] tabular-nums">
                    {stats.suspected}
                  </p>
                  <p className="mt-1 text-xs text-[#66766D]">
                    Kasus perlu perhatian
                  </p>
                </div>
              </Card>

              <Card
                data-bento
                className="min-w-[185px] snap-start sm:min-w-0 flex flex-col justify-between p-4 sm:p-5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <IconTile tone={riskTone} size="xs">
                      <ShieldAlert className="h-3.5 w-3.5" />
                    </IconTile>
                    <span className="text-xs font-medium text-[#5E6D64]">
                      Risiko Cuaca
                    </span>
                  </div>
                  <Link
                    to="/weather"
                    aria-label="Detail Cuaca"
                    className="text-[#718078] hover:text-[#18231D]"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
                <div className="mt-4">
                  <p className="font-display text-xl font-semibold uppercase text-[#18231D]">
                    {risk ? risk.level : '—'}
                  </p>
                  <p className="mt-1 text-xs text-[#66766D]">
                    {weather
                      ? `RH ${weather.current.relativeHumidity}% · ${weather.current.precipitationMm} mm`
                      : 'Memuat data cuaca'}
                  </p>
                </div>
              </Card>
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <Card data-bento padded={false} className="overflow-hidden p-2">
              <div className="relative h-56 sm:h-64 overflow-hidden rounded-[18px]">
                <img
                  src="/images/tomato-greenhouse.webp"
                  alt="Area tanaman tomat"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0C1D13]/55 via-transparent to-transparent" />
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 rounded-2xl border border-white/30 bg-[#10261A]/65 px-4 py-3.5 text-white backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_16px_36px_rgba(0,0,0,0.3)]">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">
                      Pemindai Daun MobileNetV3Small
                    </p>
                    <p className="mt-0.5 text-xs text-white/85 truncate">
                      6 Kelas · Inferensi Client-Side ONNX
                    </p>
                  </div>
                  <Link
                    to="/diagnosis"
                    className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/40 bg-white px-3.5 py-2 text-xs font-semibold text-[#18231D] shadow-sm hover:bg-[#B8E986] transition-colors"
                  >
                    <span>Pindai</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </Card>

            <Card data-bento className="flex-1 p-5">
              <div className="flex items-center justify-between mb-3.5">
                <h3 className="text-base font-semibold text-[#18231D]">
                  Langkah Monitoring Kebun
                </h3>
                <Link
                  to="/diseases"
                  className="text-xs font-semibold text-[#174C38] hover:underline"
                >
                  Panduan
                </Link>
              </div>
              <div className="space-y-2.5">
                <Link
                  to="/diagnosis"
                  className="flex items-center justify-between rounded-2xl border border-[#E5EAE2] bg-[#F7F9F6] px-4 py-3 hover:border-[#C5D1C1] hover:bg-white transition-all"
                >
                  <div className="min-w-0 pr-3">
                    <p className="text-xs sm:text-[13px] font-semibold text-[#18231D]">
                      1. Pindai Foto Daun Tomat
                    </p>
                    <p className="mt-0.5 text-xs text-[#66766D] truncate">
                      Unggah foto daun dengan cahaya merata
                    </p>
                  </div>
                  <IconTile tone="emerald" size="sm">
                    <ScanLine className="h-4 w-4" />
                  </IconTile>
                </Link>

                <Link
                  to="/weather"
                  className="flex items-center justify-between rounded-2xl border border-[#E5EAE2] bg-[#F7F9F6] px-4 py-3 hover:border-[#C5D1C1] hover:bg-white transition-all"
                >
                  <div className="min-w-0 pr-3">
                    <p className="text-xs sm:text-[13px] font-semibold text-[#18231D]">
                      2. Cek Kelembapan & Curah Hujan
                    </p>
                    <p className="mt-0.5 text-xs text-[#66766D] truncate">
                      Waspadai spora saat kelembapan &gt; 80%
                    </p>
                  </div>
                  <IconTile tone="sky" size="sm">
                    <CheckCircle2 className="h-4 w-4" />
                  </IconTile>
                </Link>

                <Link
                  to={user ? '/farms' : '/login'}
                  className="flex items-center justify-between rounded-2xl border border-[#E5EAE2] bg-[#F7F9F6] px-4 py-3 hover:border-[#C5D1C1] hover:bg-white transition-all"
                >
                  <div className="min-w-0 pr-3">
                    <p className="text-xs sm:text-[13px] font-semibold text-[#18231D]">
                      3. Kelola Lahan & Riwayat
                    </p>
                    <p className="mt-0.5 text-xs text-[#66766D] truncate">
                      {farms.length > 0
                        ? `${farms.length} kebun terdaftar di akun Anda`
                        : user
                          ? 'Tambahkan kebun pertama Anda'
                          : 'Masuk untuk mengaktifkan riwayat pribadi'}
                    </p>
                  </div>
                  <IconTile tone="teal" size="sm">
                    <Sprout className="h-4 w-4" />
                  </IconTile>
                </Link>
              </div>
            </Card>
          </div>
        </div>

        {/* Bottom Bento Row */}
        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          <Card data-bento className="lg:col-span-5 p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="text-base font-semibold text-[#18231D]">
                  Prakiraan Kelembapan 18 Jam
                </h3>
                <p className="mt-0.5 text-xs text-[#66766D]">
                  Data prakiraan Open-Meteo (bukan sensor fisik)
                </p>
              </div>
              <span className="text-xs font-semibold text-[#2563EB]">
                {weather ? `${weather.current.relativeHumidity}% Saat Ini` : '—'}
              </span>
            </div>

            <div className="mt-6">
              {weatherLoading ? (
                <Skeleton className="h-14 w-full" />
              ) : humidityBars.length > 0 ? (
                <div
                  className="grid grid-cols-18 gap-1.5 items-end h-14"
                  aria-label="Grafik kelembapan per jam"
                >
                  {humidityBars.map((pt, idx) => {
                    const pct = Math.max(20, Math.min(100, pt.relativeHumidity));
                    const barColor =
                      pt.relativeHumidity >= 85
                        ? 'bg-[#D65B58]'
                        : pt.relativeHumidity >= 75
                          ? 'bg-[#D99A35]'
                          : 'bg-[#1D9A5C]';
                    return (
                      <div
                        key={idx}
                        data-bar
                        title={`${new Date(pt.time).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}: ${pt.relativeHumidity}%`}
                        className={`w-full rounded-full ${barColor} opacity-85`}
                        style={{ height: `${pct}%` }}
                      />
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-[#66766D]">
                  Data prakiraan belum tersedia.
                </p>
              )}
              <div className="mt-3 flex items-center justify-between text-xs text-[#808F86]">
                <span>Sekarang</span>
                <span>Hijau &lt;75% · Kuning 75–84% · Merah ≥85%</span>
                <span>+18 Jam</span>
              </div>
            </div>
          </Card>

          <Card
            data-bento
            className="lg:col-span-3 flex flex-col justify-between p-5 text-center"
          >
            <div className="text-left">
              <h3 className="text-base font-semibold text-[#18231D]">
                Rasio Daun Sehat
              </h3>
              <p className="mt-0.5 text-xs text-[#66766D]">
                Dihitung dari rekaman tersimpan
              </p>
            </div>

            <div className="my-3 flex flex-col items-center justify-center">
              <svg viewBox="0 0 180 100" className="w-44 h-24">
                <path
                  d="M 20 88 A 70 70 0 0 1 160 88"
                  fill="none"
                  stroke="#EAECE7"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                {stats.total > 0 && (
                  <path
                    d="M 20 88 A 70 70 0 0 1 160 88"
                    fill="none"
                    stroke="#1D9A5C"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={arcLength}
                    strokeDashoffset={arcOffset}
                    className="transition-all duration-700 ease-out"
                  />
                )}
              </svg>
              <p className="-mt-11 font-display text-2xl font-semibold text-[#18231D] tabular-nums">
                {stats.total > 0 ? `${stats.healthyPct}%` : '0%'}
              </p>
              <p className="mt-1 text-xs text-[#66766D]">
                {stats.healthy} dari {stats.total} diagnosis
              </p>
            </div>

            <div className="flex justify-between border-t border-[#E6E8E3] pt-3 text-xs text-[#66766D]">
              <span>Sehat: {stats.healthy}</span>
              <span>Terduga: {stats.suspected}</span>
            </div>
          </Card>

          <Card
            data-bento
            className="lg:col-span-4 flex flex-col justify-between p-5"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-[#18231D]">
                  Diagnosis Terbaru
                </h3>
                <p className="mt-0.5 text-xs text-[#66766D]">Riwayat akun pribadi</p>
              </div>
              <Link
                to="/history"
                aria-label="Riwayat Diagnosis"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8DF] bg-[#F7F9F6] text-[#5E6D64] hover:bg-[#174C38] hover:text-white transition-colors"
              >
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>

            {latestDiagnosis ? (
              <div className="my-4 rounded-2xl border border-[#E5EAE2] bg-[#F7F9F6] p-4 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#18231D]">
                    {latestDiagnosis.predictedClass}
                  </span>
                  <span className="text-xs font-semibold text-[#174C38] tabular-nums">
                    {formatConfidencePercent(latestDiagnosis.confidence)}
                  </span>
                </div>
                <p className="text-xs text-[#66766D]">
                  {latestDiagnosis.farmName ?? 'Tanpa kebun'} ·{' '}
                  {formatIndonesianDate(latestDiagnosis.createdAt)}
                </p>
              </div>
            ) : (
              <div className="my-4 rounded-2xl border border-[#E5EAE2] bg-[#F7F9F6] p-4 text-center">
                <p className="text-xs sm:text-[13px] font-semibold text-[#18231D]">
                  Belum Ada Riwayat Tersimpan
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#66766D]">
                  Jalankan pemindaian daun pertama Anda untuk mencatat kondisi
                  tanaman secara berkala.
                </p>
              </div>
            )}

            <Link to="/diagnosis" className="w-full">
              <Button
                variant="outline"
                size="sm"
                className="w-full rounded-full"
              >
                Buka Pemindai Daun
              </Button>
            </Link>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
