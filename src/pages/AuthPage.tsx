import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Circle, Eye, EyeOff } from 'lucide-react';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { useAuth } from '@/hooks/useAuth';
import { isSupabaseConfigured, supabase } from '@/services/supabase';

export type AuthMode = 'login' | 'register' | 'forgot';

export function AuthPage({ mode }: { mode: AuthMode }) {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    fullName?: string;
    email?: string;
    password?: string;
  }>({});

  useEffect(() => {
    setShowPassword(false);
    setFieldErrors({});
    setErrorMsg(null);
    setSuccessMsg(null);
  }, [mode]);

  useEffect(() => {
    if (!isLoading && user && mode !== 'forgot') {
      navigate('/dashboard', { replace: true });
    }
  }, [user, isLoading, mode, navigate]);

  const passwordChecks = [
    { id: 'length', label: 'Minimal 8 karakter', met: password.length >= 8 },
    {
      id: 'case',
      label: 'Huruf Besar & Kecil',
      met: /[A-Z]/.test(password) && /[a-z]/.test(password),
    },
    { id: 'number', label: 'Angka', met: /\d/.test(password) },
    { id: 'symbol', label: 'Simbol (@, #, !)', met: /[^A-Za-z0-9]/.test(password) },
  ];
  const isRegisterPasswordValid = passwordChecks.every((item) => item.met);

  const title =
    mode === 'login'
      ? 'Masuk ke PANENPULSE'
      : mode === 'register'
        ? 'Daftar Akun Petani'
        : 'Reset Kata Sandi';

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const nextErrors: {
      fullName?: string;
      email?: string;
      password?: string;
    } = {};

    if (mode === 'register' && !fullName.trim()) {
      nextErrors.fullName = 'Nama lengkap belum diisi.';
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      nextErrors.email = 'Email belum diisi.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Format email belum valid.';
    }

    if (mode === 'login') {
      if (!password) {
        nextErrors.password = 'Kata sandi belum diisi.';
      } else if (password.length < 6) {
        nextErrors.password = 'Kata sandi minimal 6 karakter.';
      }
    } else if (mode === 'register') {
      if (!password) {
        nextErrors.password = 'Kata sandi belum diisi.';
      } else if (!isRegisterPasswordValid) {
        nextErrors.password =
          'Kata sandi belum memenuhi semua persyaratan di bawah.';
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }
    setFieldErrors({});

    if (!supabase || !isSupabaseConfigured) {
      setErrorMsg(
        'Layanan autentikasi Supabase belum dikonfigurasi pada environment (.env). Anda tetap dapat menjelajahi fitur publik.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      if (mode === 'login') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        navigate('/dashboard');
      } else if (mode === 'register') {
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() },
          },
        });
        if (error) throw error;
        setSuccessMsg(
          'Pendaftaran berhasil. Silakan periksa email Anda untuk verifikasi akun sebelum masuk.'
        );
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          {
            redirectTo: `${window.location.origin}/login`,
          }
        );
        if (error) throw error;
        setSuccessMsg(
          'Tautan pemulihan kata sandi telah dikirim jika email terdaftar.'
        );
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Terjadi kesalahan autentikasi.';
      setErrorMsg(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F5] px-4 py-10 sm:px-6 flex flex-col items-center justify-center">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <BrandLogo to="/" />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#718078] hover:text-[#18231D]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Beranda
          </Link>
        </div>

        <Card>
          <h1 className="font-display text-2xl font-semibold text-[#18231D]">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-[#718078]">
            {mode === 'login'
              ? 'Masuk untuk menyimpan riwayat diagnosis dan mengelola kebun.'
              : mode === 'register'
                ? 'Buat akun gratis untuk mencatat kondisi tanaman tomat Anda.'
                : 'Masukkan email terdaftar untuk menerima tautan reset sandi.'}
          </p>

          {!isSupabaseConfigured && (
            <Alert tone="warning" title="Supabase Belum Dikonfigurasi" className="mt-4">
              Variabel <code>VITE_SUPABASE_URL</code> dan{' '}
              <code>VITE_SUPABASE_ANON_KEY</code> belum diatur. Fitur akun
              memerlukan proyek Supabase aktif.
            </Alert>
          )}

          {errorMsg && (
            <Alert tone="danger" className="mt-4">
              {errorMsg}
            </Alert>
          )}

          {successMsg && (
            <Alert tone="healthy" className="mt-4">
              {successMsg}
            </Alert>
          )}

          <form noValidate onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <Input
                label="Nama Lengkap"
                type="text"
                required
                placeholder="Contoh: Budi Santoso"
                value={fullName}
                error={fieldErrors.fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  if (fieldErrors.fullName) {
                    setFieldErrors((prev) => ({ ...prev, fullName: undefined }));
                  }
                }}
              />
            )}

            <Input
              label="Email"
              type="email"
              required
              autoComplete="email"
              placeholder="nama@contoh.com"
              value={email}
              error={fieldErrors.email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
            />

            {mode !== 'forgot' && (
              <div>
                <Input
                  label="Kata Sandi"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={mode === 'register' ? 8 : 6}
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
                  placeholder={
                    mode === 'register'
                      ? 'Minimal 8 karakter'
                      : 'Minimal 6 karakter'
                  }
                  value={password}
                  error={fieldErrors.password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined }));
                    }
                  }}
                  rightElement={
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword
                          ? 'Sembunyikan kata sandi'
                          : 'Tampilkan kata sandi'
                      }
                      title={
                        showPassword
                          ? 'Sembunyikan kata sandi'
                          : 'Tampilkan kata sandi'
                      }
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-[#718078] hover:bg-[#EFF1EC] hover:text-[#18231D] transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  }
                />

                {mode === 'login' && (
                  <div className="mt-2 flex justify-end">
                    <Link
                      to="/forgot-password"
                      className="text-xs font-medium text-[#174C38] hover:underline"
                    >
                      Lupa kata sandi?
                    </Link>
                  </div>
                )}

                {mode === 'register' && (
                  <div className="mt-2.5 rounded-2xl border border-[#E6E8E3] bg-[#F7F8F5] px-3.5 py-2.5">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                      {passwordChecks.map((rule) => (
                        <div
                          key={rule.id}
                          className={`inline-flex items-center gap-1.5 text-xs transition-colors ${
                            rule.met
                              ? 'font-medium text-[#174C38]'
                              : 'text-[#718078]'
                          }`}
                        >
                          {rule.met ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#174C38]" />
                          ) : (
                            <Circle className="h-3.5 w-3.5 shrink-0 text-[#9AA49D]" />
                          )}
                          <span>{rule.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <Button
              type="submit"
              isLoading={isSubmitting}
              className="w-full"
              size="lg"
            >
              {mode === 'login'
                ? 'Masuk'
                : mode === 'register'
                  ? 'Daftar Sekarang'
                  : 'Kirim Tautan Reset'}
            </Button>
          </form>

          <div className="mt-6 flex flex-col gap-2 border-t border-[#E3E7DF] pt-4 text-center text-xs text-[#718078]">
            {mode === 'login' && (
              <p>
                Belum punya akun?{' '}
                <Link
                  to="/register"
                  className="font-semibold text-[#174C38] hover:underline"
                >
                  Daftar di sini
                </Link>
              </p>
            )}
            {mode === 'register' && (
              <p>
                Sudah punya akun?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-[#174C38] hover:underline"
                >
                  Masuk di sini
                </Link>
              </p>
            )}
            {mode === 'forgot' && (
              <Link
                to="/login"
                className="font-semibold text-[#174C38] hover:underline"
              >
                Kembali ke halaman masuk
              </Link>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
