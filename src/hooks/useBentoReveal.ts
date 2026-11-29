import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';

/**
 * Animates elements matching `[data-bento]` smoothly on mount while honoring
 * `prefers-reduced-motion`.
 */
export function useBentoReveal(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const items = root.querySelectorAll('[data-bento]');
      if (items.length > 0) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 12 },
          {
            opacity: 1,
            y: 0,
            duration: 0.42,
            stagger: 0.05,
            ease: 'power2.out',
            clearProps: 'transform',
          }
        );
      }

      const bars = root.querySelectorAll('[data-bar]');
      if (bars.length > 0) {
        gsap.fromTo(
          bars,
          { scaleY: 0, transformOrigin: 'bottom center' },
          {
            scaleY: 1,
            duration: 0.45,
            stagger: 0.02,
            ease: 'power2.out',
            clearProps: 'transform',
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [containerRef]);
}
