import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Plus,
  Sprout,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { ResponsiveModal } from '@/components/ui/ResponsiveModal';
import { SelectDropdown } from '@/components/ui/SelectDropdown';
import { DiseaseLeafIllustration } from '@/components/ui/DiseaseLeafIllustration';
import { MetricIllustration } from '@/components/ui/MetricIllustration';
import {
  TOMATO_VARIETIES,
  TOMATO_VARIETY_LIST,
  formatShortIdDate,
  getPlantPlacement,
  getPlotGridMetrics,
  getTodayIsoDate,
  loadFarmPlotLayout,
  offsetIsoDate,
  predictPlantPhenology,
  saveFarmPlotLayout,
  type PlantSlotData,
  type TomatoVarietyId,
} from '@/services/farmPlotStorage';
import { DISEASE_GUIDES } from '@/data/diseases';
import {
  TOMATO_DISEASE_CLASSES,
  type Farm,
  type TomatoDiseaseClass,
} from '@/types/domain';

interface DashboardPlantsCardProps {
  farms: Farm[];
  selectedFarmId: string;
  isSignedIn: boolean;
}

type PlantFilter = 'all' | 'healthy' | 'diseased' | 'harvest';

interface PlantListItem {
  key: string;
  farmId: string;
  farmName: string;
  slotIndex: number;
  slotLabel: string;
  slot: PlantSlotData;
  hst: number;
  stageLabel: string;
  daysToHarvest: number;
  harvestDate: string;
  isHarvestReady: boolean;
}

const AGE_PRESETS = [
  { label: 'Bibit', days: 0 },
  { label: 'Vegetatif', days: 18 },
  { label: 'Berbunga', days: 28 },
  { label: 'Berbuah', days: 40 },
  { label: 'Siap Panen', days: 62 },
] as const;

function computeAgeDays(plantedAt: string, todayIso: string): number {
  const parse = (iso: string) => {
    const parts = iso.split('-').map(Number);
    if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) {
      return null;
    }
    const d = new Date(parts[0]!, parts[1]! - 1, parts[2]!);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  };
  const pMs = parse(plantedAt);
  const tMs = parse(todayIso);
  if (pMs === null || tMs === null) return 0;
  return Math.max(0, Math.min(180, Math.round((tMs - pMs) / 86_400_000)));
}

