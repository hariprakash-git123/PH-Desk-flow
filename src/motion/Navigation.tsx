import { useEffect, useState, type ReactNode } from 'react';
import { useLocation, useNavigation } from 'react-router';
import { AnimatePresence, m, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { ease } from './presets';

/**
 * Page entrance on route change. Entrance-only (no exit) so navigation never waits for an animation;
 * the previous page is replaced immediately and the new one fades/slides in over 0.35s.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return (
    <m.div key={pathname} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: ease.out }}>
      {children}
    </m.div>
  );
}

/** Thin top progress bar while a lazy route chunk loads (router navigation state). Shown only after 120ms. */
export function NavigationProgress() {
  const navigation = useNavigation();
  const loading = navigation.state !== 'idle';
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (!loading) {
      setVisible(false);
      return;
    }
    const t = window.setTimeout(() => setVisible(true), 120);
    return () => window.clearTimeout(t);
  }, [loading]);
  return (
    <AnimatePresence>
      {visible && (
        <m.div
          role="progressbar"
          aria-label="Loading page"
          className="fixed inset-x-0 top-0 z-[90] h-0.5 origin-left bg-accent"
          initial={{ scaleX: 0, opacity: 1 }}
          animate={{ scaleX: 0.85, transition: { duration: 2.5, ease: ease.out } }}
          exit={{ scaleX: 1, opacity: 0, transition: { duration: 0.25 } }}
        />
      )}
    </AnimatePresence>
  );
}

/** Reading progress along the top of long marketing pages. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 40, mass: 0.3 });
  const reduce = useReducedMotion();
  if (reduce) return null;
  return <m.div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-px origin-left bg-accent/70" style={{ scaleX }} />;
}

export function BackToTop() {
  const [show, setShow] = useState(false);
  const reduce = useReducedMotion();
  useEffect(() => {
    const on = () => setShow(window.scrollY > 900);
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <AnimatePresence>
      {show && (
        <m.button
          type="button"
          onClick={() => {
            window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
            document.getElementById('main')?.focus({ preventScroll: true });
          }}
          className="group fixed bottom-5 right-5 z-40 hidden h-11 w-11 place-items-center rounded-xl bg-fg text-bg shadow-card transition-colors hover:bg-accent hover:text-accent-fg sm:grid"
          aria-label="Back to top"
          initial={{ opacity: 0, y: 12, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.9 }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.92 }}
        >
          <ArrowUp className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5" aria-hidden="true" />
        </m.button>
      )}
    </AnimatePresence>
  );
}

/**
 * Theme switch with the View Transitions API: the new theme grows as a circle from the toggle. The `dark` class is
 * set synchronously inside the transition callback (React state follows), so the browser's "new" snapshot already
 * has the new colours. Falls back to the plain colour transition where unsupported or under reduced motion.
 */
export function withThemeTransition(origin: { x: number; y: number } | null, nextDark: boolean, commit: () => void) {
  const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> } };
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!doc.startViewTransition || reduce || !origin) {
    commit();
    return;
  }
  const root = document.documentElement;
  const r = Math.hypot(Math.max(origin.x, innerWidth - origin.x), Math.max(origin.y, innerHeight - origin.y));
  root.classList.add('vt-theme');
  const vt = doc.startViewTransition(() => {
    root.classList.toggle('dark', nextDark);
    commit();
  });
  vt.ready
    .then(() => {
      root.animate(
        { clipPath: [`circle(0px at ${origin.x}px ${origin.y}px)`, `circle(${r}px at ${origin.x}px ${origin.y}px)`] },
        { duration: 520, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' },
      );
    })
    .catch(() => undefined);
  vt.finished.finally(() => root.classList.remove('vt-theme')).catch(() => undefined);
}