import { cn } from '@/lib/format';
import { LogoMark } from '@/components/layout/Brand';

interface PageTransitionLoaderProps {
  visible: boolean;
  exiting: boolean;
  cycleKey: number;
}

/**
 * Exact continuous calligraphic bird silhouette with 4-leaf green sprig facing right,
 * traced faithfully from the uploaded bird reference.
 */
function LineArtBird({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
      {/* Outer left wing sweep -> chest crossing -> lower-left tail */}
      <path
        d="M14 6 C10 38, 22 52, 42 66 C56 76, 52 96, 8 100"
        stroke="#222D32"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Upper wing arc -> curving breast -> merging cleanly into tail */}
      <path
        d="M14 6 C28 28, 48 36, 60 48 C67 56, 65 76, 46 88 C32 97, 20 99, 8 100"
        stroke="#222D32"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Lower tail crest -> sweeping neck arch -> pointed right beak */}
      <path
        d="M22 114 C23 82, 32 48, 50 32 C64 20, 79 25, 92 36 L111 39"
        stroke="#222D32"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Under-throat arch tapering to beak tip */}
      <path
        d="M64 58 C65 40, 80 35, 111 39"
        stroke="#222D32"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Tiny 4-leaf green sprig at the beak tip */}
      <path d="M111 32 L111 46" stroke="#7CB342" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M111 35 C107 33, 105 30, 107 28 C109 27, 111 31, 111 35 Z" stroke="#7CB342" strokeWidth="1.35" strokeLinejoin="round" />
      <path d="M111 38 C114 35, 118 35, 118 37 C118 39, 114 39, 111 38 Z" stroke="#7CB342" strokeWidth="1.35" strokeLinejoin="round" />
      <path d="M111 42 C108 40, 106 38, 108 36 C110 35, 111 39, 111 42 Z" stroke="#7CB342" strokeWidth="1.35" strokeLinejoin="round" />
      <path d="M111 43 C114 41, 118 41, 118 43 C118 45, 114 44, 111 43 Z" stroke="#7CB342" strokeWidth="1.35" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Temporary full-screen overlay shown exclusively during internal website page-to-page navigation (~1s).
 * Displays only the centered PH Remote logo mark and clockwise-orbiting reference bird.
 */
export function PageTransitionLoader({ visible, exiting, cycleKey }: PageTransitionLoaderProps) {
  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading page"
      className={cn(
        'fixed inset-0 z-[75] flex items-center justify-center bg-[#F8F8F7] select-none transition-opacity duration-200 ease-[cubic-bezier(0.16,1,0.3,1)]',
        exiting ? 'pointer-events-none opacity-0' : 'opacity-100',
      )}
    >
      <div className="relative flex h-48 w-48 items-center justify-center sm:h-56 sm:w-56">
        <LogoMark className="h-12 w-12 sm:h-14 sm:w-14" />

        <div key={cycleKey} className="ph-bird-orbit pointer-events-none absolute inset-0">
          <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
            <LineArtBird className="h-14 w-14 sm:h-16 sm:w-16" />
          </div>
        </div>
      </div>
    </div>
  );
}
