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

  const opacity = Math.min(1, (povBlend - 0.18) / 0.52);
  const isComplete = phase === 'complete';
  const isScanning = phase === 'scanning';
  const sweepPct = 10 + ((progress * 2.2) % 1) * 80;

  return (
    <div
      style={{ opacity }}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-10 overflow-hidden transition-opacity duration-150"
    >
      {/* Subtle lens edge vignette & smartphone viewport frame */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 45%, rgba(14,25,19,0) 46%, rgba(14,25,19,0.26) 84%, rgba(14,25,19,0.44) 100%)',
        }}
      />
      <div className="absolute inset-2.5 sm:inset-3.5 rounded-[22px] border border-white/25 shadow-[inset_0_0_24px_rgba(0,0,0,0.2)]" />

      {/* Rule-of-thirds faint camera sensor grid */}
      <div className="absolute inset-6 sm:inset-8 grid grid-cols-3 grid-rows-3 opacity-18">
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

      {/* Center Optical Focus Reticle & Integrated Lens Telemetry */}
      <div className="absolute left-1/2 top-[43%] sm:top-[47%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
        <div
          className={cn(
            'relative h-28 w-28 sm:h-40 sm:w-40 transition-transform duration-300',
            isComplete ? 'scale-95' : 'scale-100'
          )}
        >
          {/* 4 Optical Corner Brackets */}
          <span
            className={cn(
              'absolute left-0 top-0 h-4 w-4 sm:h-5 sm:w-5 rounded-tl-md border-l-2 border-t-2 transition-colors',
              isComplete ? 'border-[#B8E986]' : 'border-white/90'
            )}
          />
          <span
            className={cn(
              'absolute right-0 top-0 h-4 w-4 sm:h-5 sm:w-5 rounded-tr-md border-r-2 border-t-2 transition-colors',
              isComplete ? 'border-[#B8E986]' : 'border-white/90'
            )}
          />
          <span
            className={cn(
              'absolute bottom-0 left-0 h-4 w-4 sm:h-5 sm:w-5 rounded-bl-md border-b-2 border-l-2 transition-colors',
              isComplete ? 'border-[#B8E986]' : 'border-white/90'
            )}
          />
          <span
            className={cn(
              'absolute bottom-0 right-0 h-4 w-4 sm:h-5 sm:w-5 rounded-br-md border-b-2 border-r-2 transition-colors',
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

        {/* Unified Single-Row Camera Telemetry Pill */}
        <div className="mt-2 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0E1913]/80 px-2.5 py-1 text-[10px] sm:text-[11px] font-medium text-white backdrop-blur-md">
          {isComplete ? (
            <CheckCircle2 className="h-3 w-3 shrink-0 text-[#B8E986]" />
          ) : (
            <Smartphone className="h-3 w-3 shrink-0 text-[#B8E986]" />
          )}
          <span className="whitespace-nowrap">
            {phase === 'raising' && 'Mengangkat HP · Makro 1x'}
            {phase === 'scanning' &&
              `Makro 1x · ${diseaseClass ?? 'Daun'} · ${Math.round(progress * 100)}%`}
            {isComplete && `AF-L Terkunci · ${diseaseClass ?? 'Sampel Daun'}`}
          </span>
        </div>

        {isScanning && (
          <div className="mt-1.5 h-1 w-28 sm:w-32 overflow-hidden rounded-full bg-white/20 backdrop-blur-xs">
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
