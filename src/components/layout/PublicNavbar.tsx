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
        <div className="flex h-15 items-center justify-between rounded-full bg-white/95 px-4 sm:px-5 shadow-[0_4px_20px_rgba(16,35,26,0.06)] backdrop-blur-xs">
          <BrandLogo to="/" />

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
                <Link to="/diagnosis">
                  <Button
                    size="sm"
                    className="rounded-full px-4.5 bg-[#10241A] hover:bg-[#174C38]"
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
