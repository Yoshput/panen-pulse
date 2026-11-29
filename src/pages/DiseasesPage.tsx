import { Sprout, AlertTriangle, ShieldAlert } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { IconTile } from '@/components/ui/IconTile';
import { DISEASE_GUIDES } from '@/data/diseases';
import { TOMATO_DISEASE_CLASSES } from '@/types/domain';

export function DiseasesPage() {
  return (
    <AppShell
      title="Informasi Penyakit Daun Tomat"
      subtitle="Referensi agronomi untuk 6 kondisi daun tomat yang didukung oleh model PANENPULSE."
    >
      <div className="grid gap-6 md:grid-cols-2">
        {TOMATO_DISEASE_CLASSES.map((cls) => {
          const guide = DISEASE_GUIDES[cls];
          const tone =
            guide.severity === 'healthy'
              ? 'healthy'
              : guide.severity === 'danger'
                ? 'danger'
                : 'warning';
          const tileTone =
            guide.severity === 'healthy'
              ? 'emerald'
              : guide.severity === 'danger'
                ? 'coral'
                : 'amber';
          const Icon =
            guide.severity === 'healthy'
              ? Sprout
              : guide.severity === 'danger'
                ? ShieldAlert
                : AlertTriangle;

          return (
            <Card key={cls} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <IconTile tone={tileTone} size="xs">
                      <Icon className="h-3.5 w-3.5" />
                    </IconTile>
                    <Badge tone={tone}>{cls}</Badge>
                  </div>
                  <span className="text-xs italic text-[#718078]">
                    {guide.scientificName}
                  </span>
                </div>

                <h2 className="mt-3 text-lg font-semibold text-[#18231D]">
                  {guide.indonesianName}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#718078]">
                  {guide.shortDescription}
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
                      {guide.prevention.map((p, idx) => (
                        <li key={idx}>{p}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="font-semibold text-[#174C38]">Penanganan</p>
                    <ul className="mt-1 list-disc pl-4 space-y-1 text-[#718078]">
                      {guide.management.map((m, idx) => (
                        <li key={idx}>{m}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <div className="mt-5 border-t border-[#E6E8E3] pt-3">
                <p className="text-[11px] font-semibold text-[#718078]">
                  Referensi:
                </p>
                <ul className="mt-1 space-y-0.5 text-[11px] text-[#9AA49D]">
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
