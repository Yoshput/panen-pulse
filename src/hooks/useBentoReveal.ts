import { useEffect, type RefObject } from 'react';
import gsap from 'gsap';

/**
 * Animates elements matching `[data-bento]` and `[data-bar]` smoothly on mount
 * using GSAP expo easing while honoring `prefers-reduced-motion`.
 */
export function useBentoReveal(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      (window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
        document.documentElement.dataset.reduceMotion === 'true');
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const items = root.querySelectorAll('[data-bento]');
      if (items.length > 0) {
        gsap.fromTo(
          items,
          { opacity: 0, y: 18, scale: 0.985 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.58,
            stagger: 0.045,
            ease: 'expo.out',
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
            duration: 0.6,
            stagger: 0.025,
            ease: 'expo.out',
            clearProps: 'transform',
          }
        );
      }
    }, root);

    return () => ctx.revert();
  }, [containerRef]);
}
