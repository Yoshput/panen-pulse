import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Download, CloudSun } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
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
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/Skeleton';
import { SelectDropdown } from '@/components/ui/SelectDropdown';
import { MetricIllustration } from '@/components/ui/MetricIllustration';
import { useAuth } from '@/hooks/useAuth';
import { listDiagnoses } from '@/services/diagnosisService';
import { listFarms } from '@/services/farmService';
import { listWeatherRecords } from '@/services/profileService';
import {
  TOMATO_DISEASE_CLASSES,
  type DiagnosisRecord,
  type Farm,
  type WeatherRecord,
} from '@/types/domain';
import { downloadCsv, formatIndonesianDate } from '@/lib/utils';

export function InsightsPage() {
  const { user, isConfigured } = useAuth();
  const [records, setRecords] = useState<DiagnosisRecord[]>([]);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [weatherLogs, setWeatherLogs] = useState<WeatherRecord[]>([]);
  const [selectedFarmId, setSelectedFarmId] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isConfigured) return;
    setIsLoading(true);
    Promise.all([listDiagnoses(200), listFarms(), listWeatherRecords(30)])
      .then(([diagRes, farmRes, weatherRes]) => {
        setRecords(diagRes);
        setFarms(farmRes);
        setWeatherLogs(weatherRes);
      })
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : 'Gagal memuat data analitik.'
        )
      )
      .finally(() => setIsLoading(false));
  }, [user, isConfigured]);

  const filteredRecords = useMemo(() => {
    if (selectedFarmId === 'all') return records;
    return records.filter((r) => r.farmId === selectedFarmId);
  }, [records, selectedFarmId]);

  const classStats = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cls of TOMATO_DISEASE_CLASSES) counts[cls] = 0;
    for (const rec of filteredRecords) {
      counts[rec.predictedClass] = (counts[rec.predictedClass] ?? 0) + 1;
    }
    return TOMATO_DISEASE_CLASSES.map((cls) => ({
      name: cls,
      jumlah: counts[cls] ?? 0,
    }));
  }, [filteredRecords]);

  const dailyTrend = useMemo(() => {
    const buckets = new Map<
      string,
      { tanggal: string; sehat: number; gejala: number }
    >();
    const ordered = [...filteredRecords].sort((a, b) =>
      a.createdAt.localeCompare(b.createdAt)
    );
    for (const rec of ordered) {
      const key = rec.createdAt.slice(0, 10);
      const label = new Intl.DateTimeFormat('id-ID', {
        day: 'numeric',
        month: 'short',
      }).format(new Date(rec.createdAt));
      const existing = buckets.get(key) ?? { tanggal: label, sehat: 0, gejala: 0 };
      if (rec.predictedClass === 'Healthy') existing.sehat += 1;
      else existing.gejala += 1;
      buckets.set(key, existing);
    }
    return Array.from(buckets.values()).slice(-14);
  }, [filteredRecords]);

  const healthyCount = useMemo(
    () => filteredRecords.filter((r) => r.predictedClass === 'Healthy').length,
    [filteredRecords]
  );

  const handleExportSummary = () => {
    if (filteredRecords.length === 0) return;
    downloadCsv(
      `panenpulse_analitik_${new Date().toISOString().slice(0, 10)}.csv`,
      ['Kelas', 'Jumlah Catatan'],
      classStats.map((s) => [s.name, s.jumlah])
    );
  };

  return (
    <AppShell
      title="Analitik & Wawasan Kebun"
      subtitle="Statistik nyata yang dihitung langsung dari riwayat pemindaian Anda."
      headerRight={
        user && isConfigured ? (
          <div className="flex flex-wrap items-center gap-2">
            {farms.length > 0 && (
              <SelectDropdown
                ariaLabel="Filter Analitik Kebun"
                value={selectedFarmId}
                onChange={setSelectedFarmId}
                options={[
                  { value: 'all', label: `Semua Kebun (${farms.length})` },
                  ...farms.map((f) => ({
                    value: f.id,
                    label: f.name,
                  })),
                ]}
                triggerClassName="h-10 rounded-full border border-[#E6E8E3] bg-white px-3.5 text-xs font-medium text-[#18231D]"
              />
            )}
            {filteredRecords.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="h-10 rounded-full bg-white px-4"
                onClick={handleExportSummary}
                leftIcon={<Download className="h-3.5 w-3.5" />}
              >
                Ekspor CSV
              </Button>
            )}
          </div>
        ) : undefined
      }
    >
      {!isConfigured || !user ? (
        <Alert tone="info" title="Masuk untuk Melihat Analitik Pribadi">
          Statistik hanya dihitung dari rekaman nyata akun Anda.{' '}
          <Link to="/login" className="font-semibold underline">
            Masuk di sini
          </Link>{' '}
          untuk membuka analitik kebun.
        </Alert>
      ) : isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Skeleton className="h-64" />
          <Skeleton className="h-64" />
        </div>
      ) : error ? (
        <Alert tone="danger">{error}</Alert>
      ) : filteredRecords.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <MetricIllustration kind="analytics" size="lg" />
            <h3 className="mt-4 text-base font-semibold text-[#18231D]">
              Belum Ada Data untuk Analitik
            </h3>
            <p className="mt-1 max-w-md text-xs leading-relaxed text-[#718078]">
              Grafik distribusi kelas dan perbandingan sehat vs dugaan penyakit
              akan muncul otomatis setelah Anda menyimpan diagnosis pertama.
            </p>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <Card>
              <p className="text-xs text-[#718078]">Total Pemindaian Tersimpan</p>
              <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
                {filteredRecords.length}
              </p>
            </Card>
            <Card tone="green">
              <p className="text-xs text-white/85">Terindikasi Sehat</p>
              <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
                {healthyCount}
              </p>
            </Card>
            <Card>
              <p className="text-xs text-[#718078]">Dugaan Gejala / Lainnya</p>
              <p className="mt-2 font-display text-3xl font-semibold tabular-nums">
                {filteredRecords.length - healthyCount}
              </p>
            </Card>
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader
                title="Distribusi Kelas Hasil Pemindaian"
                description="Berdasarkan jumlah catatan Anda sendiri — bukan prevalensi penyakit di populasi lapangan."
              />
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={classStats}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E6E8E3" />
                    <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#718078' }} />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#718078' }}
                    />
                    <Tooltip />
                    <Bar
                      dataKey="jumlah"
                      name="Jumlah Catatan"
                      fill="#1D9A5C"
                      radius={[10, 10, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card>
              <CardHeader
                title="Tren Pemindaian Harian"
                description="Perbandingan catatan daun sehat vs dugaan gejala per hari."
              />
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={dailyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E6E8E3" />
                    <XAxis
                      dataKey="tanggal"
                      tick={{ fontSize: 11, fill: '#718078' }}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#718078' }}
                    />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="sehat"
                      name="Sehat"
                      stroke="#1D9A5C"
                      fill="#1D9A5C"
                      fillOpacity={0.18}
                    />
                    <Area
                      type="monotone"
                      dataKey="gejala"
                      name="Dugaan Gejala"
                      stroke="#D97706"
                      fill="#D97706"
                      fillOpacity={0.14}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>

          {weatherLogs.length > 0 && (
            <Card>
              <CardHeader
                title="Ringkasan Log Cuaca Tersimpan"
                description="Snapshot pengamatan cuaca yang disimpan untuk korelasi kondisi lingkungan kebun."
              />
              <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                {weatherLogs.slice(0, 4).map((w) => (
                  <div
                    key={w.id}
                    className="rounded-2xl bg-[#F6F7F4] p-3.5 text-xs"
                  >
                    <div className="flex items-center gap-1.5 font-semibold text-[#18231D] truncate">
                      <CloudSun className="h-3.5 w-3.5 text-[#D97706] shrink-0" />
                      <span className="truncate">
                        {w.farmName ?? w.locationName}
                      </span>
                    </div>
                    <p className="mt-1.5 font-display text-base font-semibold text-[#174C38] tabular-nums">
                      {w.temperatureC}°C · {w.relativeHumidity}% RH
                    </p>
                    <p className="mt-0.5 text-[11px] text-[#718078]">
                      {w.conditionLabel} · {formatIndonesianDate(w.observedAt)}
                    </p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </AppShell>
  );
}
