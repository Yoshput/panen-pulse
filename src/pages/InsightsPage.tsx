import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/hooks/useAuth';
import { listDiagnoses } from '@/services/diagnosisService';
import { TOMATO_DISEASE_CLASSES, type DiagnosisRecord } from '@/types/domain';

export function InsightsPage() {
  const { user, isConfigured } = useAuth();
  const [records, setRecords] = useState<DiagnosisRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user || !isConfigured) return;
    setIsLoading(true);
    listDiagnoses(200)
      .then((res) => setRecords(res))
      .catch((err) =>
        setError(
          err instanceof Error ? err.message : 'Gagal memuat data analitik.'
        )
      )
      .finally(() => setIsLoading(false));
  }, [user, isConfigured]);

  const classStats = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cls of TOMATO_DISEASE_CLASSES) counts[cls] = 0;
    for (const rec of records) {
      counts[rec.predictedClass] = (counts[rec.predictedClass] ?? 0) + 1;
    }
    return TOMATO_DISEASE_CLASSES.map((cls) => ({
      name: cls,
      jumlah: counts[cls] ?? 0,
    }));
  }, [records]);

  const healthyCount = useMemo(
    () => records.filter((r) => r.predictedClass === 'Healthy').length,
    [records]
  );

  return (
    <AppShell
      title="Analitik & Wawasan Kebun"
      subtitle="Statistik nyata yang dihitung langsung dari riwayat pemindaian Anda."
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
      ) : records.length === 0 ? (
        <Card>
          <div className="flex flex-col items-center justify-center py-14 text-center">
            <BarChart3 className="h-10 w-10 text-[#174C38]" />
            <h3 className="mt-3 text-base font-semibold text-[#18231D]">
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
                {records.length}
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
                {records.length - healthyCount}
              </p>
            </Card>
          </div>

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
        </div>
      )}
    </AppShell>
  );
}
