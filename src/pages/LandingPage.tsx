import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrollToPlugin } from 'gsap/ScrollToPlugin';
import { SplitText } from 'gsap/SplitText';
import {
  ArrowUpRight,
  Cpu,
  CloudSun,
  ShieldCheck,
  ScanLine,
  BookOpen,
  Box,
  Sprout,
  AlertTriangle,
  ShieldAlert,
  CheckCircle2,
  ChevronDown,
} from 'lucide-react';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconTile, type IconTone } from '@/components/ui/IconTile';
import { TOMATO_DISEASE_CLASSES } from '@/types/domain';
import { DISEASE_GUIDES } from '@/data/diseases';

gsap.registerPlugin(ScrollTrigger, ScrollToPlugin, SplitText);

const TomatoFarm3DScene = lazy(() =>
  import('@/components/three/TomatoFarm3DScene').then((mod) => ({
    default: mod.TomatoFarm3DScene,
  }))
);

const HOW_IT_WORKS: Array<{
  step: string;
  title: string;
  description: string;
  detail: string;
  icon: typeof ScanLine;
  tone: IconTone;
}> = [
  {
    step: '01',
    title: 'Ambil atau Unggah Foto Daun',
    description:
      'Foto permukaan daun tomat langsung dari kamera ponsel di kebun atau unggah berkas JPEG, PNG, maupun WebP.',
    detail: 'Validasi ukuran & resolusi otomatis sebelum pemrosesan',
    icon: ScanLine,
    tone: 'emerald',
  },
  {
    step: '02',
    title: 'Analisis ONNX di Perangkat',
    description:
      'Model MobileNetV3Small menormalisasi citra 224×224 RGB dan menjalankan inferensi langsung di browser via WebGPU atau WASM.',
    detail: 'Deteksi keyakinan rendah untuk mencegah tebakan semu',
    icon: Cpu,
    tone: 'indigo',
  },
  {
    step: '03',
    title: 'Pantau Cuaca & Riwayat Kebun',
    description:
      'Padukan hasil skrining visual dengan observasi cuaca Open-Meteo & BMKG serta catat perkembangan tiap blok kebun di Supabase.',
    detail: 'Data kebun terlindungi per akun dengan Row Level Security',
    icon: CloudSun,
    tone: 'sky',
  },
];

