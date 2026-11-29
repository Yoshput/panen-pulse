import { useState, type ReactNode } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutGrid,
  ScanLine,
  Sprout,
  CloudSun,
  History,
  BarChart3,
  BookOpen,
  Settings,
  LogOut,
  User,
  PanelLeftOpen,
  PanelLeftClose,
  MoreHorizontal,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { ResponsiveModal } from '@/components/ui/ResponsiveModal';
import { cn } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutGrid;
}

const PRIMARY_NAV: NavItem[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { to: '/diagnosis', label: 'AI Diagnosis', icon: ScanLine },
  { to: '/farms', label: 'Kebun Saya', icon: Sprout },
  { to: '/weather', label: 'Cuaca', icon: CloudSun },
  { to: '/history', label: 'Riwayat', icon: History },
  { to: '/insights', label: 'Analitik', icon: BarChart3 },
  { to: '/diseases', label: 'Info Penyakit', icon: BookOpen },
];

export function AppShell({
  title,
  subtitle,
  headerRight,
  children,
}: {
  title: string;
  subtitle?: string;
  headerRight?: ReactNode;
  children: ReactNode;
}) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [expanded, setExpanded] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    setMobileMenuOpen(false);
    await signOut();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F3F4F1] text-[#18231D]">
      {/* Desktop iOS-style Slim Icon Rail */}
      <aside
        className={cn(
          'hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:flex-col border-r border-[#E6E8E3] bg-[#F8F9F7] transition-all duration-200 ease-out',
          expanded ? 'lg:w-[228px]' : 'lg:w-[76px]'
        )}
      >
        <div
          className={cn(
            'flex h-16 items-center px-4',
            expanded ? 'justify-between' : 'justify-center'
          )}
        >
          <BrandLogo to="/" compact={!expanded} />
          {expanded && (
            <button
              type="button"
              onClick={() => setExpanded(false)}
              aria-label="Perkecil navigasi"
              className="flex h-8 w-8 items-center justify-center rounded-xl text-[#718078] hover:bg-[#EFF1EC] hover:text-[#18231D] cursor-pointer"
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav
          aria-label="Navigasi Utama"
          className="flex-1 flex flex-col gap-1.5 px-3 py-3 overflow-y-auto"
        >
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={item.label}
                aria-label={item.label}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center rounded-[14px] transition-all duration-150',
                    expanded
                      ? 'gap-3 px-3 py-2.5 text-[13px] font-medium'
                      : 'h-11 w-11 mx-auto justify-center',
                    isActive
                      ? 'bg-[#18231D] text-white shadow-[0_2px_6px_rgba(24,35,29,0.16)]'
                      : 'text-[#718078] hover:bg-[#EAECE7] hover:text-[#18231D]'
                  )
                }
              >
                <Icon className="h-[19px] w-[19px] shrink-0" />
                {expanded && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-[#E6E8E3] px-3 py-3 space-y-1.5">
          {!expanded && (
            <button
              type="button"
              onClick={() => setExpanded(true)}
              title="Perluas navigasi"
              aria-label="Perluas navigasi"
              className="mx-auto flex h-10 w-10 items-center justify-center rounded-[13px] text-[#718078] hover:bg-[#EAECE7] hover:text-[#18231D] cursor-pointer"
            >
              <PanelLeftOpen className="h-[18px] w-[18px]" />
            </button>
          )}

          <NavLink
            to="/settings"
            title="Pengaturan"
            aria-label="Pengaturan"
            className={({ isActive }) =>
              cn(
                'flex items-center rounded-[14px] transition-colors',
                expanded
                  ? 'gap-3 px-3 py-2.5 text-[13px] font-medium'
                  : 'h-11 w-11 mx-auto justify-center',
                isActive
                  ? 'bg-[#18231D] text-white'
                  : 'text-[#718078] hover:bg-[#EAECE7] hover:text-[#18231D]'
              )
            }
          >
            <Settings className="h-[19px] w-[19px] shrink-0" />
            {expanded && <span>Pengaturan</span>}
          </NavLink>

          {user ? (
            <button
              type="button"
              onClick={handleSignOut}
              title={`Keluar (${user.email ?? 'Akun'})`}
              aria-label="Keluar dari akun"
              className={cn(
                'flex items-center rounded-[14px] text-[#718078] hover:bg-[#EAECE7] hover:text-[#D65B58] transition-colors cursor-pointer',
                expanded
                  ? 'w-full gap-3 px-3 py-2.5 text-[13px] font-medium'
                  : 'h-11 w-11 mx-auto justify-center'
              )}
            >
              <LogOut className="h-[18px] w-[18px] shrink-0" />
              {expanded && <span className="truncate">Keluar</span>}
            </button>
          ) : (
            <Link
              to="/login"
              title="Masuk ke Akun"
              aria-label="Masuk ke Akun"
              className={cn(
                'flex items-center rounded-[14px] text-[#174C38] bg-[#EAECE7]/80 hover:bg-[#E1E5DD] transition-colors',
                expanded
                  ? 'gap-3 px-3 py-2.5 text-[13px] font-medium'
                  : 'h-11 w-11 mx-auto justify-center'
              )}
            >
              <User className="h-[18px] w-[18px] shrink-0" />
              {expanded && <span>Masuk</span>}
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#E6E8E3] bg-[#F8F9F7]/95 px-4 backdrop-blur-md lg:hidden">
        <BrandLogo to="/" />
        {!user ? (
          <Link
            to="/login"
            className="rounded-full bg-white border border-[#E6E8E3] px-3.5 py-1.5 text-xs font-medium text-[#18231D]"
          >
            Masuk
          </Link>
        ) : (
          <Link
            to="/settings"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white border border-[#E6E8E3] text-[#18231D]"
            aria-label="Pengaturan Akun"
          >
            <User className="h-4 w-4" />
          </Link>
        )}
      </header>

      {/* Main Canvas with smooth Framer Motion page entrance */}
      <div
        className={cn(
          'transition-all duration-200 ease-out',
          expanded ? 'lg:pl-[228px]' : 'lg:pl-[76px]'
        )}
      >
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="mx-auto max-w-[1440px] px-4 py-5 pb-24 sm:px-6 lg:px-8 lg:py-7 lg:pb-10"
        >
          <div className="mb-5 sm:mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="font-display text-2xl sm:text-[28px] font-semibold tracking-tight text-[#18231D]">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-0.5 text-xs sm:text-[13px] text-[#718078]">
                  {subtitle}
                </p>
              )}
            </div>
            {headerRight && (
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {headerRight}
              </div>
            )}
          </div>

          {children}
        </motion.main>
      </div>

      {/* Mobile Dedicated iOS Dock Navigation (Central Elevated Scan Action + Sheet Menu) */}
      <nav
        aria-label="Navigasi Mobile"
        className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-around border-t border-[#E6E8E3] bg-white/95 px-2 py-1.5 backdrop-blur-md lg:hidden"
      >
        <NavLink
          to="/dashboard"
          className={({ isActive }) =>
            cn(
              'flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-medium',
              isActive ? 'text-[#174C38]' : 'text-[#718078]'
            )
          }
        >
          <LayoutGrid className="h-5 w-5" />
          <span>Beranda</span>
        </NavLink>

        <NavLink
          to="/weather"
          className={({ isActive }) =>
            cn(
              'flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-medium',
              isActive ? 'text-[#174C38]' : 'text-[#718078]'
            )
          }
        >
          <CloudSun className="h-5 w-5" />
          <span>Cuaca</span>
        </NavLink>

        {/* Central Forest Green Primary Scan Button */}
        <NavLink
          to="/diagnosis"
          aria-label="AI Diagnosis"
          className={({ isActive }) =>
            cn(
              'flex -mt-4 h-12 w-12 items-center justify-center rounded-2xl shadow-[0_6px_16px_rgba(23,76,56,0.28)] transition-transform active:scale-95',
              isActive
                ? 'bg-[#1D9A5C] text-white'
                : 'bg-[#174C38] text-white'
            )
          }
        >
          <ScanLine className="h-5 w-5" />
        </NavLink>

        <NavLink
          to="/history"
          className={({ isActive }) =>
            cn(
              'flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-medium',
              isActive ? 'text-[#174C38]' : 'text-[#718078]'
            )
          }
        >
          <History className="h-5 w-5" />
          <span>Riwayat</span>
        </NavLink>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex min-h-[44px] min-w-[56px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[11px] font-medium text-[#718078] cursor-pointer"
        >
          <MoreHorizontal className="h-5 w-5" />
          <span>Lainnya</span>
        </button>
      </nav>

      {/* Mobile iOS Bottom Sheet for Additional Modules */}
      <ResponsiveModal
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        title="Menu PANENPULSE"
        subtitle="Akses modul kebun, analitik, panduan penyakit, dan pengaturan."
      >
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { to: '/farms', label: 'Kebun Saya', icon: Sprout },
            { to: '/insights', label: 'Analitik', icon: BarChart3 },
            { to: '/diseases', label: 'Info Penyakit', icon: BookOpen },
            { to: '/settings', label: 'Pengaturan', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 rounded-2xl bg-[#F6F7F4] px-4 py-3.5 text-sm font-medium text-[#18231D] active:bg-[#EAECE7]"
              >
                <Icon className="h-4 w-4 text-[#174C38]" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="mt-4 border-t border-[#E6E8E3] pt-4">
          {user ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#D65B58]/30 bg-[#D65B58]/8 py-2.5 text-xs font-semibold text-[#A83835] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Keluar ({user.email})
            </button>
          ) : (
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#174C38] py-3 text-xs font-semibold text-white"
            >
              <User className="h-4 w-4" />
              Masuk / Daftar Akun Petani
            </Link>
          )}
        </div>
      </ResponsiveModal>
    </div>
  );
}
