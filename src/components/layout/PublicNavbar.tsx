import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/hooks/useAuth';

export function PublicNavbar() {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E8E3] bg-[#F3F4F1]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo to="/" />

        <nav className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[#718078]">
          <a href="#cara-kerja" className="hover:text-[#18231D] transition-colors">
            Cara Kerja
          </a>
          <Link to="/diseases" className="hover:text-[#18231D] transition-colors">
            Info Penyakit
          </Link>
          <Link to="/weather" className="hover:text-[#18231D] transition-colors">
            Cuaca
          </Link>
          <Link to="/dashboard" className="hover:text-[#18231D] transition-colors">
            Dashboard
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <Link to="/dashboard">
              <Button
                size="sm"
                className="rounded-full px-4"
                rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
              >
                Dashboard
              </Button>
            </Link>
          ) : (
            <>
              <Link to="/login" className="hidden sm:inline-flex">
                <Button variant="ghost" size="sm" className="rounded-full px-4">
                  Masuk
                </Button>
              </Link>
              <Link to="/diagnosis">
                <Button
                  size="sm"
                  className="rounded-full px-4"
                  rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
                >
                  Mulai Diagnosis
                </Button>
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