export function LandingPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const navbarWrapRef = useRef<HTMLDivElement>(null);
  const heroStageRef = useRef<HTMLDivElement>(null);
  const morphFrameRef = useRef<HTMLDivElement>(null);
  const heroLayerRef = useRef<HTMLDivElement>(null);
  const heroImgRef = useRef<HTMLImageElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const heroHeadingRef = useRef<HTMLHeadingElement>(null);
  const heroLeadRef = useRef<HTMLParagraphElement>(null);
  const heroActionsRef = useRef<HTMLDivElement>(null);
  const heroDecorRef = useRef<HTMLDivElement>(null);
  const heroReticleRef = useRef<HTMLDivElement>(null);
  const heroScanBeamRef = useRef<HTMLDivElement>(null);
  const threeLayerRef = useRef<HTMLDivElement>(null);
  const stepsListRef = useRef<HTMLDivElement>(null);
  const stepsBeamRef = useRef<HTMLDivElement>(null);
  const [mount3D, setMount3D] = useState(false);
  const [is3DActive, setIs3DActive] = useState(false);

  // Defer heavy Three.js WebGL initialization until browser idle or first scroll interaction
  useEffect(() => {
    let triggered = false;
    const activate = () => {
      if (triggered) return;
      triggered = true;
      setMount3D(true);
    };

    const timer = window.setTimeout(activate, 350);
    window.addEventListener('scroll', activate, { passive: true, once: true });
    window.addEventListener('wheel', activate, { passive: true, once: true });
    window.addEventListener('touchstart', activate, {
      passive: true,
      once: true,
    });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', activate);
      window.removeEventListener('wheel', activate);
      window.removeEventListener('touchstart', activate);
    };
  }, []);

  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const splits: SplitText[] = [];
    const magneticCleanups: Array<() => void> = [];

    // Smooth GSAP ScrollToPlugin handler for all in-page hash links (#simulasi-3d, #solusi, #cara-kerja)
    const onAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement | null)?.closest('a[href^="#"]');
      if (!target) return;
      const hash = target.getAttribute('href');
      if (!hash || hash === '#') return;
      const dest = document.querySelector<HTMLElement>(hash);
      if (!dest) return;
      e.preventDefault();
      gsap.to(window, {
        scrollTo: { y: dest, autoKill: true },
        duration: prefersReduced ? 0.2 : 1.15,
        ease: 'power3.inOut',
      });
    };
    root.addEventListener('click', onAnchorClick);

    const getInitialClip = () => {
      const cw = document.documentElement.clientWidth;
      const pad = cw >= 1024 ? 32 : cw >= 640 ? 24 : 16;
      const boxW = Math.min(cw, 1280) - pad * 2;
      const side = Math.max(16, (cw - boxW) / 2);
      const radius = cw >= 640 ? 36 : 28;
      return `inset(84px ${side}px 24px ${side}px round ${radius}px)`;
    };

    let navHidden = false;
    const syncNavbarVisibility = (shouldHide: boolean) => {
      if (navHidden === shouldHide || !navbarWrapRef.current) return;
      navHidden = shouldHide;
      gsap.to(navbarWrapRef.current, {
        yPercent: shouldHide ? -130 : 0,
        opacity: shouldHide ? 0 : 1,
        duration: 0.32,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    };

    const ctx = gsap.context(() => {
      // 1. Top Scroll Reading Progress Beam
      if (progressBarRef.current) {
        gsap.fromTo(
          progressBarRef.current,
          { scaleX: 0 },
          {
            scaleX: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 0.15,
            },
          }
        );
      }

      // 2. Hero Entrance Choreography (Eyebrow + SplitText Words + CTAs + Botanical HUD + Canopy Reticle)
      if (!prefersReduced && heroHeadingRef.current) {
        const heroSplit = SplitText.create(heroHeadingRef.current, {
          type: 'words',
          mask: 'words',
        });
        heroSplit.masks.forEach((mask) => {
          const el = mask as HTMLElement;
          el.style.paddingBottom = '0.18em';
          el.style.marginBottom = '-0.18em';
        });
        splits.push(heroSplit);

        const introTl = gsap.timeline({ defaults: { ease: 'expo.out' } });
        introTl.fromTo(
          heroSplit.words,
          { yPercent: 115, opacity: 0 },
          {
            yPercent: 0,
            opacity: 1,
            duration: 0.9,
            stagger: 0.055,
            onComplete: () => heroSplit.revert(),
          },
          0.08
        );
        if (heroLeadRef.current) {
          introTl.fromTo(
            heroLeadRef.current,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, duration: 0.75 },
            0.34
          );
        }
        if (heroActionsRef.current) {
          introTl.fromTo(
            heroActionsRef.current.children,
            { opacity: 0, y: 16, scale: 0.96 },
            { opacity: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.08 },
            0.44
          );
        }
        if (heroDecorRef.current) {
          introTl.fromTo(
            heroDecorRef.current,
            { opacity: 0, scale: 0.96 },
            { opacity: 1, scale: 1, duration: 0.9 },
            0.5
          );
        }

        // Continuous optical laser scanline over canopy reticle
        if (heroScanBeamRef.current) {
          gsap.fromTo(
            heroScanBeamRef.current,
            { y: 0, opacity: 0.35 },
            {
              y: 108,
              opacity: 0.95,
              duration: 2.2,
              repeat: -1,
              yoyo: true,
              ease: 'sine.inOut',
            }
          );
        }

        // Subtle tactile parallax on upper-right canopy reticle when moving cursor inside Hero
        if (heroLayerRef.current && heroReticleRef.current) {
          const rxTo = gsap.quickTo(heroReticleRef.current, 'x', {
            duration: 0.7,
            ease: 'power3.out',
          });
          const ryTo = gsap.quickTo(heroReticleRef.current, 'y', {
            duration: 0.7,
            ease: 'power3.out',
          });
          const onHeroMove = (e: MouseEvent) => {
            const rect = heroLayerRef.current?.getBoundingClientRect();
            if (!rect) return;
            const nx = (e.clientX - rect.left) / rect.width - 0.5;
            const ny = (e.clientY - rect.top) / rect.height - 0.5;
            rxTo(nx * -18);
            ryTo(ny * -14);
          };
          const onHeroLeave = () => {
            rxTo(0);
            ryTo(0);
          };
          const heroEl = heroLayerRef.current;
          heroEl.addEventListener('mousemove', onHeroMove);
          heroEl.addEventListener('mouseleave', onHeroLeave);
          magneticCleanups.push(() => {
            heroEl.removeEventListener('mousemove', onHeroMove);
            heroEl.removeEventListener('mouseleave', onHeroLeave);
          });
        }
      }

      // 3. Halter /beef Scroll Choreography: Hero Zoom-In -> Full-Screen 3D Fade-In
      if (
        heroStageRef.current &&
        morphFrameRef.current &&
        heroLayerRef.current &&
        heroImgRef.current &&
        heroContentRef.current &&
        threeLayerRef.current
      ) {
        gsap.set(morphFrameRef.current, { clipPath: getInitialClip() });
        gsap.set(heroImgRef.current, { scale: 1.03 });
        gsap.set(threeLayerRef.current, { opacity: 0, scale: 1.05 });

        let prev3DActive = false;
        const set3DActiveSafe = (next: boolean) => {
          if (prev3DActive === next) return;
          prev3DActive = next;
          setIs3DActive(next);
        };

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: heroStageRef.current,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.22,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              const p = self.progress;
              if (heroLayerRef.current) {
                heroLayerRef.current.style.pointerEvents =
                  p > 0.52 ? 'none' : 'auto';
              }
              const stageBottom =
                heroStageRef.current?.getBoundingClientRect().bottom ?? 9999;
              const exitedBelow = stageBottom <= window.innerHeight * 0.22;
              syncNavbarVisibility(p > 0.12 && !exitedBelow);
              set3DActiveSafe(p >= 0.22 && !exitedBelow);
            },
            onLeave: () => {
              syncNavbarVisibility(false);
              set3DActiveSafe(false);
            },
            onEnterBack: () => {
              syncNavbarVisibility(true);
              set3DActiveSafe(true);
            },
            onLeaveBack: () => {
              syncNavbarVisibility(false);
              set3DActiveSafe(false);
            },
          },
        });

        tl.fromTo(
          morphFrameRef.current,
          { clipPath: () => getInitialClip() },
          {
            clipPath: 'inset(0px 0px 0px 0px round 0px)',
            duration: 0.46,
            ease: 'power2.inOut',
          },
          0
        );

        tl.fromTo(
          heroImgRef.current,
          { scale: 1.03 },
          {
            scale: 1.68,
            duration: 0.64,
            ease: 'power2.in',
          },
          0
        );

        tl.fromTo(
          heroContentRef.current,
          { opacity: 1, y: 0, scale: 1 },
          {
            opacity: 0,
            y: -36,
            scale: 1.04,
            duration: 0.28,
            ease: 'power2.in',
          },
          0
        );

        if (heroDecorRef.current) {
          tl.fromTo(
            heroDecorRef.current,
            { opacity: 1, scale: 1 },
            {
              opacity: 0,
              scale: 1.08,
              duration: 0.24,
              ease: 'power2.in',
            },
            0
          );
        }

        tl.fromTo(
          heroLayerRef.current,
          { opacity: 1 },
          {
            opacity: 0,
            duration: 0.32,
            ease: 'power2.inOut',
          },
          0.36
        );

        tl.fromTo(
          threeLayerRef.current,
          { opacity: 0, scale: 1.05 },
          {
            opacity: 1,
            scale: 1,
            duration: 0.36,
            ease: 'power2.out',
          },
          0.34
        );

        tl.to({}, { duration: 0.3 }, 0.7);
      }

      if (!prefersReduced) {
        // 4. SplitText Masked Word Reveals on Section Headings
        const headings = gsap.utils.toArray<HTMLElement>('[data-gsap-heading]');
        headings.forEach((heading) => {
          const split = SplitText.create(heading, {
            type: 'words',
            mask: 'words',
          });
          split.masks.forEach((mask) => {
            const el = mask as HTMLElement;
            el.style.paddingBottom = '0.18em';
            el.style.marginBottom = '-0.18em';
          });
          splits.push(split);

          gsap.fromTo(
            split.words,
            { yPercent: 110, opacity: 0 },
            {
              yPercent: 0,
              opacity: 1,
              duration: 0.8,
              stagger: 0.04,
              ease: 'expo.out',
              onComplete: () => split.revert(),
              scrollTrigger: {
                trigger: heading,
                start: 'top 86%',
                once: true,
              },
            }
          );
        });

        // 5. Solution Pillar Cards + Checkmark Cascade
        const solusiCards = gsap.utils.toArray<HTMLElement>('[data-solusi-card]');
        if (solusiCards.length > 0) {
          gsap.fromTo(
            solusiCards,
            { opacity: 0, y: 40, scale: 0.97 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.85,
              stagger: 0.14,
              ease: 'expo.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: solusiCards[0],
                start: 'top 84%',
                once: true,
              },
            }
          );
        }

        const solusiChecks =
          gsap.utils.toArray<HTMLElement>('[data-solusi-check]');
        if (solusiChecks.length > 0) {
          gsap.fromTo(
            solusiChecks,
            { opacity: 0, x: -14 },
            {
              opacity: 1,
              x: 0,
              duration: 0.55,
              stagger: 0.06,
              ease: 'power2.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: solusiChecks[0],
                start: 'top 88%',
                once: true,
              },
            }
          );
        }

        // 6. How It Works: Live Scrubbed Vertical Pulse Beam + Step Card Illumination
        if (stepsListRef.current && stepsBeamRef.current) {
          gsap.fromTo(
            stepsBeamRef.current,
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: stepsListRef.current,
                start: 'top 72%',
                end: 'bottom 62%',
                scrub: 0.35,
              },
            }
          );
        }

        const stepCards = gsap.utils.toArray<HTMLElement>('[data-step-card]');
        stepCards.forEach((card) => {
          const numBadge = card.querySelector<HTMLElement>('[data-step-num]');
          gsap.fromTo(
            card,
            { opacity: 0, x: 28, scale: 0.98 },
            {
              opacity: 1,
              x: 0,
              scale: 1,
              duration: 0.75,
              ease: 'expo.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: card,
                start: 'top 84%',
                once: true,
              },
            }
          );

          if (numBadge) {
            gsap.fromTo(
              numBadge,
              { color: '#D0D7CE' },
              {
                color: '#174C38',
                duration: 0.4,
                scrollTrigger: {
                  trigger: card,
                  start: 'top 68%',
                  end: 'bottom 42%',
                  toggleActions: 'play reverse play reverse',
                },
              }
            );
          }
        });

        // 7. Staggered Grid Cascades (6 Tomato Classes & 4 Tech Stack Cards)
        const diseaseCards =
          gsap.utils.toArray<HTMLElement>('[data-disease-card]');
        if (diseaseCards.length > 0) {
          gsap.fromTo(
            diseaseCards,
            { opacity: 0, y: 32, scale: 0.97 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.75,
              stagger: 0.07,
              ease: 'expo.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: diseaseCards[0],
                start: 'top 86%',
                once: true,
              },
            }
          );
        }

        const techCards = gsap.utils.toArray<HTMLElement>('[data-tech-card]');
        if (techCards.length > 0) {
          gsap.fromTo(
            techCards,
            { opacity: 0, y: 30, scale: 0.97 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.75,
              stagger: 0.08,
              ease: 'expo.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: techCards[0],
                start: 'top 86%',
                once: true,
              },
            }
          );
        }

        // Generic reveal blocks
        const blocks = gsap.utils.toArray<HTMLElement>('[data-scroll-reveal]');
        blocks.forEach((el) => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 26 },
            {
              opacity: 1,
              y: 0,
              duration: 0.75,
              ease: 'expo.out',
              clearProps: 'transform',
              scrollTrigger: {
                trigger: el,
                start: 'top 86%',
                once: true,
              },
            }
          );
        });

        // 8. Tactile GSAP quickTo Magnetic Hover on Primary CTA Wrappers
        const magnetics = gsap.utils.toArray<HTMLElement>('[data-magnetic]');
        magnetics.forEach((el) => {
          const xTo = gsap.quickTo(el, 'x', {
            duration: 0.45,
            ease: 'power3.out',
          });
          const yTo = gsap.quickTo(el, 'y', {
            duration: 0.45,
            ease: 'power3.out',
          });

          const onMove = (e: MouseEvent) => {
            const rect = el.getBoundingClientRect();
            const relX = e.clientX - (rect.left + rect.width / 2);
            const relY = e.clientY - (rect.top + rect.height / 2);
            xTo(relX * 0.18);
            yTo(relY * 0.22);
          };
          const onLeave = () => {
            xTo(0);
            yTo(0);
          };

          el.addEventListener('mousemove', onMove);
          el.addEventListener('mouseleave', onLeave);
          magneticCleanups.push(() => {
            el.removeEventListener('mousemove', onMove);
            el.removeEventListener('mouseleave', onLeave);
          });
        });
      }
    }, root);

    return () => {
      root.removeEventListener('click', onAnchorClick);
      magneticCleanups.forEach((fn) => fn());
      splits.forEach((s) => s.revert());
      ctx.revert();
    };
  }, []);

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F3F4F1] text-[#18231D]">
      {/* GSAP Scrubbed Top Reading Progress Bar */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 z-[60] h-[2.5px] origin-left scale-x-0 bg-gradient-to-r from-[#174C38] via-[#269B68] to-[#B8E986]"
      />

      <div
        ref={navbarWrapRef}
        className="fixed top-0 inset-x-0 z-50 will-change-transform"
      >
        <PublicNavbar className="relative top-0 pt-3" />
      </div>

      {/* 1 & 2. Halter /beef Scroll Choreography: Hero Zoom-In -> Full-Screen 3D Fade-In */}
      <div ref={heroStageRef} className="relative h-[280vh]">
        <div
          id="simulasi-3d"
          aria-hidden="true"
          className="pointer-events-none absolute top-[148vh] left-0 h-px w-px"
        />

        <div className="sticky top-0 h-dvh w-full overflow-hidden bg-[#F3F4F1]">
          <div
            ref={morphFrameRef}
            className="relative h-full w-full overflow-hidden bg-[#0B1711] will-change-[clip-path]"
          >
            {/* Full-Screen 3D Tomato Farm Layer */}
            <div
              ref={threeLayerRef}
              className="absolute inset-0 z-10 opacity-0 will-change-[opacity,transform]"
            >
              {mount3D && (
                <Suspense fallback={<div className="h-full w-full bg-[#F1F3EE]" />}>
                  <TomatoFarm3DScene
                    inlineFullscreen
                    active={is3DActive}
                    allowFullscreen={false}
                    continueHref="#solusi"
                    className="h-full w-full rounded-none"
                  />
                </Suspense>
              )}
            </div>

            {/* Hero Layer */}
            <div
              ref={heroLayerRef}
              className="absolute inset-0 z-20 text-white will-change-[opacity]"
            >
              <img
                ref={heroImgRef}
                src="/images/tomato-greenhouse.jpg"
                alt="Tanaman tomat sehat di dalam rumah kaca"
                fetchPriority="high"
                decoding="async"
                className="pointer-events-none absolute inset-0 h-full w-full origin-[50%_52%] object-cover object-center will-change-transform"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09140E] via-[#0C1C14]/72 to-[#0C1C14]/28" />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#09140E]/90 via-[#0C1C14]/52 to-transparent" />

              {/* Ambient AR Botanical Canopy Reticle + Scroll-to-3D Cue */}
              <div
                ref={heroDecorRef}
                className="pointer-events-none absolute inset-0 z-10 mx-auto w-full max-w-7xl px-6 lg:px-14 will-change-[opacity,transform]"
              >
                {/* Optical Leaf-Scanning Reticle over Greenhouse Tomato Canopy */}
                <div
                  ref={heroReticleRef}
                  aria-hidden="true"
                  className="hidden lg:flex absolute right-[88px] top-30 flex-col items-end gap-2.5 will-change-transform"
                >
                  <div className="inline-flex items-center gap-2 rounded-full border border-white/18 bg-[#0A1811]/72 px-3 py-1 text-[11px] font-medium text-white/90 backdrop-blur-md">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#B8E986] opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#B8E986]" />
                    </span>
                    <span>Input Citra Daun · 224×224 RGB</span>
                  </div>

                  <div className="relative h-32 w-32 rounded-2xl border border-white/10 bg-[#0A1811]/18 backdrop-blur-[1px]">
                    <span className="absolute left-0 top-0 h-4 w-4 rounded-tl-md border-l-2 border-t-2 border-[#B8E986]/90" />
                    <span className="absolute right-0 top-0 h-4 w-4 rounded-tr-md border-r-2 border-t-2 border-[#B8E986]/90" />
                    <span className="absolute bottom-0 left-0 h-4 w-4 rounded-bl-md border-b-2 border-l-2 border-[#B8E986]/90" />
                    <span className="absolute bottom-0 right-0 h-4 w-4 rounded-br-md border-b-2 border-r-2 border-[#B8E986]/90" />

                    {/* Optical Crosshair */}
                    <div className="absolute left-1/2 top-1/2 h-4 w-px -translate-x-1/2 -translate-y-1/2 bg-white/40" />
                    <div className="absolute left-1/2 top-1/2 h-px w-4 -translate-x-1/2 -translate-y-1/2 bg-white/40" />

                    {/* Sweeping GSAP Laser Scanline */}
                    <div
                      ref={heroScanBeamRef}
                      className="absolute left-2.5 right-2.5 top-2.5 h-[1.5px] rounded-full bg-gradient-to-r from-transparent via-[#B8E986] to-transparent shadow-[0_0_12px_rgba(184,233,134,0.9)]"
                    />

                    <span className="absolute bottom-2 right-2.5 text-[9px] font-medium tracking-wider text-white/65">
                      ONNX · V3
                    </span>
                  </div>
                </div>

                {/* Subtle Bottom-Center Scroll Cue into 3D Greenhouse */}
                <div className="pointer-events-auto hidden xl:flex absolute bottom-10 left-1/2 -translate-x-1/2">
                  <a
                    href="#simulasi-3d"
                    className="group inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0A1811]/60 px-3.5 py-1.5 text-[11px] font-medium text-white/75 backdrop-blur-md transition-colors hover:border-white/30 hover:text-white"
                  >
                    <span>Gulir ke Kebun 3D</span>
                    <ChevronDown className="h-3.5 w-3.5 animate-bounce text-[#B8E986]" />
                  </a>
                </div>
              </div>

              <div className="relative z-10 mx-auto flex h-full w-full max-w-7xl flex-col justify-end px-4 pb-6 sm:px-6 lg:px-8">
                <div
                  ref={heroContentRef}
                  className="flex flex-col gap-8 px-6 pb-6 sm:px-10 sm:pb-10 lg:flex-row lg:items-end lg:justify-between lg:px-14 lg:pb-12 will-change-[opacity,transform]"
                >
                  <div className="max-w-2xl">
                    <h1
                      ref={heroHeadingRef}
                      className="font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[58px] lg:leading-[1.05]"
                    >
                      Understand Your Crops.{' '}
                      <span className="text-[#B8E986]">
                        Grow With Confidence.
                      </span>
                    </h1>

                    <p
                      ref={heroLeadRef}
                      className="mt-5 max-w-xl text-base sm:text-lg leading-relaxed text-white/80"
                    >
                      Skrining penyakit daun tomat langsung dari ponsel dan
                      pantau risiko cuaca kebun secara real-time—tanpa perangkat
                      keras tambahan maupun biaya server berbayar.
                    </p>

                    <div
                      ref={heroActionsRef}
                      className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center"
                    >
                      <div data-magnetic className="inline-block">
                        <Link to="/diagnosis">
                          <Button
                            size="lg"
                            className="w-full sm:w-auto rounded-full bg-[#B8E986] text-[#0C1C14] hover:bg-[#c8f29d] font-semibold px-7 shadow-none"
                            rightIcon={
                              <ArrowUpRight className="h-4 w-4 text-[#0C1C14]" />
                            }
                          >
                            Mulai Diagnosis
                          </Button>
                        </Link>
                      </div>
                      <div data-magnetic className="inline-block">
                        <a href="#cara-kerja">
                          <Button
                            variant="outline"
                            size="lg"
                            className="w-full sm:w-auto rounded-full border-white/30 bg-white/10 text-white hover:bg-white/18 backdrop-blur-md px-7"
                          >
                            Pelajari PANENPULSE
                          </Button>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Dual Operational Pillars */}
      <section
        id="solusi"
        className="border-t border-[#E4E7E0] bg-white py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#174C38]">
              Ekosistem Terpadu
            </p>
            <h2
              data-gsap-heading
              className="mt-2.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#18231D]"
            >
              Dua Pendekatan untuk Menjaga Produktivitas Kebun
            </h2>
            <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#5E6D64]">
              Menggabungkan pengenalan gejala visual daun di tingkat tanaman
              dengan kewaspadaan mikroklimat di tingkat lahan.
            </p>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {/* Pillar 1: Dark Forest Editorial Card */}
            <div
              data-solusi-card
              className="flex flex-col justify-between rounded-[28px] bg-[#10241A] p-7 sm:p-9 text-white transition-shadow duration-300 hover:shadow-[0_20px_50px_rgba(16,36,26,0.18)]"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-medium text-[#B8E986]">
                    <ScanLine className="h-3.5 w-3.5" />
                    Skrining Visual Daun
                  </span>
                  <span className="text-xs font-medium text-white/60">
                    MobileNetV3Small · ONNX
                  </span>
                </div>

                <h3 className="mt-6 font-display text-2xl sm:text-[28px] font-semibold leading-snug">
                  Deteksi Dini Gejala Daun Langsung dari Kamera Ponsel
                </h3>

                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-white/75">
                  Klasifikasi 6 kondisi daun tomat pada resolusi 224×224 RGB
                  tanpa mengunggah foto mentah ke server inferensi eksternal.
                </p>

                <ul className="mt-6 space-y-2.5 text-xs sm:text-sm text-white/85">
                  <li data-solusi-check className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B8E986]" />
                    <span>Eksekusi WebGPU cepat dengan fallback WASM</span>
                  </li>
                  <li data-solusi-check className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B8E986]" />
                    <span>Peringatan jujur saat keyakinan model rendah</span>
                  </li>
                  <li data-solusi-check className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#B8E986]" />
                    <span>Panduan pencegahan & penanganan awal terstruktur</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-white/12 flex items-center justify-between">
                <span className="text-xs text-white/65">
                  Siap digunakan di browser modern
                </span>
                <div data-magnetic className="inline-block">
                  <Link to="/diagnosis">
                    <Button
                      size="sm"
                      className="rounded-full bg-[#B8E986] text-[#0C1C14] hover:bg-[#c8f29d] font-semibold px-4.5"
                      rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
                    >
                      Buka AI Diagnosis
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Pillar 2: Warm Tactile Stone Card */}
            <div
              data-solusi-card
              className="flex flex-col justify-between rounded-[28px] border border-[#E2E6DE] bg-[#F5F7F3] p-7 sm:p-9 text-[#18231D] transition-shadow duration-300 hover:shadow-[0_20px_50px_rgba(16,36,26,0.08)]"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#E6F4EC] px-3.5 py-1 text-xs font-semibold text-[#174C38]">
                    <CloudSun className="h-3.5 w-3.5" />
                    Lingkungan & Catatan Kebun
                  </span>
                  <span className="text-xs font-medium text-[#718078]">
                    Open-Meteo · BMKG · Supabase
                  </span>
                </div>

                <h3 className="mt-6 font-display text-2xl sm:text-[28px] font-semibold leading-snug text-[#18231D]">
                  Antisipasi Risiko Jamur & Bakteri dari Data Cuaca Nyata
                </h3>

                <p className="mt-3 text-sm sm:text-[15px] leading-relaxed text-[#5E6D64]">
                  Kelembapan tinggi dan suhu lembap mempercepat penyebaran hawar
                  daun. Pantau kondisi aktual serta prakiraan jam-jaman untuk
                  setiap lokasi kebun Anda.
                </p>

                <ul className="mt-6 space-y-2.5 text-xs sm:text-sm text-[#18231D]">
                  <li data-solusi-check className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1D9A5C]" />
                    <span>Pemisahan tegas antara observasi & prakiraan cuaca</span>
                  </li>
                  <li data-solusi-check className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1D9A5C]" />
                    <span>Indikator kewaspadaan penyakit berbasis suhu & RH</span>
                  </li>
                  <li data-solusi-check className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1D9A5C]" />
                    <span>Manajemen multi-kebun dan riwayat skrining terpusat</span>
                  </li>
                </ul>
              </div>

              <div className="mt-8 pt-6 border-t border-[#DFE4DC] flex items-center justify-between">
                <span className="text-xs text-[#718078]">
                  Terintegrasi koordinat lokal & ADM4
                </span>
                <div data-magnetic className="inline-block">
                  <Link to="/weather">
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full bg-white px-4.5 font-semibold"
                      rightIcon={<ArrowUpRight className="h-3.5 w-3.5" />}
                    >
                      Pantau Cuaca
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Sticky Storytelling How It Works with GSAP Scrubbed Pulse Rail */}
      <section
        id="cara-kerja"
        className="border-t border-[#E4E7E0] bg-[#F3F4F1] py-16 sm:py-20 lg:py-24"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#174C38]">
                Cara Kerja Sistem
              </p>
              <h2
                data-gsap-heading
                className="mt-2.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#18231D]"
              >
                Dari Foto Daun ke Keputusan Lapangan yang Lebih Terarah
              </h2>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#5E6D64]">
                Alur tiga langkah yang dirancang agar ringkas digunakan langsung
                di tengah kebun, baik melalui ponsel maupun desktop.
              </p>
              <div className="mt-7">
                <div data-magnetic className="inline-block">
                  <Link to="/diagnosis">
                    <Button
                      className="rounded-full bg-[#10241A] hover:bg-[#174C38] px-6"
                      rightIcon={
                        <ArrowUpRight className="h-4 w-4 text-[#B8E986]" />
                      }
                    >
                      Uji Skrining Sekarang
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            <div
              ref={stepsListRef}
              className="relative lg:col-span-7 space-y-5 sm:pl-7"
            >
              {/* Scrubbed Vertical Agronomy Pulse Rail */}
              <div
                aria-hidden="true"
                className="hidden sm:block absolute left-1 top-6 bottom-6 w-[3px] overflow-hidden rounded-full bg-[#DCE2D8]"
              >
                <div
                  ref={stepsBeamRef}
                  className="h-full w-full origin-top scale-y-0 rounded-full bg-gradient-to-b from-[#174C38] via-[#269B68] to-[#B8E986]"
                />
              </div>

              {HOW_IT_WORKS.map((item) => {
                const Icon = item.icon;
                return (
                  <Card
                    key={item.step}
                    data-step-card
                    className="rounded-[24px] border border-[#E2E6DE] bg-white p-6 sm:p-8"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <IconTile tone={item.tone} size="lg">
                        <Icon className="h-5 w-5" />
                      </IconTile>
                      <span
                        data-step-num
                        className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#D0D7CE] tabular-nums transition-colors"
                      >
                        {item.step}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg sm:text-xl font-semibold text-[#18231D]">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[#5E6D64]">
                      {item.description}
                    </p>
                    <p className="mt-4 inline-block rounded-full bg-[#F3F5F1] px-3 py-1 text-xs font-medium text-[#174C38]">
                      {item.detail}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Supported Tomato Leaf Classes */}
      <section className="border-t border-[#E4E7E0] bg-white py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#174C38]">
                Cakupan Klasifikasi
              </p>
              <h2
                data-gsap-heading
                className="mt-2.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#18231D]"
              >
                6 Kondisi Daun Tomat yang Didukung
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#5E6D64]">
                Pemetaan kelas persis sesuai label pelatihan MobileNetV3Small
                beserta referensi gejala agronomi.
              </p>
            </div>
            <Link to="/diseases">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full bg-[#F7F8F5] px-4.5 font-semibold"
                leftIcon={<BookOpen className="h-4 w-4 text-[#174C38]" />}
              >
                Lihat Panduan Lengkap
              </Button>
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TOMATO_DISEASE_CLASSES.map((cls) => {
              const guide = DISEASE_GUIDES[cls];
              const tileTone: IconTone =
                guide.severity === 'healthy'
                  ? 'emerald'
                  : guide.severity === 'danger'
                    ? 'coral'
                    : 'amber';
              const Icon =
                guide.severity === 'healthy'
                  ? Sprout
                  : guide.severity === 'danger'
                    ? ShieldAlert
                    : AlertTriangle;

              return (
                <Card
                  key={cls}
                  data-disease-card
                  interactive
                  className="flex flex-col justify-between rounded-[22px] border border-[#E4E8E0] bg-[#FAFBF9] p-6 hover:bg-white"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center gap-2.5">
                        <IconTile tone={tileTone} size="xs">
                          <Icon className="h-3.5 w-3.5" />
                        </IconTile>
                        <span className="text-xs font-semibold text-[#18231D]">
                          {cls}
                        </span>
                      </div>
                      <span className="text-[11px] italic text-[#8A968E]">
                        {guide.scientificName.split('(')[0]?.trim()}
                      </span>
                    </div>
                    <h3 className="mt-4 font-display text-base sm:text-lg font-semibold text-[#18231D]">
                      {guide.indonesianName}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#5E6D64]">
                      {guide.shortDescription}
                    </p>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Halter-Style Deep Forest Tech Stack, Pre-Footer CTA & Structured Footer */}
      <div className="bg-[#0C1912] text-white">
        <section className="mx-auto max-w-7xl px-4 pt-16 pb-12 sm:px-6 sm:pt-20 lg:px-8 lg:pt-24">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B8E986]">
              Arsitektur Modern
            </p>
            <h2
              data-gsap-heading
              className="mt-2.5 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white"
            >
              Tech Stack & Keamanan Platform
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/70">
              Dibangun dengan teknologi web yang ringan, animasi interaktif
              berkinerja tinggi, dan kerahasiaan catatan tiap kebun.
            </p>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div
              data-tech-card
              className="flex flex-col justify-between rounded-[24px] border border-white/10 bg-[#13261C] p-6 transition-colors hover:border-[#B8E986]/35"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <IconTile tone="glass" size="md">
                    <Box className="h-5 w-5 text-[#B8E986]" />
                  </IconTile>
                  <span className="rounded-full border border-white/14 bg-white/6 px-2.5 py-1 text-[11px] font-medium text-[#B8E986]">
                    Three.js · GSAP
                  </span>
                </div>
                <h3 className="mt-5 font-display text-base font-semibold text-white">
                  Simulasi 3D & Motion
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-white/70">
                  Visualisasi kebun 3D berbasis Three.js yang dipadukan dengan
                  koreografi animasi GSAP ScrollTrigger & SplitText 60fps.
                </p>
              </div>
            </div>

            <div
              data-tech-card
              className="flex flex-col justify-between rounded-[24px] border border-white/10 bg-[#13261C] p-6 transition-colors hover:border-[#B8E986]/35"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <IconTile tone="glass" size="md">
                    <Cpu className="h-5 w-5 text-[#B8E986]" />
                  </IconTile>
                  <span className="rounded-full border border-white/14 bg-white/6 px-2.5 py-1 text-[11px] font-medium text-[#B8E986]">
                    ONNX · WebGPU
                  </span>
                </div>
                <h3 className="mt-5 font-display text-base font-semibold text-white">
                  AI Tanpa Server Berbayar
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-white/70">
                  Inferensi ONNX Runtime Web berjalan langsung di perangkat
                  pengguna, menjaga privasi gambar dan menekan biaya
                  operasional.
                </p>
              </div>
            </div>

            <div
              data-tech-card
              className="flex flex-col justify-between rounded-[24px] border border-white/10 bg-[#13261C] p-6 transition-colors hover:border-[#B8E986]/35"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <IconTile tone="glass" size="md">
                    <CloudSun className="h-5 w-5 text-[#B8E986]" />
                  </IconTile>
                  <span className="rounded-full border border-white/14 bg-white/6 px-2.5 py-1 text-[11px] font-medium text-[#B8E986]">
                    Open-Meteo · BMKG
                  </span>
                </div>
                <h3 className="mt-5 font-display text-base font-semibold text-white">
                  Cuaca & Risiko Lingkungan
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-white/70">
                  Memantau suhu, kelembapan relatif, dan curah hujan dari sumber
                  terverifikasi lengkap dengan stempel waktu observasi.
                </p>
              </div>
            </div>

            <div
              data-tech-card
              className="flex flex-col justify-between rounded-[24px] border border-white/10 bg-[#13261C] p-6 transition-colors hover:border-[#B8E986]/35"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <IconTile tone="glass" size="md">
                    <ShieldCheck className="h-5 w-5 text-[#B8E986]" />
                  </IconTile>
                  <span className="rounded-full border border-white/14 bg-white/6 px-2.5 py-1 text-[11px] font-medium text-[#B8E986]">
                    Supabase · RLS
                  </span>
                </div>
                <h3 className="mt-5 font-display text-base font-semibold text-white">
                  Keamanan Data Petani (RLS)
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-white/70">
                  Catatan kebun dan riwayat diagnosis disimpan di Supabase
                  PostgreSQL dengan Row Level Security per pengguna.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Pre-Footer CTA */}
        <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div
            data-scroll-reveal
            className="rounded-[28px] border border-white/12 bg-gradient-to-br from-[#174C38] to-[#103527] p-8 sm:p-11"
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <h2
                  data-gsap-heading
                  className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white"
                >
                  Siap Memantau Kesehatan Tanaman Tomat Anda?
                </h2>
                <p className="mt-2.5 text-sm sm:text-base text-white/80 leading-relaxed">
                  Mulai skrining visual daun tomat atau pantau kondisi cuaca
                  kebun Anda sekarang secara gratis dari browser.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div data-magnetic className="inline-block">
                  <Link to="/diagnosis">
                    <Button
                      size="lg"
                      className="w-full sm:w-auto rounded-full bg-[#B8E986] text-[#0C1912] hover:bg-[#c8f29d] font-semibold px-7 shadow-none"
                      rightIcon={
                        <ArrowUpRight className="h-4 w-4 text-[#0C1912]" />
                      }
                    >
                      Mulai Diagnosis
                    </Button>
                  </Link>
                </div>
                <div data-magnetic className="inline-block">
                  <Link to="/dashboard">
                    <Button
                      variant="outline"
                      size="lg"
                      className="w-full sm:w-auto rounded-full border-white/30 bg-transparent text-white hover:bg-white/10 px-7"
                    >
                      Buka Dashboard
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Structured Multi-Column Dark Footer */}
        <footer className="border-t border-white/10 mt-6 py-12 sm:py-14">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
              <div className="lg:col-span-5">
                <BrandLogo to="/" inverted />
                <p className="mt-4 max-w-sm text-xs sm:text-sm leading-relaxed text-white/65">
                  Platform kecerdasan tanaman tomat untuk skrining awal gejala
                  visual daun di perangkat dan pemantauan risiko cuaca kebun.
                </p>
              </div>

              <div className="lg:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
                  Eksplorasi
                </p>
                <ul className="mt-3.5 space-y-2.5 text-sm text-white/80">
                  <li>
                    <a
                      href="#simulasi-3d"
                      className="hover:text-[#B8E986] transition-colors"
                    >
                      Simulasi Kebun 3D
                    </a>
                  </li>
                  <li>
                    <a
                      href="#solusi"
                      className="hover:text-[#B8E986] transition-colors"
                    >
                      Ekosistem Solusi
                    </a>
                  </li>
                  <li>
                    <a
                      href="#cara-kerja"
                      className="hover:text-[#B8E986] transition-colors"
                    >
                      Cara Kerja
                    </a>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
                  Modul Platform
                </p>
                <ul className="mt-3.5 space-y-2.5 text-sm text-white/80">
                  <li>
                    <Link
                      to="/diagnosis"
                      className="hover:text-[#B8E986] transition-colors"
                    >
                      AI Diagnosis Daun
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/weather"
                      className="hover:text-[#B8E986] transition-colors"
                    >
                      Pemantauan Cuaca
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/diseases"
                      className="hover:text-[#B8E986] transition-colors"
                    >
                      Referensi 6 Penyakit
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/dashboard"
                      className="hover:text-[#B8E986] transition-colors"
                    >
                      Dashboard & Analitik
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-white/50">
                  Akun Kebun
                </p>
                <ul className="mt-3.5 space-y-2.5 text-sm text-white/80">
                  <li>
                    <Link
                      to="/login"
                      className="hover:text-[#B8E986] transition-colors"
                    >
                      Masuk
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/register"
                      className="hover:text-[#B8E986] transition-colors"
                    >
                      Daftar Akun
                    </Link>
                  </li>
                  <li>
                    <Link
                      to="/farms"
                      className="hover:text-[#B8E986] transition-colors"
                    >
                      Manajemen Kebun
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-10 border-t border-white/10 pt-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-white/50">
              <p>
                © {new Date().getFullYear()} PANENPULSE. Seluruh hak cipta
                dilindungi.
              </p>
              <p>
                Alat bantu skrining awal tanaman tomat — bukan pengganti
                diagnosis laboratorium atau ahli agronomi.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
