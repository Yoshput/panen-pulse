import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  CloudSun,
  Compass,
  Crosshair,
  Database,
  Download,
  Eye,
  EyeOff,
  GraduationCap,
  HelpCircle,
  KeyRound,
  LogOut,
  Printer,
  RotateCcw,
  Save,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { SelectDropdown } from '@/components/ui/SelectDropdown';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/services/supabase';
import { getUserProfile, upsertUserProfile } from '@/services/profileService';
import { listDiagnoses } from '@/services/diagnosisService';
import {
  clearDeviceCoordsCache,
  reverseGeocodeCoordinates,
} from '@/services/weatherService';
import { clearAllDataCache } from '@/lib/dataCache';
import {
  clearRememberedCredentials,
  readRememberedEmailSync,
} from '@/services/rememberedLoginStorage';
import {
  loadUserPreferences,
  resetLocalPreferencesCache,
  saveUserPreferences,
  type PreferredWeatherProvider,
  type UserPreferences,
} from '@/services/userPreferences';
import { DISEASE_GUIDES } from '@/data/diseases';
import { downloadCsv } from '@/lib/utils';
import { printDiagnosisReportPdf } from '@/lib/diagnosisReportPdf';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

type SettingsCategoryId =
  | 'account'
  | 'security'
  | 'weather'
  | 'data'
  | 'app'
  | 'guide'
  | 'help';

const SETTINGS_CATEGORIES: Array<{
  id: SettingsCategoryId;
  label: string;
  desc: string;
  icon: typeof User;
}> = [
  {
    id: 'account',
    label: 'Profil & Akun',
    desc: 'Nama petani & lokasi GPS default',
    icon: User,
  },
  {
    id: 'security',
    label: 'Keamanan & Login',
    desc: 'Kata sandi & fitur Ingat Saya',
    icon: ShieldCheck,
  },
  {
    id: 'weather',
    label: 'Cuaca & Risiko',
    desc: 'Sumber cuaca & ambang kelembapan',
    icon: CloudSun,
  },
  {
    id: 'data',
    label: 'Data & Pencadangan',
    desc: 'Laporan PDF, CSV & reset cache',
    icon: Database,
  },
  {
    id: 'app',
    label: 'Tampilan & Aplikasi',
    desc: 'Pasang PWA & mode hemat baterai',
    icon: Smartphone,
  },
  {
    id: 'guide',
    label: 'Cara Menggunakan',
    desc: 'Panduan langkah demi langkah',
    icon: Compass,
  },
  {
    id: 'help',
    label: 'Bantuan & Tentang',
    desc: 'Panduan kebun & info versi',
    icon: HelpCircle,
  },
];

const USAGE_GUIDE_STEPS = [
  {
    step: '01',
    title: 'Buat Kebun & Petakan Tanaman 3D',
    description:
      'Masuk ke menu Kebun Saya lalu tambah nama serta lokasi kebun Anda. Ketuk kartu kebun untuk membuka denah 3D, atur jumlah bedengan, pilih varietas & tanggal tanam, serta pantau estimasi panen.',
    actionLabel: 'Buka Kebun Saya',
    to: '/farms',
  },
  {
    step: '02',
    title: 'Pindai Daun Tomat dengan AI',
    description:
      'Buka menu AI Diagnosis (atau tombol hijau di tengah navbar mobile). Foto daun tomat dari jarak 15–25 cm dengan cahaya merata, atau unggah foto dari galeri untuk mendeteksi 6 kondisi daun secara cepat.',
    actionLabel: 'Mulai AI Diagnosis',
    to: '/diagnosis',
  },
  {
    step: '03',
    title: 'Simpan Hasil & Tandai Posisi Tanaman',
    description:
      'Setelah hasil diagnosis muncul, pilih kebun dan posisi petak tanamannya (opsional), lalu klik Simpan. Status tanaman di denah kebun 3D otomatis terbarui lengkap dengan badge penyakitnya.',
    actionLabel: 'Lihat Riwayat',
    to: '/history',
  },
  {
    step: '04',
    title: 'Pantau Cuaca & Risiko Penyakit',
    description:
      'Buka menu Cuaca untuk memantau suhu, kelembapan udara, curah hujan, dan tingkat risiko jamur seperti Late Blight. Anda dapat menyimpan log cuaca untuk dianalisis pada halaman Analitik.',
    actionLabel: 'Pantau Cuaca',
    to: '/weather',
  },
  {
    step: '05',
    title: 'Unduh Laporan PDF & Simulasi Edukasi',
    description:
      'Di halaman Riwayat, tekan Cetak Laporan PDF untuk menyimpan laporan pemindaian akun dalam format A4 rapi. Pelajari teknik perawatan melalui simulasi 3D di menu Edukasi dan Info Penyakit.',
    actionLabel: 'Buka Edukasi',
    to: '/education',
  },
];

