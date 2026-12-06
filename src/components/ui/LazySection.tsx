import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface LazySectionProps {
  children: ReactNode;
  id?: string;
  className?: string;
  minHeight?: string;
  rootMargin?: string;
  fallback?: ReactNode;
  onReveal?: () => void;
}

/**
 * Defers mounting heavy below-the-fold sections and lazy chunks until the user scrolls near them,
 * keeping initial page load lightweight while preserving anchor IDs and smooth reveal transitions.
 */
export function LazySection({
  children,
  id,
  className,
  minHeight = '320px',
  rootMargin = '220px 0px',
  fallback,
  onReveal,
}: LazySectionProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [shouldRender, setShouldRender] = useState(() => {
    if (typeof window === 'undefined') return true;
    if (id && window.location.hash === `#${id}`) return true;
    return false;
  });
  const [isEntered, setIsEntered] = useState(shouldRender);

  useEffect(() => {
    if (shouldRender) return;
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldRender(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldRender(true);
          observer.disconnect();
        }
      },
      { rootMargin, threshold: 0.01 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldRender, rootMargin]);

  useEffect(() => {
    if (!shouldRender) return;
    const raf = window.requestAnimationFrame(() => {
      setIsEntered(true);
      onReveal?.();
    });
    return () => window.cancelAnimationFrame(raf);
  }, [shouldRender, onReveal]);

  return (
    <div
      ref={hostRef}
      id={id}
      style={!shouldRender ? { minHeight } : undefined}
      className={cn(className)}
    >
      {shouldRender ? (
        <div
          className={cn(
            'transition-all duration-500 ease-out',
            isEntered ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3'
          )}
        >
          {children}
        </div>
      ) : (
        fallback ?? (
          <div
            aria-hidden="true"
            className="mx-auto flex h-full max-w-7xl items-center justify-center px-4 py-16 sm:px-6 lg:px-8"
          >
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#174C38]/30 border-t-[#174C38]" />
          </div>
        )
      )}
    </div>
  );
}