export function DashboardPlantsCard({
  farms,
  selectedFarmId,
  isSignedIn,
}: DashboardPlantsCardProps) {
  const [version, setVersion] = useState(0);
  const [filter, setFilter] = useState<PlantFilter>('all');
  const [showAll, setShowAll] = useState(false);

  // Manual Add Plant Modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [targetFarmId, setTargetFarmId] = useState<string>('');
  const [targetSlotIndex, setTargetSlotIndex] = useState<string>('');
  const [variety, setVariety] = useState<TomatoVarietyId>('servo');
  const [plantedAt, setPlantedAt] = useState<string>(() => getTodayIsoDate());
  const [disease, setDisease] = useState<TomatoDiseaseClass>('Healthy');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const todayIso = getTodayIsoDate();

  const scopedFarms = useMemo(() => {
    if (selectedFarmId === 'all') return farms;
    return farms.filter((f) => f.id === selectedFarmId);
  }, [farms, selectedFarmId]);

  const allPlants = useMemo<PlantListItem[]>(() => {
    void version;
    const items: PlantListItem[] = [];
    for (const farm of scopedFarms) {
      const layout = loadFarmPlotLayout(farm.id);
      const { totalSlots } = getPlotGridMetrics(
        layout.bedCount,
        layout.rowsPerBed
      );
      for (let i = 0; i < totalSlots; i++) {
        const slot = layout.slots[i];
        if (!slot) continue;
        const placement = getPlantPlacement(i, layout.bedCount, layout.rowsPerBed);
        const pheno = predictPlantPhenology(slot, 0);
        items.push({
          key: `${farm.id}:${i}`,
          farmId: farm.id,
          farmName: farm.name,
          slotIndex: i,
          slotLabel: placement.label,
          slot,
          hst: pheno.hst,
          stageLabel: pheno.stageLabel,
          daysToHarvest: pheno.daysToHarvest,
          harvestDate: pheno.harvestDate,
          isHarvestReady: pheno.stage === 'harvest',
        });
      }
    }
    return items.sort((a, b) => {
      // Show diseased first, then nearest harvest
      const aDis = a.slot.disease !== 'Healthy' ? 0 : 1;
      const bDis = b.slot.disease !== 'Healthy' ? 0 : 1;
      if (aDis !== bDis) return aDis - bDis;
      return a.daysToHarvest - b.daysToHarvest;
    });
  }, [scopedFarms, version]);

  const counts = useMemo(() => {
    const healthy = allPlants.filter((p) => p.slot.disease === 'Healthy').length;
    const diseased = allPlants.length - healthy;
    const harvest = allPlants.filter((p) => p.isHarvestReady).length;
    return { total: allPlants.length, healthy, diseased, harvest };
  }, [allPlants]);

  const filteredPlants = useMemo(() => {
    if (filter === 'healthy') {
      return allPlants.filter((p) => p.slot.disease === 'Healthy');
    }
    if (filter === 'diseased') {
      return allPlants.filter((p) => p.slot.disease !== 'Healthy');
    }
    if (filter === 'harvest') {
      return allPlants.filter((p) => p.isHarvestReady);
    }
    return allPlants;
  }, [allPlants, filter]);

  const visiblePlants = showAll ? filteredPlants : filteredPlants.slice(0, 6);

  // Compute empty slots for the selected farm inside the Add Modal
  const emptySlotsForTargetFarm = useMemo(() => {
    void version;
    if (!targetFarmId) return [];
    const layout = loadFarmPlotLayout(targetFarmId);
    const { totalSlots } = getPlotGridMetrics(
      layout.bedCount,
      layout.rowsPerBed
    );
    const empties: Array<{ value: string; label: string }> = [];
    for (let i = 0; i < totalSlots; i++) {
      if (!layout.slots[i]) {
        const p = getPlantPlacement(i, layout.bedCount, layout.rowsPerBed);
        empties.push({
          value: String(i),
          label: `${p.label} (Bedengan ${p.bedIndex + 1} · Posisi ${p.slotInBed + 1})`,
        });
      }
    }
    return empties;
  }, [targetFarmId, version]);

  useEffect(() => {
    if (!addModalOpen) return;
    if (emptySlotsForTargetFarm.length > 0) {
      const stillValid = emptySlotsForTargetFarm.some(
        (s) => s.value === targetSlotIndex
      );
      if (!stillValid) {
        setTargetSlotIndex(emptySlotsForTargetFarm[0]!.value);
      }
    } else {
      setTargetSlotIndex('');
    }
  }, [addModalOpen, emptySlotsForTargetFarm, targetSlotIndex]);

  const openAddModal = () => {
    const initialFarmId =
      selectedFarmId !== 'all' ? selectedFarmId : farms[0]?.id ?? '';
    setTargetFarmId(initialFarmId);
    setVariety('servo');
    setPlantedAt(getTodayIsoDate());
    setDisease('Healthy');
    setNote('');
    setFormError(null);
    setAddModalOpen(true);
  };

  const handleSaveManualPlant = (e: FormEvent) => {
    e.preventDefault();
    if (!targetFarmId) {
      setFormError('Pilih kebun terlebih dahulu.');
      return;
    }
    if (targetSlotIndex === '') {
      setFormError(
        'Semua petak pada kebun ini sudah terisi. Tambah jumlah bedengan/lubang di Kebun 3D terlebih dahulu.'
      );
      return;
    }

    const slotIdx = Number(targetSlotIndex);
    const layout = loadFarmPlotLayout(targetFarmId);
    const nowIso = new Date().toISOString();
    const nextLayout = {
      ...layout,
      slots: {
        ...layout.slots,
        [slotIdx]: {
          plantedAt: plantedAt || todayIso,
          variety,
          disease,
          diseaseSource: 'manual' as const,
          note: note.trim() || undefined,
          updatedAt: nowIso,
        },
      },
      updatedAt: nowIso,
    };

    saveFarmPlotLayout(nextLayout);
    setVersion((v) => v + 1);
    setAddModalOpen(false);
  };

  const currentAgeDays = computeAgeDays(plantedAt, todayIso);

  return (
    <Card data-bento className="mt-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold text-[#18231D]">
              Data Tanaman Kebun 3D
            </h3>
            {counts.total > 0 && (
              <span className="rounded-full border border-[#DCE5DA] bg-[#F7FAF6] px-2.5 py-0.5 text-[11px] font-semibold text-[#174C38] tabular-nums">
                {counts.total} pohon aktif
              </span>
            )}
          </div>
          <p className="mt-0.5 text-xs text-[#66766D]">
            Daftar tanaman yang sudah ditanam di Kebun 3D sekaligus tambah
            tanaman baru secara manual.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isSignedIn && farms.length > 0 && (
            <Button
              type="button"
              size="sm"
              className="rounded-full px-4"
              onClick={openAddModal}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              Tambah Tanaman
            </Button>
          )}
          <Link
            to={
              selectedFarmId !== 'all'
                ? `/farms?farmId=${encodeURIComponent(selectedFarmId)}`
                : '/farms'
            }
            className="inline-flex h-9 items-center gap-1 rounded-full border border-[#DCE3D9] bg-white px-3.5 text-xs font-semibold text-[#174C38] hover:bg-[#F7F9F6] transition-colors"
          >
            <span>Kelola Kebun 3D</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {!isSignedIn ? (
        <div className="mt-4 rounded-2xl border border-[#E6E8E3] bg-[#F7F9F6] p-5 text-center">
          <p className="text-xs text-[#66766D]">
            <Link to="/login" className="font-semibold text-[#174C38] underline">
              Masuk ke akun Anda
            </Link>{' '}
            untuk melihat data tanaman dari Kebun 3D dan menambah tanaman baru.
          </p>
        </div>
      ) : farms.length === 0 ? (
        <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#DCE5DA] bg-[#F8FAF7] p-6 text-center">
          <MetricIllustration kind="farm" size="md" />
          <p className="mt-2.5 text-sm font-semibold text-[#18231D]">
            Belum Ada Kebun Terdaftar
          </p>
          <p className="mt-1 max-w-sm text-xs text-[#66766D]">
            Tambahkan kebun terlebih dahulu agar Anda bisa memetakan dan
            menambah data tanaman tomat.
          </p>
          <Link to="/farms" className="mt-4">
            <Button
              size="sm"
              className="rounded-full px-4"
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              Buat Kebun Pertama
            </Button>
          </Link>
        </div>
      ) : counts.total === 0 ? (
        <div className="mt-4 flex flex-col items-center rounded-2xl border border-[#DCE5DA] bg-[#F8FAF7] p-6 text-center">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ECFDF5] text-[#174C38]">
            <Sprout className="h-5 w-5" />
          </div>
          <p className="mt-2.5 text-sm font-semibold text-[#18231D]">
            Belum Ada Tanaman Tertanam di Kebun 3D
          </p>
          <p className="mt-1 max-w-md text-xs text-[#66766D]">
            Tambahkan tanaman secara manual di sini atau ketuk lubang tanam di
            denah Kebun 3D untuk mulai memantau pertumbuhan &amp; jadwal panen.
          </p>
          <Button
            type="button"
            size="sm"
            className="mt-4 rounded-full px-4"
            onClick={openAddModal}
            leftIcon={<Plus className="h-3.5 w-3.5" />}
          >
            Tambah Tanaman Pertama
          </Button>
        </div>
      ) : (
        <>
          {/* Compact Filter Pills */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: 'all', label: `Semua (${counts.total})` },
                { id: 'healthy', label: `Sehat (${counts.healthy})` },
                { id: 'diseased', label: `Bergejala (${counts.diseased})` },
                { id: 'harvest', label: `Siap Panen (${counts.harvest})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilter(tab.id);
                  setShowAll(false);
                }}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                  filter === tab.id
                    ? 'bg-[#174C38] text-white'
                    : 'bg-[#F5F7F3] text-[#5E6D64] hover:text-[#18231D]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {filteredPlants.length === 0 ? (
            <div className="mt-3 rounded-2xl border border-[#E6E8E3] bg-[#F8FAF7] p-5 text-center text-xs text-[#718078]">
              Tidak ada tanaman pada kategori filter ini.
            </div>
          ) : (
            <>
              <div className="mt-3.5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {visiblePlants.map((item) => {
                  const isHealthy = item.slot.disease === 'Healthy';
                  const guide = DISEASE_GUIDES[item.slot.disease];
                  const badgeTone = isHealthy
                    ? 'healthy'
                    : guide.severity === 'danger'
                      ? 'danger'
                      : 'warning';

                  return (
                    <div
                      key={item.key}
                      className="flex flex-col justify-between rounded-2xl border border-[#E2E8DF] bg-[#FAFBF9] p-3.5 transition-colors hover:border-[#B9CBBF]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <DiseaseLeafIllustration
                            disease={item.slot.disease}
                            size="xs"
                            className="h-8 w-8 shrink-0 rounded-xl"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-semibold text-[#18231D]">
                                Petak {item.slotLabel}
                              </span>
                              <span className="text-[11px] text-[#718078] truncate">
                                · {item.farmName}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-[#5E6D64] truncate">
                              {TOMATO_VARIETIES[item.slot.variety].name} ·{' '}
                              {item.hst} HST ({item.stageLabel})
                            </p>
                          </div>
                        </div>
                        <Badge tone={badgeTone}>
                          {isHealthy
                            ? 'Sehat'
                            : guide.indonesianName.split(' (')[0]}
                        </Badge>
                      </div>

                      <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E6E8E3] pt-2.5 text-[11px]">
                        <span className="font-medium text-[#174C38] tabular-nums">
                          {item.isHarvestReady
                            ? 'Siap dipanen!'
                            : `Panen ~${item.daysToHarvest} hr (${formatShortIdDate(item.harvestDate)})`}
                        </span>
                        <Link
                          to={`/farms?farmId=${encodeURIComponent(item.farmId)}&slot=${item.slotIndex}`}
                          className="inline-flex shrink-0 items-center gap-0.5 font-semibold text-[#174C38] hover:underline"
                        >
                          Lihat 3D
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>

              {filteredPlants.length > 6 && (
                <div className="mt-3 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setShowAll((prev) => !prev)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#DCE3D9] bg-white px-4 py-1.5 text-xs font-semibold text-[#174C38] hover:bg-[#F7F9F6] transition-colors cursor-pointer"
                  >
                    {showAll ? (
                      <>
                        <span>Tampilkan Lebih Sedikit</span>
                        <ChevronUp className="h-3.5 w-3.5" />
                      </>
                    ) : (
                      <>
                        <span>
                          Lihat Semua ({filteredPlants.length} Tanaman)
                        </span>
                        <ChevronDown className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}

      {/* Manual Add Plant Modal */}
      <ResponsiveModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Tambah Tanaman ke Kebun 3D"
        subtitle="Data yang ditambahkan langsung tersinkron ke denah Kebun 3D dan menu Analitik."
      >
        <form onSubmit={handleSaveManualPlant} className="space-y-3.5">
          {formError && <Alert tone="danger">{formError}</Alert>}

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5E6D64]">
                Pilih Kebun
              </label>
              <SelectDropdown
                ariaLabel="Pilih Kebun"
                value={targetFarmId}
                onChange={setTargetFarmId}
                className="w-full"
                options={farms.map((f) => ({ value: f.id, label: f.name }))}
                triggerClassName="h-10 w-full rounded-xl border border-[#DCE3D9] bg-[#F7F9F6] px-3 text-xs font-semibold text-[#18231D]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#5E6D64]">
                Pilih Petak Kosong ({emptySlotsForTargetFarm.length} tersedia)
              </label>
              {emptySlotsForTargetFarm.length > 0 ? (
                <SelectDropdown
                  ariaLabel="Pilih Petak Kosong"
                  value={targetSlotIndex}
                  onChange={setTargetSlotIndex}
                  className="w-full"
                  options={emptySlotsForTargetFarm}
                  triggerClassName="h-10 w-full rounded-xl border border-[#DCE3D9] bg-[#F7F9F6] px-3 text-xs font-semibold text-[#18231D]"
                />
              ) : (
                <div className="flex h-10 items-center rounded-xl border border-[#F2DDB6] bg-[#FFFBF2] px-3 text-[11px] font-medium text-[#92400E]">
                  Semua petak kebun ini sudah terisi
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#5E6D64]">
                Varietas Bibit Tomat
              </label>
              <SelectDropdown
                ariaLabel="Varietas Bibit Tomat"
                value={variety}
                onChange={(next) => setVariety(next as TomatoVarietyId)}
                className="w-full"
                options={TOMATO_VARIETY_LIST.map((v) => ({
                  value: v.id,
                  label: `${v.name} (Panen ~${v.harvestDays} HST)`,
                }))}
                triggerClassName="h-10 w-full rounded-xl border border-[#DCE3D9] bg-[#F7F9F6] px-3 text-xs font-semibold text-[#18231D]"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#5E6D64]">
                Tanggal Tanam
              </label>
              <input
                type="date"
                value={plantedAt}
                max={todayIso}
                onChange={(e) => setPlantedAt(e.target.value || todayIso)}
                className="h-10 w-full rounded-xl border border-[#DCE3D9] bg-[#F7F9F6] px-3 text-xs font-medium text-[#18231D] focus:border-[#174C38] focus:outline-none"
              />
            </div>
          </div>

          {/* Real-Life Age (HST) Presets & Input */}
          <div className="rounded-xl border border-[#DCE5DA] bg-[#F8FAF7] p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#174C38]">
                Umur Asli Tanaman di Kebun (HST)
              </span>
              <div className="inline-flex items-center gap-1.5">
                <input
                  type="number"
                  min={0}
                  max={180}
                  value={currentAgeDays}
                  onChange={(e) => {
                    const days = Math.max(
                      0,
                      Math.min(180, Math.round(Number(e.target.value) || 0))
                    );
                    setPlantedAt(offsetIsoDate(todayIso, -days));
                  }}
                  className="h-7 w-14 rounded-lg border border-[#DCE3D9] bg-white px-2 text-center text-xs font-semibold text-[#18231D] tabular-nums focus:border-[#174C38] focus:outline-none"
                />
                <span className="text-xs text-[#5E6D64]">hari</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {AGE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() =>
                    setPlantedAt(offsetIsoDate(todayIso, -preset.days))
                  }
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                    currentAgeDays === preset.days
                      ? 'border-[#174C38] bg-[#174C38] text-white'
                      : 'border-[#DCE3D9] bg-white text-[#5E6D64] hover:text-[#18231D]'
                  }`}
                >
                  {preset.label} ({preset.days}h)
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#5E6D64]">
              Kondisi Daun Saat Ini
            </label>
            <SelectDropdown
              ariaLabel="Kondisi Daun Saat Ini"
              value={disease}
              onChange={(next) => setDisease(next as TomatoDiseaseClass)}
              className="w-full"
              options={TOMATO_DISEASE_CLASSES.map((cls) => ({
                value: cls,
                label: DISEASE_GUIDES[cls].indonesianName,
              }))}
              triggerClassName="h-10 w-full rounded-xl border border-[#DCE3D9] bg-[#F7F9F6] px-3 text-xs font-semibold text-[#18231D]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#5E6D64]">
              Catatan Singkat (Opsional)
            </label>
            <input
              type="text"
              placeholder="Contoh: Bibit pindah dari polybag, daun sehat"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="h-10 w-full rounded-xl border border-[#DCE3D9] bg-[#F7F9F6] px-3 text-xs text-[#18231D] placeholder:text-[#9AA49D] focus:border-[#174C38] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-full px-4"
              onClick={() => setAddModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              size="sm"
              className="rounded-full px-5"
              disabled={emptySlotsForTargetFarm.length === 0}
              leftIcon={<Sprout className="h-3.5 w-3.5" />}
            >
              Simpan ke Kebun 3D
            </Button>
          </div>
        </form>
      </ResponsiveModal>
    </Card>
  );
}