export function SettingsPage() {
  const { user, isConfigured, signOut } = useAuth();
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] =
    useState<SettingsCategoryId>('account');

  // Profile & password state
  const [fullName, setFullName] = useState('');
  const [defaultLocation, setDefaultLocation] = useState('');
  const [isDetectingGps, setIsDetectingGps] = useState(false);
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

  // Preferences & weather state
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadUserPreferences());
  const [prefMessage, setPrefMessage] = useState<string | null>(null);

  // Remembered login device vault state
  const [rememberedState, setRememberedState] = useState(() =>
    readRememberedEmailSync()
  );
  const [clearRememberConfirmOpen, setClearRememberConfirmOpen] =
    useState(false);
  const [rememberMessage, setRememberMessage] = useState<string | null>(null);

  // Data export & cache reset state
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [isExportingCsv, setIsExportingCsv] = useState(false);
  const [dataMessage, setDataMessage] = useState<string | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);
  const [resetCacheConfirmOpen, setResetCacheConfirmOpen] = useState(false);

  // PWA install prompt state
  const [installPrompt, setInstallPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalledPwa, setIsInstalledPwa] = useState(false);
  const [pwaMessage, setPwaMessage] = useState<string | null>(null);

  // Logout confirmation modal
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);

  useEffect(() => {
    if (!user || !isConfigured) return;
    getUserProfile(user.id)
      .then((profile) => {
        if (profile) {
          setFullName(profile.fullName);
          setDefaultLocation(
            profile.defaultLocation.trim().toLowerCase() === 'lembang, jawa barat'
              ? ''
              : profile.defaultLocation
          );
        }
      })
      .catch(() => {
        // Ignore silent fetch errors until user saves
      });
  }, [user, isConfigured]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone ===
        true;
    setIsInstalledPwa(standalone);

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setIsInstalledPwa(true);
      setInstallPrompt(null);
      setPwaMessage('PANENPULSE berhasil dipasang di perangkat Anda.');
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleDetectGpsLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setSaveError('Browser Anda tidak mendukung deteksi lokasi GPS.');
      return;
    }
    setIsDetectingGps(true);
    setSaveError(null);
    setSaveMessage(null);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const label = await reverseGeocodeCoordinates(
            Number(pos.coords.latitude.toFixed(4)),
            Number(pos.coords.longitude.toFixed(4))
          );
          setDefaultLocation(label);
          setSaveMessage(
            `Lokasi GPS terdeteksi (${label}). Tekan "Simpan Profil" untuk menyimpan.`
          );
        } catch {
          setSaveError('Gagal menerjemahkan koordinat GPS menjadi nama lokasi.');
        } finally {
          setIsDetectingGps(false);
        }
      },
      () => {
        setSaveError(
          'Izin lokasi GPS ditolak atau tidak tersedia. Pastikan izin lokasi aktif di browser.'
        );
        setIsDetectingGps(false);
      },
      { enableHighAccuracy: false, timeout: 6000, maximumAge: 60_000 }
    );
  };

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

  const updatePreference = (patch: Partial<UserPreferences>, note?: string) => {
    const next = saveUserPreferences(patch);
    setPrefs(next);
    if (note) {
      setPrefMessage(note);
    }
  };

  const handleClearRememberedLogin = async () => {
    await clearRememberedCredentials();
    try {
      await navigator.credentials?.preventSilentAccess?.();
    } catch {
      // Ignore unsupported browser API
    }
    setRememberedState(readRememberedEmailSync());
    setClearRememberConfirmOpen(false);
    setRememberMessage(
      'Data login "Ingat Saya" berhasil dihapus dari perangkat ini.'
    );
  };

  const handleExportPdf = async () => {
    if (!user || !isConfigured) {
      setDataError('Masuk ke akun terlebih dahulu untuk mengunduh laporan PDF.');
      return;
    }
    setIsExportingPdf(true);
    setDataError(null);
    setDataMessage(null);
    try {
      const records = await listDiagnoses(100);
      if (records.length === 0) {
        setDataError('Belum ada riwayat pemindaian daun di akun Anda.');
        return;
      }
      const accountName =
        fullName.trim() ||
        (user.user_metadata?.full_name as string | undefined) ||
        user.email?.split('@')[0] ||
        'Petani PANENPULSE';
      await printDiagnosisReportPdf({
        records,
        accountName,
        accountEmail: user.email,
        filterSummary: 'Seluruh Riwayat Akun',
      });
      setDataMessage('Dialog cetak / simpan Laporan PDF berhasil dibuka.');
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : 'Gagal menyiapkan laporan PDF.'
      );
    } finally {
      setIsExportingPdf(false);
    }
  };

  const handleExportCsv = async () => {
    if (!user || !isConfigured) {
      setDataError('Masuk ke akun terlebih dahulu untuk mengekspor CSV.');
      return;
    }
    setIsExportingCsv(true);
    setDataError(null);
    setDataMessage(null);
    try {
      const records = await listDiagnoses(100);
      if (records.length === 0) {
        setDataError('Belum ada riwayat pemindaian untuk diekspor.');
        return;
      }
      downloadCsv(
        `panenpulse-riwayat-${new Date().toISOString().slice(0, 10)}.csv`,
        [
          'Tanggal',
          'Kebun',
          'Kelas Prediksi',
          'Nama Indonesia',
          'Keyakinan (%)',
          'Keyakinan Rendah',
          'Versi Model',
          'Catatan',
        ],
        records.map((item) => [
          item.createdAt,
          item.farmName ?? 'Tanpa kebun',
          item.predictedClass,
          DISEASE_GUIDES[item.predictedClass]?.indonesianName ??
            item.predictedClass,
          (item.confidence * 100).toFixed(1),
          item.isUncertain ? 'Ya' : 'Tidak',
          item.modelVersion,
          item.notes ?? '',
        ])
      );
      setDataMessage(`Berhasil mengekspor ${records.length} catatan ke CSV.`);
    } catch (err) {
      setDataError(
        err instanceof Error ? err.message : 'Gagal mengekspor data CSV.'
      );
    } finally {
      setIsExportingCsv(false);
    }
  };

  const handleResetLocalCache = () => {
    clearDeviceCoordsCache();
    clearAllDataCache();
    resetLocalPreferencesCache();
    setPrefs(loadUserPreferences());
    setResetCacheConfirmOpen(false);
    setDataMessage(
      'Cache lokasi dan preferensi lokal berhasil disegarkan ke setelan awal.'
    );
  };

  const handleInstallPwa = async () => {
    if (!installPrompt) {
      setPwaMessage(
        'Untuk memasang aplikasi, buka menu browser (⋮ atau Bagikan) lalu pilih "Install App" / "Tambahkan ke Layar Utama".'
      );
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setPwaMessage('Pemasangan PANENPULSE dimulai...');
      setInstallPrompt(null);
    }
  };

  return (
    <AppShell
      title="Pengaturan"
      subtitle="Pilih kategori pengaturan di bawah untuk mengelola akun, cuaca, keamanan, dan aplikasi."
    >
      <div className="grid gap-5 lg:grid-cols-12 items-start">
        {/* SUB-MENU KATEGORI: Horizontal pills di mobile, Vertical sidebar card di desktop */}
        <nav
          aria-label="Kategori Pengaturan"
          className="lg:col-span-4"
        >
          {/* Mobile horizontal tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
            {SETTINGS_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const active = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                    active
                      ? 'border-[#174C38] bg-[#174C38] text-white shadow-xs'
                      : 'border-[#DCE5DA] bg-white text-[#5E6D64] hover:text-[#18231D]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Desktop vertical sub-menu */}
          <Card className="hidden lg:block p-2.5">
            <div className="space-y-1">
              {SETTINGS_CATEGORIES.map((cat) => {
                const Icon = cat.icon;
                const active = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategory(cat.id)}
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl px-3.5 py-3 text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-[#E8F5EE] text-[#174C38]'
                        : 'text-[#18231D] hover:bg-[#F6F7F4]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                          active
                            ? 'bg-[#174C38] text-white'
                            : 'bg-[#F3F5F0] text-[#5E6D64]'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold truncate">
                          {cat.label}
                        </p>
                        <p
                          className={`text-[11px] truncate ${
                            active ? 'text-[#174C38]/80' : 'text-[#718078]'
                          }`}
                        >
                          {cat.desc}
                        </p>
                      </div>
                    </div>
                    <ChevronRight
                      className={`h-4 w-4 shrink-0 transition-transform ${
                        active
                          ? 'text-[#174C38] translate-x-0.5'
                          : 'text-[#9AA49D]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </Card>
        </nav>

        {/* MAIN CONTENT: Menampilkan hanya kategori yang dipilih */}
        <div className="lg:col-span-8 space-y-5">
          {activeCategory === 'account' && (
            <Card>
              <CardHeader
                title="Profil & Akun Petani"
                description="Kelola informasi profil pengguna dan lokasi kebun default Anda."
              />
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between rounded-2xl bg-[#F6F7F4] px-4 py-3">
                  <span className="text-xs text-[#718078]">
                    Pengguna Saat Ini
                  </span>
                  <span className="text-xs font-semibold text-[#18231D]">
                    {user?.email ?? 'Belum Masuk'}
                  </span>
                </div>

                {user && isConfigured ? (
                  <form onSubmit={handleSaveProfile} className="space-y-3 pt-2">
                    {saveMessage && <Alert tone="healthy">{saveMessage}</Alert>}
                    {saveError && <Alert tone="danger">{saveError}</Alert>}
                    <Input
                      label="Nama Lengkap"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Nama Anda"
                    />
                    <div className="space-y-1.5">
                      <Input
                        label="Lokasi Kebun Default"
                        value={defaultLocation}
                        onChange={(e) => setDefaultLocation(e.target.value)}
                        placeholder="Contoh: Cilacap, Jawa Tengah"
                      />
                      <button
                        type="button"
                        disabled={isDetectingGps}
                        onClick={handleDetectGpsLocation}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5DA] bg-[#F7FAF6] px-3 py-1 text-[11px] font-semibold text-[#174C38] hover:bg-[#ECFDF5] disabled:opacity-50 transition-colors cursor-pointer"
                      >
                        <Crosshair className="h-3.5 w-3.5 text-[#1D9A5C]" />
                        {isDetectingGps
                          ? 'Mendeteksi lokasi GPS...'
                          : 'Gunakan Lokasi GPS Saat Ini'}
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2">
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
                        onClick={() => setLogoutConfirmOpen(true)}
                      >
                        Keluar
                      </Button>
                    </div>
                  </form>
                ) : (
                  <div className="pt-1">
                    <Link to="/login">
                      <Button size="sm" className="rounded-full px-5">
                        Masuk ke Akun
                      </Button>
                    </Link>
                  </div>
                )}
              </div>
            </Card>
          )}

          {activeCategory === 'security' && (
            <>
              <Card>
                <CardHeader
                  title="Ganti Kata Sandi"
                  description="Perbarui kata sandi akun Anda secara berkala untuk menjaga keamanan."
                />
                {user && isConfigured ? (
                  <form onSubmit={handleUpdatePassword} className="space-y-3">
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
                          onClick={() =>
                            setShowConfirmPassword((prev) => !prev)
                          }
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
                        className="rounded-full px-5"
                        isLoading={isUpdatingPassword}
                        leftIcon={<KeyRound className="h-3.5 w-3.5" />}
                      >
                        Ubah Kata Sandi
                      </Button>
                    </div>
                  </form>
                ) : (
                  <Alert tone="info">
                    Masuk ke akun Anda terlebih dahulu untuk mengganti kata
                    sandi.
                  </Alert>
                )}
              </Card>

              <Card>
                <CardHeader
                  title="Login Tersimpan di Perangkat (Ingat Saya)"
                  description='Kelola kredensial terenkripsi fitur "Ingat Saya" pada browser ini.'
                />
                <div className="space-y-3">
                  {rememberMessage && (
                    <Alert tone="healthy">{rememberMessage}</Alert>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E6E8E3] bg-[#F6F7F4] px-4 py-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ShieldCheck className="h-4 w-4 shrink-0 text-[#1D9A5C]" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#18231D]">
                          Status Ingat Saya
                        </p>
                        <p className="text-[11px] text-[#5E6D64] truncate">
                          {rememberedState.rememberMe && rememberedState.email
                            ? `Tersimpan untuk ${rememberedState.email}`
                            : 'Tidak ada kredensial login tersimpan di browser ini'}
                        </p>
                      </div>
                    </div>
                    <Badge
                      tone={rememberedState.rememberMe ? 'healthy' : 'neutral'}
                    >
                      {rememberedState.rememberMe ? 'Aktif' : 'Nonaktif'}
                    </Badge>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={
                      !rememberedState.rememberMe && !rememberedState.email
                    }
                    className="rounded-full text-[#B91C1C] border-[#F3C5C4] hover:bg-[#FEF2F2]"
                    onClick={() => setClearRememberConfirmOpen(true)}
                    leftIcon={<Trash2 className="h-3.5 w-3.5" />}
                  >
                    Hapus Login Tersimpan di Perangkat Ini
                  </Button>
                </div>
              </Card>
            </>
          )}

          {activeCategory === 'weather' && (
            <Card>
              <CardHeader
                title="Preferensi Cuaca & Risiko Jamur"
                description="Atur sumber data cuaca default serta ambang batas kewaspadaan kelembapan."
              />
              <div className="space-y-4">
                {prefMessage && <Alert tone="healthy">{prefMessage}</Alert>}

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#18231D]">
                    <CloudSun className="h-3.5 w-3.5 text-[#1D9A5C]" />
                    Sumber Cuaca Default
                  </label>
                  <SelectDropdown
                    ariaLabel="Sumber Cuaca Default"
                    value={prefs.weatherProvider}
                    onChange={(next) =>
                      updatePreference(
                        { weatherProvider: next as PreferredWeatherProvider },
                        `Sumber cuaca default diubah ke ${next === 'bmkg' ? 'BMKG Open Data' : 'Open-Meteo'}.`
                      )
                    }
                    className="w-full"
                    options={[
                      {
                        value: 'open-meteo',
                        label: 'Open-Meteo (Otomatis & Cepat)',
                      },
                      {
                        value: 'bmkg',
                        label: 'BMKG Open Data (Resmi Indonesia)',
                      },
                    ]}
                    triggerClassName="h-10 w-full rounded-xl border border-[#E3E7DF] bg-[#F7F9F6] px-3 text-xs font-medium text-[#18231D]"
                  />
                </div>

                <div>
                  <p className="mb-1.5 text-xs font-semibold text-[#18231D]">
                    Ambang Peringatan Kelembapan (Risiko Jamur)
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { value: 75, label: '75% · Ketat' },
                      { value: 80, label: '80% · Ideal' },
                      { value: 85, label: '85% · Tinggi' },
                    ].map((opt) => {
                      const active = prefs.humidityAlertThreshold === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() =>
                            updatePreference(
                              { humidityAlertThreshold: opt.value },
                              `Batas peringatan kelembapan diatur ke ${opt.value}%.`
                            )
                          }
                          className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? 'border-[#174C38] bg-[#174C38] text-white shadow-xs'
                              : 'border-[#DCE5DA] bg-[#F7FAF6] text-[#5E6D64] hover:text-[#18231D]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </Card>
          )}

          {activeCategory === 'data' && (
            <Card>
              <CardHeader
                title="Data & Pencadangan Pribadi"
                description="Unduh laporan riwayat pemindaian akun atau segarkan cache lokal browser."
              />
              <div className="space-y-3">
                {dataMessage && <Alert tone="healthy">{dataMessage}</Alert>}
                {dataError && <Alert tone="danger">{dataError}</Alert>}

                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="rounded-full bg-white px-4"
                    isLoading={isExportingPdf}
                    onClick={() => void handleExportPdf()}
                    leftIcon={
                      <Printer className="h-3.5 w-3.5 text-[#174C38]" />
                    }
                  >
                    Unduh Laporan PDF
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="rounded-full bg-white px-4"
                    isLoading={isExportingCsv}
                    onClick={() => void handleExportCsv()}
                    leftIcon={
                      <Download className="h-3.5 w-3.5 text-[#174C38]" />
                    }
                  >
                    Ekspor Riwayat (CSV)
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="rounded-full border-[#F3C5C4] text-[#B91C1C] hover:bg-[#FEF2F2] px-4"
                    onClick={() => setResetCacheConfirmOpen(true)}
                    leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
                  >
                    Reset Cache Lokal
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {activeCategory === 'app' && (
            <Card>
              <CardHeader
                title="Tampilan & Aplikasi (PWA)"
                description="Pasang PANENPULSE ke layar utama perangkat atau aktifkan mode hemat baterai."
              />
              <div className="space-y-3">
                {pwaMessage && <Alert tone="info">{pwaMessage}</Alert>}

                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6E8E3] bg-[#F6F7F4] px-4 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Smartphone className="h-4 w-4 shrink-0 text-[#174C38]" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#18231D]">
                        Aplikasi Perangkat (PWA)
                      </p>
                      <p className="text-[11px] text-[#5E6D64]">
                        {isInstalledPwa
                          ? 'PANENPULSE sudah terpasang di perangkat ini.'
                          : 'Akses lebih cepat langsung dari layar utama.'}
                      </p>
                    </div>
                  </div>
                  {isInstalledPwa ? (
                    <Badge tone="healthy">Terpasang</Badge>
                  ) : (
                    <Button
                      type="button"
                      size="sm"
                      className="rounded-full px-4 shrink-0"
                      onClick={() => void handleInstallPwa()}
                    >
                      Pasang App
                    </Button>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#E6E8E3] bg-[#F6F7F4] px-4 py-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Sparkles className="h-4 w-4 shrink-0 text-[#1D9A5C]" />
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#18231D]">
                        Mode Hemat Baterai / Kurangi Animasi
                      </p>
                      <p className="text-[11px] text-[#5E6D64]">
                        Meminimalkan transisi & animasi untuk perangkat ringan.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={prefs.reducedMotion}
                    aria-label="Aktifkan mode hemat baterai / kurangi animasi"
                    onClick={() =>
                      updatePreference(
                        { reducedMotion: !prefs.reducedMotion },
                        !prefs.reducedMotion
                          ? 'Mode hemat baterai / kurangi animasi diaktifkan.'
                          : 'Animasi penuh diaktifkan kembali.'
                      )
                    }
                    className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
                      prefs.reducedMotion ? 'bg-[#174C38]' : 'bg-[#CBD5CE]'
                    }`}
                  >
                    <span
                      className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform ${
                        prefs.reducedMotion ? 'translate-x-5.5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </Card>
          )}

          {activeCategory === 'guide' && (
            <Card>
              <CardHeader
                title="Cara Menggunakan PANENPULSE"
                description="Ikuti 5 langkah singkat berikut untuk memantau kesehatan daun tomat dan kebun Anda secara optimal."
                action={
                  <Link to="/dashboard?tour=1">
                    <Button
                      size="sm"
                      className="rounded-full px-4"
                      leftIcon={<Compass className="h-3.5 w-3.5 text-[#B8E986]" />}
                    >
                      Mulai Tour Dashboard
                    </Button>
                  </Link>
                }
              />
              <div className="space-y-3">
                {USAGE_GUIDE_STEPS.map((item) => (
                  <div
                    key={item.step}
                    className="rounded-2xl border border-[#E6E8E3] bg-[#F7FAF6] p-4 transition-colors hover:border-[#C5D5C4] hover:bg-white"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#174C38] font-display text-xs font-bold text-[#B8E986] tabular-nums">
                        {item.step}
                      </span>
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display text-sm font-semibold text-[#18231D]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[#5E6D64]">
                          {item.description}
                        </p>
                        <Link
                          to={item.to}
                          className="mt-2.5 inline-flex items-center gap-1 text-xs font-semibold text-[#174C38] hover:underline"
                        >
                          {item.actionLabel}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}

                <div className="rounded-2xl border border-[#BFE4CE] bg-[#ECFDF5] p-4">
                  <p className="text-xs font-semibold text-[#14532D]">
                    Tips Agar Hasil Scan Daun Paling Akurat
                  </p>
                  <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs leading-relaxed text-[#166534]">
                    <li>
                      Jaga jarak kamera sekitar <strong>15–25 cm</strong>{' '}
                      sehingga satu helai daun mengisi sebagian besar bingkai.
                    </li>
                    <li>
                      Gunakan cahaya alami yang merata dan hindari memotret
                      melawan arah matahari langsung (<em>backlight</em>).
                    </li>
                    <li>
                      Fokuskan pada daun yang memiliki bercak atau perubahan
                      warna paling jelas agar model mudah mengenali gejalanya.
                    </li>
                  </ul>
                </div>
              </div>
            </Card>
          )}

          {activeCategory === 'help' && (
            <Card>
              <CardHeader
                title="Bantuan & Tentang PANENPULSE"
                description="Akses panduan perawatan kebun, referensi penyakit, dan informasi aplikasi."
              />
              <div className="space-y-3">
                <div className="grid gap-2 sm:grid-cols-2">
                  <Link
                    to="/education"
                    className="flex items-center justify-between rounded-2xl border border-[#E6E8E3] bg-[#F7FAF6] px-3.5 py-2.5 text-xs font-semibold text-[#18231D] hover:border-[#174C38]/35 hover:bg-white transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <GraduationCap className="h-4 w-4 text-[#1D9A5C]" />
                      Edukasi Kebun
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#718078]" />
                  </Link>
                  <Link
                    to="/diseases"
                    className="flex items-center justify-between rounded-2xl border border-[#E6E8E3] bg-[#F7FAF6] px-3.5 py-2.5 text-xs font-semibold text-[#18231D] hover:border-[#174C38]/35 hover:bg-white transition-colors"
                  >
                    <span className="inline-flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-[#1D9A5C]" />
                      Info 6 Penyakit Daun
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#718078]" />
                  </Link>
                </div>

                <div className="rounded-2xl bg-[#F6F7F4] p-3.5 text-[11px] leading-relaxed text-[#5E6D64]">
                  <p className="font-semibold text-[#18231D]">
                    PANENPULSE v1.0.0 · Grow Smarter. Harvest Better.
                  </p>
                  <p className="mt-1">
                    Hasil analisis AI merupakan alat bantu skrining awal untuk
                    membantu petani mengenali gejala penyakit daun tomat lebih
                    dini. Selalu padukan dengan pengamatan langsung di lapangan
                    atau konsultasi penyuluh pertanian setempat.
                  </p>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Confirm Dialogs */}
      <ConfirmDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={() => {
          setLogoutConfirmOpen(false);
          navigate('/', { replace: true });
          void signOut();
        }}
        title="Yakin ingin Logout?"
        subtitle="Keluar dari Akun"
        description={
          user?.email
            ? `Anda akan keluar dari akun ${user.email} pada perangkat ini.`
            : 'Sesi akun Anda akan diakhiri dari perangkat ini.'
        }
        confirmLabel="Ya, Logout"
        icon={<LogOut className="h-5 w-5" />}
      />

      <ConfirmDialog
        open={clearRememberConfirmOpen}
        onClose={() => setClearRememberConfirmOpen(false)}
        onConfirm={handleClearRememberedLogin}
        title="Hapus Login Tersimpan?"
        subtitle="Keamanan Perangkat"
        description='Email dan kata sandi terenkripsi yang disimpan oleh fitur "Ingat Saya" akan dihapus dari browser ini. Anda perlu mengetik ulang saat login berikutnya.'
        confirmLabel="Ya, Hapus dari Perangkat"
      />

      <ConfirmDialog
        open={resetCacheConfirmOpen}
        onClose={() => setResetCacheConfirmOpen(false)}
        onConfirm={handleResetLocalCache}
        title="Reset Cache Lokal?"
        subtitle="Segarkan Data Lokal"
        description="Cache koordinat lokasi GPS dan preferensi lokal (sumber cuaca, ambang kelembapan, dan mode hemat animasi) akan dikembalikan ke setelan awal. Data kebun dan riwayat di akun Supabase Anda tetap aman."
        confirmLabel="Ya, Reset Cache"
      />
    </AppShell>
  );
}
