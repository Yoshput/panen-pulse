import { useEffect, useState } from 'react';
import {
  CloudSun,
  Droplets,
  Thermometer,
  Wind,
  RefreshCw,
  MapPin,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/Skeleton';
import { IconTile } from '@/components/ui/IconTile';
import {
  assessEnvironmentalDiseaseRisk,
  DEFAULT_BMKG_ADM4,
  fetchBmkgWeather,
  fetchOpenMeteoWeather,
} from '@/services/weatherService';
import type { WeatherSnapshot } from '@/types/domain';
import { formatIndonesianDate } from '@/lib/utils';

type WeatherProviderMode = 'open-meteo' | 'bmkg';

export function WeatherPage() {
  const [provider, setProvider] = useState<WeatherProviderMode>('open-meteo');
  const [adm4Input, setAdm4Input] = useState(DEFAULT_BMKG_ADM4);
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadOpenMeteo = (lat?: number, lon?: number, name?: string) => {
    setIsLoading(true);
    setError(null);
    fetchOpenMeteoWeather(lat, lon, name)
      .then((res) => setWeather(res))
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : 'Gagal mengambil data Open-Meteo.'
        )
      )
      .finally(() => setIsLoading(false));
  };

  const loadBmkg = async (code: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchBmkgWeather(code);
      setWeather(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message} Beralih sementara ke Open-Meteo agar data tetap akurat.`
          : 'Gagal memuat BMKG Open Data.'
      );
      try {
        const fallback = await fetchOpenMeteoWeather();
        setWeather(fallback);
      } catch {
        // Leave existing error
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOpenMeteo();
  }, []);

  const handleUseGps = () => {
    setProvider('open-meteo');
    if (!navigator.geolocation) {
      setError('Perangkat tidak mendukung geolokasi browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        loadOpenMeteo(
          Number(pos.coords.latitude.toFixed(4)),
          Number(pos.coords.longitude.toFixed(4)),
          'Lokasi GPS Saat Ini'
        );
      },
      () => {
        setError('Izin lokasi ditolak. Menampilkan lokasi default.');
      }
    );
  };

  const risk = weather
    ? assessEnvironmentalDiseaseRisk(
        weather.current.temperatureC,
        weather.current.relativeHumidity,
        weather.current.precipitationMm
      )
    : null;

  const chartData =
    weather?.hourlyForecast.slice(0, 12).map((point) => ({
      jam: new Date(point.time).toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }),
      suhu: point.temperatureC,
      kelembapan: point.relativeHumidity,
    })) ?? [];

  return (
    <AppShell
      title="Pemantauan Cuaca & Lingkungan"
      subtitle="Data pengamatan saat ini dan prakiraan 12 jam dari Open-Meteo atau BMKG Open Data."
      headerRight={
        <>
          <div className="inline-flex rounded-full border border-[#E6E8E3] bg-white p-1">
            <button
              type="button"
              onClick={() => {
                setProvider('open-meteo');
                loadOpenMeteo();
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                provider === 'open-meteo'
                  ? 'bg-[#18231D] text-white'
                  : 'text-[#718078] hover:text-[#18231D]'
              }`}
            >
              Open-Meteo
            </button>
            <button
              type="button"
              onClick={() => {
                setProvider('bmkg');
                loadBmkg(adm4Input);
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                provider === 'bmkg'
                  ? 'bg-[#18231D] text-white'
                  : 'text-[#718078] hover:text-[#18231D]'
              }`}
            >
              BMKG
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            className="h-9 rounded-full bg-white px-4"
            onClick={handleUseGps}
            leftIcon={<MapPin className="h-3.5 w-3.5 text-[#1D9A5C]" />}
          >
            GPS
          </Button>

          <Button
            variant="secondary"
            size="sm"
            className="h-9 rounded-full bg-white border border-[#E6E8E3] px-4"
            onClick={() =>
              provider === 'bmkg' ? loadBmkg(adm4Input) : loadOpenMeteo()
            }
            leftIcon={<RefreshCw className="h-3.5 w-3.5 text-[#2563EB]" />}
          >
            Segarkan
          </Button>
        </>
      }
    >
      {provider === 'bmkg' && (
        <Card className="mb-4 p-4">
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <label
              htmlFor="adm4-code"
              className="text-xs font-semibold text-[#18231D] shrink-0"
            >
              Kode Wilayah ADM4 BMKG:
            </label>
            <input
              id="adm4-code"
              type="text"
              value={adm4Input}
              onChange={(e) => setAdm4Input(e.target.value)}
              placeholder="Contoh: 32.17.01.2001"
              className="h-9 w-full sm:w-52 rounded-full border border-[#E6E8E3] bg-[#F6F7F4] px-3.5 text-xs text-[#18231D] focus:border-[#174C38] focus:bg-white focus:outline-none"
            />
            <Button
              size="sm"
              className="rounded-full px-4"
              onClick={() => loadBmkg(adm4Input)}
            >
              Muat Wilayah BMKG
            </Button>
          </div>
        </Card>
      )}

      {error && (
        <Alert tone="warning" className="mb-5">
          {error}
        </Alert>
      )}

      {isLoading ? (
        <div className="grid gap-4 sm:grid-cols-4">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : (
        weather && (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-[#718078]">
              <span className="font-semibold text-[#18231D]">
                {weather.locationName}
              </span>
              <span>·</span>
              <span>Sumber: {weather.current.source}</span>
              <span>·</span>
              <span>
                Observasi: {formatIndonesianDate(weather.current.observedAt)}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <Card tone="green">
                <div className="flex items-center justify-between text-white/95">
                  <span className="text-xs font-medium">Suhu Udara</span>
                  <IconTile tone="glass" size="xs">
                    <Thermometer className="h-3.5 w-3.5" />
                  </IconTile>
                </div>
                <p className="mt-3 font-display text-3xl font-semibold tabular-nums">
                  {weather.current.temperatureC}°C
                </p>
                <p className="mt-1 text-xs text-white/80">
                  {weather.current.conditionLabel}
                </p>
              </Card>

              <Card>
                <div className="flex items-center justify-between text-[#718078]">
                  <span className="text-xs font-medium">Kelembapan Relatif</span>
                  <IconTile tone="sky" size="xs">
                    <Droplets className="h-3.5 w-3.5" />
                  </IconTile>
                </div>
                <p className="mt-3 font-display text-3xl font-semibold tabular-nums">
                  {weather.current.relativeHumidity}%
                </p>
                <p className="mt-1 text-xs text-[#718078]">Pengamatan saat ini</p>
              </Card>

              <Card>
                <div className="flex items-center justify-between text-[#718078]">
                  <span className="text-xs font-medium">Curah Hujan</span>
                  <IconTile tone="indigo" size="xs">
                    <CloudSun className="h-3.5 w-3.5" />
                  </IconTile>
                </div>
                <p className="mt-3 font-display text-3xl font-semibold tabular-nums">
                  {weather.current.precipitationMm} mm
                </p>
                <p className="mt-1 text-xs text-[#718078]">Presipitasi aktual</p>
              </Card>

              <Card>
                <div className="flex items-center justify-between text-[#718078]">
                  <span className="text-xs font-medium">Kecepatan Angin</span>
                  <IconTile tone="teal" size="xs">
                    <Wind className="h-3.5 w-3.5" />
                  </IconTile>
                </div>
                <p className="mt-3 font-display text-3xl font-semibold tabular-nums">
                  {weather.current.windSpeedKmh} km/j
                </p>
                <p className="mt-1 text-xs text-[#718078]">Ketinggian 10 m</p>
              </Card>
            </div>

            <div className="mt-4 grid gap-4 lg:grid-cols-12">
              <Card className="lg:col-span-8">
                <CardHeader
                  title="Prakiraan Suhu & Kelembapan (12 Jam)"
                  description="Data prakiraan (forecast) — bukan pembacaan sensor fisik di lahan."
                />
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E6E8E3" />
                      <XAxis dataKey="jam" tick={{ fontSize: 11, fill: '#718078' }} />
                      <YAxis tick={{ fontSize: 11, fill: '#718078' }} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="kelembapan"
                        name="Kelembapan (%)"
                        stroke="#2563EB"
                        fill="#2563EB"
                        fillOpacity={0.12}
                      />
                      <Area
                        type="monotone"
                        dataKey="suhu"
                        name="Suhu (°C)"
                        stroke="#1D9A5C"
                        fill="#1D9A5C"
                        fillOpacity={0.16}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </Card>

              {risk && (
                <Card className="lg:col-span-4">
                  <CardHeader
                    title="Indikator Risiko Lingkungan"
                    description="Analisis aturan suhu & kelembapan."
                  />
                  <Badge
                    tone={
                      risk.level === 'tinggi'
                        ? 'danger'
                        : risk.level === 'sedang'
                          ? 'warning'
                          : 'healthy'
                    }
                  >
                    Risiko {risk.level.toUpperCase()}
                  </Badge>
                  <p className="mt-3 text-xs leading-relaxed text-[#718078]">
                    {risk.summary}
                  </p>
                  <ul className="mt-4 list-disc pl-4 space-y-1.5 text-xs text-[#18231D]">
                    {risk.factors.map((f, idx) => (
                      <li key={idx}>{f}</li>
                    ))}
                  </ul>
                </Card>
              )}
            </div>
          </>
        )
      )}
    </AppShell>
  );
}
