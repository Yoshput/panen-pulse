import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Sprout, MapPin, Pencil, Trash2 } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { Skeleton } from '@/components/ui/Skeleton';
import { ResponsiveModal } from '@/components/ui/ResponsiveModal';
import { useAuth } from '@/hooks/useAuth';
import { useBentoReveal } from '@/hooks/useBentoReveal';
import {
  createFarm,
  deleteFarm,
  listFarms,
  updateFarm,
} from '@/services/farmService';
import type { Farm } from '@/types/domain';
import { formatIndonesianDate } from '@/lib/utils';

export function FarmsPage() {
  const { user, isConfigured } = useAuth();
  const containerRef = useRef<HTMLDivElement>(null);
  useBentoReveal(containerRef);

  const [farms, setFarms] = useState<Farm[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingFarm, setEditingFarm] = useState<Farm | null>(null);
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchFarms = useCallback(async () => {
    if (!user || !isConfigured) return;
    setIsLoading(true);
    setError(null);
    try {
      const data = await listFarms();
      setFarms(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar kebun.');
    } finally {
      setIsLoading(false);
    }
  }, [user, isConfigured]);

  useEffect(() => {
    fetchFarms();
  }, [fetchFarms]);

  const openCreateModal = () => {
    setEditingFarm(null);
    setName('');
    setLocation('');
    setNotes('');
    setFormError(null);
    setModalOpen(true);
  };

  const openEditModal = (farm: Farm) => {
    setEditingFarm(farm);
    setName(farm.name);
    setLocation(farm.location);
    setNotes(farm.notes ?? '');
    setFormError(null);
    setModalOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !location.trim()) {
      setFormError('Nama kebun dan lokasi umum wajib diisi.');
      return;
    }

    setIsSaving(true);
    setFormError(null);
    try {
      if (editingFarm) {
        await updateFarm(editingFarm.id, { name, location, notes });
      } else {
        await createFarm({ name, location, notes });
      }
      setModalOpen(false);
      await fetchFarms();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal menyimpan data kebun.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (farm: Farm) => {
    try {
      await deleteFarm(farm.id);
      setFarms((prev) => prev.filter((item) => item.id !== farm.id));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal menghapus kebun.'
      );
    }
  };

  return (
    <AppShell
      title="Kebun Saya"
      subtitle="Kelola daftar kebun tomat untuk mengelompokkan catatan diagnosis Anda."
      headerRight={
        user && isConfigured ? (
          <Button
            size="sm"
            className="h-10 rounded-full px-4"
            onClick={openCreateModal}
            leftIcon={<Plus className="h-4 w-4" />}
          >
            Tambah Kebun
          </Button>
        ) : undefined
      }
    >
      {!isConfigured ? (
        <Alert tone="warning" title="Supabase Belum Dikonfigurasi">
          Lengkapi <code>VITE_SUPABASE_URL</code> dan{' '}
          <code>VITE_SUPABASE_ANON_KEY</code> pada environment untuk mengelola
          kebun Anda.
        </Alert>
      ) : !user ? (
        <Alert tone="info" title="Autentikasi Diperlukan">
          Silakan{' '}
          <Link to="/login" className="font-semibold underline">
            masuk ke akun Anda
          </Link>{' '}
          untuk menambah dan mengelola daftar kebun tomat pribadi.
        </Alert>
      ) : (
        <div ref={containerRef}>
          {error && (
            <Alert tone="danger" className="mb-4">
              {error}
            </Alert>
          )}

          {isLoading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <Skeleton className="h-40" />
              <Skeleton className="h-40" />
              <Skeleton className="h-40" />
            </div>
          ) : farms.length === 0 ? (
            <Card data-bento>
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F6F7F4] text-[#174C38]">
                  <Sprout className="h-6 w-6" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#18231D]">
                  Belum Ada Kebun Terdaftar
                </h3>
                <p className="mt-1 max-w-sm text-xs leading-relaxed text-[#718078]">
                  Tambahkan kebun atau blok tanaman tomat agar hasil diagnosis
                  dapat dicatat per lokasi lahan.
                </p>
                <Button
                  size="sm"
                  className="mt-5 rounded-full px-5"
                  onClick={openCreateModal}
                  leftIcon={<Plus className="h-4 w-4" />}
                >
                  Tambah Kebun Pertama
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {farms.map((farm) => (
                <Card
                  key={farm.id}
                  data-bento
                  interactive
                  className="flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#F6F7F4] text-[#174C38]">
                        <Sprout className="h-5 w-5" />
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(farm)}
                          aria-label={`Edit ${farm.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-[#718078] hover:bg-[#F6F7F4] hover:text-[#18231D] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(farm)}
                          aria-label={`Hapus ${farm.name}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-[#718078] hover:bg-[#D65B58]/10 hover:text-[#D65B58] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    <h3 className="mt-4 text-base font-semibold text-[#18231D]">
                      {farm.name}
                    </h3>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#718078]">
                      <MapPin className="h-3.5 w-3.5 text-[#174C38]" />
                      {farm.location}
                    </p>
                    {farm.notes && (
                      <p className="mt-2.5 text-xs leading-relaxed text-[#718078] line-clamp-2">
                        {farm.notes}
                      </p>
                    )}
                  </div>

                  <p className="mt-4 border-t border-[#E6E8E3] pt-3 text-[11px] text-[#9AA49D]">
                    Diperbarui: {formatIndonesianDate(farm.updatedAt)}
                  </p>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      <ResponsiveModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingFarm ? 'Ubah Data Kebun' : 'Tambah Kebun Baru'}
        subtitle="Nama kebun dan lokasi umum (tanpa koordinat GPS presisi)."
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {formError && <Alert tone="danger">{formError}</Alert>}
          <Input
            label="Nama Kebun / Blok"
            required
            placeholder="Contoh: Lahan Tomat Blok A"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            label="Lokasi Umum"
            required
            placeholder="Contoh: Lembang, Kab. Bandung Barat"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <div>
            <label
              htmlFor="farm-notes"
              className="mb-1.5 block text-xs sm:text-sm font-medium text-[#18231D]"
            >
              Catatan Tambahan (Opsional)
            </label>
            <textarea
              id="farm-notes"
              rows={3}
              placeholder="Varietas tomat, jenis mulsa, atau catatan perawatan..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-[#E3E7DF] bg-white px-3.5 py-2.5 text-sm text-[#18231D] placeholder:text-[#9AA49D] focus:border-[#174C38] focus:outline-none focus:ring-2 focus:ring-[#174C38]/20"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              onClick={() => setModalOpen(false)}
            >
              Batal
            </Button>
            <Button type="submit" className="rounded-full" isLoading={isSaving}>
              {editingFarm ? 'Simpan Perubahan' : 'Simpan Kebun'}
            </Button>
          </div>
        </form>
      </ResponsiveModal>
    </AppShell>
  );
}
