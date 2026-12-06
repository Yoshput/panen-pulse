import { useEffect, useMemo, useState } from 'react';
import { FlaskConical, Search } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { DiseaseLeafIllustration } from '@/components/ui/DiseaseLeafIllustration';
import { DISEASE_GUIDES } from '@/data/diseases';
import { listSupabaseRecommendations } from '@/services/referenceService';
import {
  TOMATO_DISEASE_CLASSES,
  type SupabaseRecommendation,
  type TomatoDiseaseClass,
} from '@/types/domain';

type SeverityFilter = 'all' | 'healthy' | 'warning' | 'danger';

export function DiseasesPage() {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all');
  const [dbRecommendations, setDbRecommendations] = useState<
    Partial<Record<TomatoDiseaseClass, SupabaseRecommendation>>
  >({});

  useEffect(() => {
    listSupabaseRecommendations()
      .then((rows) => {
        if (rows.length === 0) return;
        const map: Partial<Record<TomatoDiseaseClass, SupabaseRecommendation>> =
          {};
        for (const row of rows) {
          map[row.diseaseClass] = row;
        }
        setDbRecommendations(map);
      })
      .catch(() => {
        // Keep verified local agronomic reference fallback
      });
  }, []);

  const filteredClasses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return TOMATO_DISEASE_CLASSES.filter((cls) => {
      const guide = DISEASE_GUIDES[cls];
      if (severityFilter !== 'all' && guide.severity !== severityFilter) {
        return false;
      }
      if (!q) return true;
      const dbRec = dbRecommendations[cls];
      const hay = [
        cls,
        guide.indonesianName,
        guide.scientificName,
        dbRec?.summary ?? guide.shortDescription,
      ]
        .join(' ')
        .toLowerCase();
      return hay.includes(q);
    });
  }, [search, severityFilter, dbRecommendations]);

  return (
    <AppShell
      title="Informasi Penyakit Daun Tomat"
      subtitle="Referensi agronomi untuk 6 kondisi daun tomat yang didukung oleh model PANENPULSE."
    >
      <Card className="mb-5 p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9AA49D]" />
            <input
              type="search"
              placeholder="Cari nama penyakit, gejala, atau patogen..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 w-full rounded-full border border-[#E6E8E3] bg-[#F6F7F4] pl-10 pr-4 text-xs text-[#18231D] placeholder:text-[#9AA49D] focus:border-[#174C38] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'all', label: 'Semua (6)' },
                { id: 'healthy', label: 'Sehat' },
                { id: 'warning', label: 'Waspada' },
                { id: 'danger', label: 'Kritis' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSeverityFilter(opt.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  severityFilter === opt.id
                    ? 'bg-[#18231D] text-white'
                    : 'bg-[#F6F7F4] text-[#718078] hover:text-[#18231D]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {filteredClasses.map((cls) => {
          const guide = DISEASE_GUIDES[cls];
          const dbRec = dbRecommendations[cls];
          const prevention =
            dbRec?.preventionSteps.length ? dbRec.preventionSteps : guide.prevention;
          const management =
            dbRec?.managementSteps.length ? dbRec.managementSteps : guide.management;
          const tone =
            guide.severity === 'healthy'
              ? 'healthy'
              : guide.severity === 'danger'
                ? 'danger'
                : 'warning';

          return (
            <Card key={cls} interactive className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <DiseaseLeafIllustration disease={cls} size="sm" />
                    <Badge tone={tone}>{cls}</Badge>
                  </div>
                  <span className="text-xs italic text-[#718078]">
                    {guide.scientificName}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-semibold text-[#18231D]">
                  {dbRec?.title ?? guide.indonesianName}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#718078]">
                  {dbRec?.summary ?? guide.shortDescription}
                </p>

                <div className="mt-4 space-y-3 text-xs text-[#18231D]">
                  <div>
                    <p className="font-semibold text-[#174C38]">Gejala Visual</p>
                    <ul className="mt-1 list-disc pl-4 space-y-1 text-[#718078]">
                      {guide.visualSymptoms.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="font-semibold text-[#174C38]">Pencegahan</p>
                    <ul className="mt-1 list-disc pl-4 space-y-1 text-[#718078]">
                      {prevention.map((p, idx) => (
                        <li key={idx}>{p}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="font-semibold text-[#174C38]">Penanganan</p>
                    <ul className="mt-1 list-disc pl-4 space-y-1 text-[#718078]">
                      {management.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {guide.recommendedTreatments.length > 0 && (
                <div className="mt-4 rounded-2xl border border-[#DCE5DA] bg-[#F8FBF7] p-3.5 space-y-2.5">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#174C38]">
                    <FlaskConical className="h-3.5 w-3.5" />
                    Rekomendasi Obat &amp; Bahan Aktif
                  </p>
                  <div className="grid gap-2">
                    {guide.recommendedTreatments.map((item) => (
                      <div
                        key={item.activeIngredient}
                        className="rounded-xl border border-[#E3EAE1] bg-white p-2.5 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <span className="font-semibold text-[#18231D]">
                            {item.activeIngredient}
                          </span>
                          <span className="rounded-full bg-[#EFF5F0] px-2 py-0.5 text-[10px] font-semibold text-[#174C38]">
                            {item.category}
                            {item.fracCode ? ` · ${item.fracCode}` : ''}
                          </span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-[#5E6D64]">
                          {item.usageRole}
                        </p>
                        <p className="text-[11px] text-[#718078]">
                          Contoh produk:{' '}
                          <strong className="font-semibold text-[#18231D]">
                            {item.exampleProducts}
                          </strong>{' '}
                          <span className="text-[10px] text-[#9AA49D]">
                            ({item.source})
                          </span>
                        </p>
                      </div>
                    ))}
                  </div>
                  {guide.treatmentCaution && (
                    <p className="text-[11px] leading-relaxed text-[#7A6338]">
                      <strong>Catatan:</strong> {guide.treatmentCaution}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-5 border-t border-[#E6E8E3] pt-3">
                <p className="text-[11px] font-semibold text-[#718078]">
                  Referensi:
                </p>
                <ul className="mt-1 space-y-0.5 text-[11px] text-[#9AA49D]">
                  {dbRec?.referenceSource && (
                    <li>{dbRec.referenceSource}</li>
                  )}
                  {guide.references.map((ref, idx) => (
                    <li key={idx}>
                      {ref.title} — {ref.source}
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          );
        })}
      </div>
    </AppShell>
  );
}
