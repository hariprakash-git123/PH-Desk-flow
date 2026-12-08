import { useEffect, useState, type ReactNode } from 'react';
import { LazyMotion, MotionConfig } from 'motion/react';
import { duration, ease } from './presets';

/**
 * App-wide motion setup.
 * - LazyMotion + `m` components keep the bundle lean; features load asynchronously; `strict` forbids `motion.*`.
 * - reducedMotion="user": when the OS asks for reduced motion, Motion drops transform/layout animation and keeps
 *   only opacity. Scroll-linked effects check `useReducedMotion()` themselves; CSS keyframes are disabled in
 *   styles/index.css.
 */
// Animation features (animations, gestures, layout) load as a separate chunk right after start-up.
const loadFeatures = () => import('./features').then((mod) => mod.default);

export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadFeatures} strict>
      <MotionConfig reducedMotion="user" transition={{ duration: duration.base, ease: ease.out }}>
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}

function query(q: string) {
  return typeof window !== 'undefined' && window.matchMedia(q).matches;
}

/** True on devices with a precise hovering pointer (mouse/trackpad). Cursor effects run only there. */
export function useFinePointer() {
  const [fine, setFine] = useState(() => query('(hover: hover) and (pointer: fine)'));
  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const on = () => setFine(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return fine;
}

/** Breakpoint hook for behaviour (not styling) differences, e.g. pinning only on large screens. */
export function useMinWidth(px: number) {
  const q = `(min-width: ${px}px)`;
  const [match, setMatch] = useState(() => query(q));
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setMatch(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return match;
}
