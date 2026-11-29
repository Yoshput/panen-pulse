import { CheckCircle2, Smartphone } from 'lucide-react';
import type { TomatoDiseaseClass } from '@/types/domain';
import { cn } from '@/lib/utils';

export type ScanPovPhase = 'idle' | 'raising' | 'scanning' | 'complete';

export interface ScanHudState {
  phase: ScanPovPhase;
  povBlend: number;
  progress: number;
  diseaseClass: TomatoDiseaseClass | null;
  povMode: 'phone' | 'external';
}

export function PhoneScanViewfinderHUD({ state }: { state: ScanHudState }) {
  const { phase, povBlend, progress, diseaseClass, povMode } = state;
  if (phase === 'idle' || povMode !== 'phone' || povBlend < 0.18) {
    return null;
  }

  const opacity = Math.min(1, (povBlend - 0.18) / 0.55);
  const isComplete = phase === 'complete';
  const isScanning = phase === 'scanning';
  const sweepPct = 10 + ((progress * 2.2) % 1) * 80;

  return (
    <div
      style={{ opacity }}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-150"
    >
      {/* Subtle lens edge vignette & smartphone viewport bezel */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 48%, rgba(14,25,19,0) 44%, rgba(14,25,19,0.28) 84%, rgba(14,25,19,0.46) 100%)',
        }}
      />
      <div className="absolute inset-2.5 sm:inset-3.5 rounded-[22px] border border-white/25 shadow-[inset_0_0_24px_rgba(0,0,0,0.22)]" />

      {/* Rule-of-thirds faint camera sensor grid */}
      <div className="absolute inset-6 sm:inset-8 grid grid-cols-3 grid-rows-3 opacity-20">
        <div className="border-r border-b border-white/50" />
        <div className="border-r border-b border-white/50" />
        <div className="border-b border-white/50" />
        <div className="border-r border-b border-white/50" />
        <div className="border-r border-b border-white/50" />
        <div className="border-b border-white/50" />
        <div className="border-r border-white/50" />
        <div className="border-r border-white/50" />
        <div />
      </div>

      {/* Top Phone Camera Indicator Pill */}
      <div className="absolute left-1/2 top-[76px] sm:top-5 -translate-x-1/2 flex items-center gap-2 rounded-full border border-white/20 bg-[#0E1913]/75 px-3 py-1 text-[10px] font-medium text-white backdrop-blur-md shadow-xs">
        <Smartphone className="h-3 w-3 text-[#B8E986]" />
        <span className="whitespace-nowrap">POV Handphone · Makro 1x</span>
        <span className="h-2.5 w-px bg-white/20" />
        <span className="whitespace-nowrap font-semibold text-[#B8E986]">
          {isComplete ? 'AF-L Terkunci' : 'AF-C Aktif'}
        </span>
      </div>

      {/* Center Optical Focus Reticle around the 3D Tomato Leaf */}
      <div className="absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
        <div
          className={cn(
            'relative h-36 w-36 sm:h-48 sm:w-48 transition-transform duration-300',
            isComplete ? 'scale-95' : 'scale-100'
          )}
        >
          {/* 4 Optical Corner Brackets */}
          <span
            className={cn(
              'absolute left-0 top-0 h-5 w-5 rounded-tl-md border-l-2 border-t-2 transition-colors',
              isComplete ? 'border-[#B8E986]' : 'border-white/90'
            )}
          />
          <span
            className={cn(
              'absolute right-0 top-0 h-5 w-5 rounded-tr-md border-r-2 border-t-2 transition-colors',
              isComplete ? 'border-[#B8E986]' : 'border-white/90'
            )}
          />
          <span
            className={cn(
              'absolute bottom-0 left-0 h-5 w-5 rounded-bl-md border-b-2 border-l-2 transition-colors',
              isComplete ? 'border-[#B8E986]' : 'border-white/90'
            )}
          />
          <span
            className={cn(
              'absolute bottom-0 right-0 h-5 w-5 rounded-br-md border-b-2 border-r-2 transition-colors',
              isComplete ? 'border-[#B8E986]' : 'border-white/90'
            )}
          />

          {/* Subtle center crosshair */}
          <div className="absolute left-1/2 top-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-white/45" />
          <div className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 -translate-y-1/2 bg-white/45" />

          {/* Active optical scan beam sweeping synced to 3D timer */}
          {isScanning && (
            <div
              style={{ top: `${sweepPct}%` }}
              className="absolute left-2 right-2 h-0.5 rounded-full bg-gradient-to-r from-transparent via-[#B8E986] to-transparent shadow-[0_0_12px_rgba(184,233,134,0.95)]"
            />
          )}
        </div>

        {/* Live Scan Telemetry Pill */}
        <div className="mt-2.5 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0E1913]/78 px-3 py-1 text-[10px] sm:text-[11px] font-medium text-white backdrop-blur-md">
          {isComplete && (
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#B8E986]" />
          )}
          <span className="whitespace-nowrap">
            {phase === 'raising' && 'Mengangkat smartphone ke posisi daun...'}
            {phase === 'scanning' &&
              `Memindai ${diseaseClass ?? 'daun'} · ${Math.round(progress * 100)}%`}
            {isComplete && `Terkunci · ${diseaseClass ?? 'Sampel Daun'}`}
          </span>
        </div>

        {isScanning && (
          <div className="mt-1.5 h-1 w-32 overflow-hidden rounded-full bg-white/20 backdrop-blur-xs">
            <div
              style={{ width: `${Math.max(8, Math.round(progress * 100))}%` }}
              className="h-full rounded-full bg-[#B8E986] transition-[width] duration-75"
            />
          </div>
        )}
      </div>
    </div>
  );
}
