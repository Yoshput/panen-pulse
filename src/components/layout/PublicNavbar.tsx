import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

export function PublicNavbar({ className }: { className?: string }) {
  const { user } = useAuth();

  return (
    <header className={cn('sticky top-0 z-40 pt-3', className)}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 sm:h-15 items-center justify-between gap-2 rounded-full border border-white/75 bg-white/78 px-3.5 sm:px-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_10px_30px_-8px_rgba(16,36,26,0.12)] backdrop-blur-xl">
          <BrandLogo to="/" className="shrink-0" />

          <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#5E6D64]">
            <a
              href="#solusi"
              className="hover:text-[#18231D] transition-colors"
            >
              Solusi
            </a>
            <a
              href="#cara-kerja"
              className="hover:text-[#18231D] transition-colors"
            >
              Cara Kerja
            </a>
            <Link
              to="/diseases"
              className="hover:text-[#18231D] transition-colors"
            >
              Info Penyakit
            </Link>
            <Link
              to="/education"
              className="hover:text-[#18231D] transition-colors"
            >
              Edukasi
            </Link>
            <Link
              to="/weather"
              className="hover:text-[#18231D] transition-colors"
            >
              Cuaca
            </Link>
            <Link
              to="/dashboard"
              className="hover:text-[#18231D] transition-colors"
            >
              Dashboard
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <Link to="/dashboard">
                <Button
                  size="sm"
                  className="rounded-full px-4 bg-[#10241A] hover:bg-[#174C38]"
                  rightIcon={
                    <ArrowUpRight className="h-3.5 w-3.5 text-[#B8E986]" />
                  }
                >
                  Dashboard
                </Button>
              </Link>
            ) : (
              <>
                <Link to="/login" className="hidden sm:inline-flex">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="rounded-full px-4"
                  >
                    Masuk
                  </Button>
                </Link>
                <Link to="/diagnosis" className="shrink-0">
                  <Button
                    size="sm"
                    className="whitespace-nowrap rounded-full px-3.5 sm:px-4.5 bg-[#10241A] hover:bg-[#174C38] text-xs sm:text-[13px]"
                    rightIcon={
                      <ArrowUpRight className="h-3.5 w-3.5 text-[#B8E986]" />
                    }
                  >
                    Mulai Diagnosis
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
