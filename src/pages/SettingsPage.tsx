import { useEffect, useState, type FormEvent } from 'react';
import { Cpu, Eye, EyeOff, KeyRound, Save } from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/services/supabase';
import { getUserProfile, upsertUserProfile } from '@/services/profileService';
import { getActiveModelVersion } from '@/services/referenceService';
import { loadOnnxModel } from '@/services/ai/onnxService';
import {
  TOMATO_DISEASE_CLASSES,
  type ModelMetadata,
  type ModelVersionRecord,
} from '@/types/domain';
import { formatConfidencePercent } from '@/lib/utils';

export function SettingsPage() {
  const { user, isConfigured, signOut } = useAuth();
  const [fullName, setFullName] = useState('');
  const [defaultLocation, setDefaultLocation] = useState('Lembang, Jawa Barat');
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [activeModel, setActiveModel] = useState<ModelVersionRecord | null>(
    null
  );
  const [localMetadata, setLocalMetadata] = useState<ModelMetadata | null>(
    null
  );

  useEffect(() => {
    loadOnnxModel()
      .then(({ metadata }) => setLocalMetadata(metadata))
      .catch(() => setLocalMetadata(null));

    if (isConfigured) {
      getActiveModelVersion()
        .then((rec) => setActiveModel(rec))
        .catch(() => setActiveModel(null));
    }
  }, [isConfigured]);

  useEffect(() => {
    if (!user || !isConfigured) return;
    getUserProfile(user.id)
      .then((profile) => {
        if (profile) {
          setFullName(profile.fullName);
          if (profile.defaultLocation) {
            setDefaultLocation(profile.defaultLocation);
          }
        }
      })
      .catch(() => {
        // Ignore silent fetch errors until user saves
      });
  }, [user, isConfigured]);

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    setSaveMessage(null);
    setSaveError(null);
    try {
      await upsertUserProfile(user.id, { fullName, defaultLocation });
      setSaveMessage('Profil petani berhasil diperbarui di Supabase.');
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Gagal menyimpan profil.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdatePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !supabase) return;

    setPasswordMessage(null);
    setPasswordError(null);

    if (newPassword.length < 6) {
      setPasswordError('Kata sandi baru minimal 6 karakter.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setIsUpdatingPassword(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword,
      });
      if (error) throw error;
      setNewPassword('');
      setConfirmPassword('');
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setPasswordMessage('Kata sandi akun berhasil diperbarui.');
    } catch (err) {
      setPasswordError(
        err instanceof Error
          ? err.message
          : 'Gagal memperbarui kata sandi.'
      );
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <AppShell
      title="Pengaturan & Informasi Model"
      subtitle="Kelola profil petani, privasi data RLS, dan transparansi arsitektur AI."
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Informasi Akun"
            description="Kelola profil pengguna, lokasi kebun default, dan detail akun Anda."
          />
          <div className="space-y-3 text-sm">
            <div className="flex items-center justify-between rounded-2xl bg-[#F6F7F4] px-4 py-3">
              <span className="text-xs text-[#718078]">Pengguna Saat Ini</span>
              <span className="text-xs font-semibold text-[#18231D]">
                {user?.email ?? 'Belum Masuk'}
              </span>
            </div>

            {user && isConfigured && (
              <>
                <form onSubmit={handleSaveProfile} className="space-y-3 pt-2">
                  {saveMessage && <Alert tone="healthy">{saveMessage}</Alert>}
                  {saveError && <Alert tone="danger">{saveError}</Alert>}
                  <Input
                    label="Nama Lengkap"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nama Anda"
                  />
                  <Input
                    label="Lokasi Kebun Default"
                    value={defaultLocation}
                    onChange={(e) => setDefaultLocation(e.target.value)}
                    placeholder="Contoh: Lembang, Jawa Barat"
                  />
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Button
                      type="submit"
                      size="sm"
                      className="rounded-full px-5"
                      isLoading={isSaving}
                      leftIcon={<Save className="h-3.5 w-3.5" />}
                    >
                      Simpan Profil
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-full"
                      onClick={signOut}
                    >
                      Keluar
                    </Button>
                  </div>
                </form>

                <form
                  onSubmit={handleUpdatePassword}
                  className="space-y-3 border-t border-[#E6E8E3] pt-5 mt-5"
                >
                  <div>
                    <h3 className="font-display text-sm font-semibold text-[#18231D]">
                      Ganti Kata Sandi
                    </h3>
                    <p className="mt-0.5 text-xs text-[#718078]">
                      Perbarui kata sandi akun Anda secara berkala.
                    </p>
                  </div>
                  {passwordMessage && (
                    <Alert tone="healthy">{passwordMessage}</Alert>
                  )}
                  {passwordError && (
                    <Alert tone="danger">{passwordError}</Alert>
                  )}
                  <Input
                    label="Kata Sandi Baru"
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="Minimal 6 karakter"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    rightElement={
                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        aria-label={
                          showNewPassword
                            ? 'Sembunyikan kata sandi baru'
                            : 'Tampilkan kata sandi baru'
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-[#718078] hover:bg-[#EFF1EC] hover:text-[#18231D] transition-colors cursor-pointer"
                      >
                        {showNewPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    }
                  />
                  <Input
                    label="Konfirmasi Kata Sandi Baru"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="Ulangi kata sandi baru"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    rightElement={
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((prev) => !prev)}
                        aria-label={
                          showConfirmPassword
                            ? 'Sembunyikan konfirmasi kata sandi'
                            : 'Tampilkan konfirmasi kata sandi'
                        }
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-[#718078] hover:bg-[#EFF1EC] hover:text-[#18231D] transition-colors cursor-pointer"
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    }
                  />
                  <div className="pt-1">
                    <Button
                      type="submit"
                      size="sm"
                      variant="outline"
                      className="rounded-full px-5"
                      isLoading={isUpdatingPassword}
                      leftIcon={<KeyRound className="h-3.5 w-3.5" />}
                    >
                      Ubah Kata Sandi
                    </Button>
                  </div>
                </form>
              </>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Spesifikasi & Transparansi Model AI"
            description="Informasi arsitektur, ukuran input, dan pemetaan kelas resmi."
          />
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-2xl bg-[#F6F7F4] px-4 py-3">
              <span className="text-[#718078]">Arsitektur</span>
              <span className="font-semibold text-[#18231D] inline-flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-[#174C38]" />
                MobileNetV3Small (ONNX)
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-[#F6F7F4] px-4 py-3">
              <span className="text-[#718078]">Ukuran Input</span>
              <span className="font-semibold text-[#18231D]">
                224 × 224 RGB (ImageNet Norm)
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-[#F6F7F4] px-4 py-3">
              <span className="text-[#718078]">Runtime Browser</span>
              <span className="font-semibold text-[#18231D]">
                WebGPU dengan Fallback WASM
              </span>
            </div>
            <div className="flex items-center justify-between rounded-2xl bg-[#F6F7F4] px-4 py-3">
              <span className="text-[#718078]">Status Berkas Model</span>
              <Badge tone={localMetadata ? 'healthy' : 'warning'}>
                {localMetadata
                  ? `Aktif (${localMetadata.modelVersion})`
                  : 'AI Model Not Available'}
              </Badge>
            </div>
            {(activeModel || localMetadata?.evaluationSummary) && (
              <>
                <div className="flex items-center justify-between rounded-2xl bg-[#F6F7F4] px-4 py-3">
                  <span className="text-[#718078]">Evaluasi Terukur (Test Split)</span>
                  <span className="font-semibold text-[#18231D] tabular-nums">
                    {activeModel?.testAccuracy != null
                      ? `Acc ${formatConfidencePercent(activeModel.testAccuracy)}${activeModel.macroF1 != null ? ` · Macro-F1 ${formatConfidencePercent(activeModel.macroF1)}` : ''}`
                      : localMetadata?.evaluationSummary?.testAccuracy != null
                        ? `Acc ${formatConfidencePercent(localMetadata.evaluationSummary.testAccuracy)}${localMetadata.evaluationSummary.macroF1 != null ? ` · Macro-F1 ${formatConfidencePercent(localMetadata.evaluationSummary.macroF1)}` : ''}`
                        : 'Belum ada laporan evaluasi'}
                  </span>
                </div>
                {localMetadata?.evaluationSummary?.modelSizeMb != null && (
                  <div className="flex items-center justify-between rounded-2xl bg-[#F6F7F4] px-4 py-3">
                    <span className="text-[#718078]">Ukuran Berkas ONNX</span>
                    <span className="font-semibold text-[#18231D] tabular-nums">
                      {localMetadata.evaluationSummary.modelSizeMb} MB
                    </span>
                  </div>
                )}
                {localMetadata?.trainedOn && (
                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#F6F7F4] px-4 py-3">
                    <span className="text-[#718078] shrink-0">Sumber Dataset</span>
                    <span className="font-semibold text-[#18231D] text-right truncate">
                      {localMetadata.trainedOn}
                    </span>
                  </div>
                )}
              </>
            )}
            <div className="rounded-2xl bg-[#F6F7F4] px-4 py-3">
              <p className="text-[#718078] mb-2">6 Kelas Target:</p>
              <div className="flex flex-wrap gap-1.5">
                {TOMATO_DISEASE_CLASSES.map((c) => (
                  <Badge key={c} tone="neutral">
                    {c}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}
