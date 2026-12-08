import type { CSSProperties } from 'react';
import { cn } from '@/lib/format';

interface BrandedLoaderProps {
  label?: string;
  fullScreen?: boolean;
  exiting?: boolean;
  className?: string;
}

const WORDMARK_LETTERS: Array<{ char: string; copper?: boolean }> = [
  ...'DESK'.split('').map((char) => ({ char })),
  ...'FLOW'.split('').map((char) => ({ char, copper: true })),
];

/**
 * Pure kinetic-typography DeskFlow loading screen (#F8F8F7 canvas, #222D32 Charcoal, #A85D32 Dark Copper).
 * Rendered with zero-latency CSS animations so it runs immediately on initial boot before async JS chunks load.
 * Strictly typographic: no bars, spinners, percentages, dots, cards, or dashboard previews.
 */
export function BrandedLoader({ label = 'Loading DeskFlow', fullScreen = false, exiting = false, className }: BrandedLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn(
        'flex items-center justify-center overflow-hidden bg-[#F8F8F7] px-4 select-none transition-[opacity,transform] duration-350 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[opacity,transform]',
        fullScreen ? 'fixed inset-0 z-[70] min-h-dvh' : 'min-h-[60vh] w-full py-20',
        exiting ? 'pointer-events-none scale-[1.015] opacity-0' : 'scale-100 opacity-100',
        className,
      )}
    >
      <div className="relative inline-flex items-baseline justify-center whitespace-nowrap font-heading text-[clamp(2.35rem,10.5vw,8.75rem)] font-extrabold uppercase leading-none tracking-[-0.04em]">
        <span className="sr-only">DESKFLOW</span>

        {/* 1–3. Staggered letter-by-letter "DESKFLOW" */}
        <span aria-hidden="true" className="inline-flex items-baseline">
          {WORDMARK_LETTERS.map((item, idx) => (
            <span key={`${item.char}-${idx}`} className="inline-block overflow-x-visible overflow-y-clip py-[0.06em]">
              <span
                style={{ '--ph-delay': `${(0.08 + idx * 0.075).toFixed(3)}s` } as CSSProperties}
                className={cn('ph-anim-letter inline-block will-change-transform', item.copper ? 'text-[#A85D32]' : 'text-[#222D32]')}
              >
                {item.char}
              </span>
            </span>
          ))}
        </span>

        {/* 4. Subtle copper light sweep clipped exclusively across the completed wordmark */}
        <span aria-hidden="true" className="ph-anim-sweep pointer-events-none absolute inset-0 inline-flex items-baseline py-[0.06em] text-transparent">
          DESKFLOW
        </span>
      </div>
    </div>
  );
}
