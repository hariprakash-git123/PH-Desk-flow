import { useEffect, useRef, useState, type CSSProperties, type ElementType, type PointerEvent, type ReactNode } from 'react';
import { m, useInView, useMotionValue, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import { cn } from '@/lib/format';
import { useFinePointer } from './MotionProvider';
import { duration, ease, revealVariants, spring, staggerContainer, viewportOnce, type RevealVariant } from './presets';

type Tag = 'div' | 'section' | 'article' | 'aside' | 'li' | 'ul' | 'ol' | 'dl' | 'span' | 'p' | 'header' | 'footer' | 'nav' | 'figure';
// `m` exposes one component per HTML tag; this keeps the polymorphic `as` prop typed loosely but safely.
const tagOf = (as: Tag) => (m as unknown as Record<Tag, ElementType>)[as];

interface RevealProps {
  children: ReactNode;
  variant?: RevealVariant;
  delay?: number;
  as?: Tag;
  className?: string;
  style?: CSSProperties;
  id?: string;
  /** Animate on mount instead of on entering the viewport (above-the-fold content). */
  immediate?: boolean;
}

/** Single element that animates in once when it scrolls into view. */
export function Reveal({ children, variant = 'fade-up', delay = 0, as = 'div', className, style, id, immediate }: RevealProps) {
  const C = tagOf(as);
  const [reduce] = useState(prefersReducedMotion);
  if (reduce)
    return (
      <C id={id} className={className} style={style}>
        {children}
      </C>
    );
  return (
    <C
      id={id}
      className={className}
      style={style}
      variants={revealVariants[variant]}
      initial="hidden"
      {...(immediate
        ? { animate: 'shown' }
        : // A clip-path mask hides the element from IntersectionObserver ratios (Chrome reports 0), so masks
          // trigger as soon as any part intersects.
          { whileInView: 'shown', viewport: variant === 'mask' ? { ...viewportOnce, amount: 0 } : viewportOnce })}
      transition={{ duration: variant === 'mask' ? duration.slow : duration.base, ease: ease.out, delay }}
    >
      {children}
    </C>
  );
}

/** Container that staggers its <StaggerItem> children as it enters the viewport. */
export function Stagger({ children, as = 'div', className, stagger = 0.07, delay = 0, immediate, id }: { children: ReactNode; as?: Tag; className?: string; stagger?: number; delay?: number; immediate?: boolean; id?: string }) {
  const C = tagOf(as);
  const [reduce] = useState(prefersReducedMotion);
  if (reduce)
    return (
      <C id={id} className={className} initial={false} animate="shown" variants={staggerContainer(stagger, delay)}>
        {children}
      </C>
    );
  return (
    <C id={id} className={className} variants={staggerContainer(stagger, delay)} initial="hidden" {...(immediate ? { animate: 'shown' } : { whileInView: 'shown', viewport: viewportOnce })}>
      {children}
    </C>
  );
}

export function StaggerItem({ children, as = 'div', variant = 'fade-up', className, style }: { children: ReactNode; as?: Tag; variant?: RevealVariant; className?: string; style?: CSSProperties }) {
  const C = tagOf(as);
  return (
    <C className={className} style={style} variants={revealVariants[variant]} transition={{ duration: duration.base, ease: ease.out }}>
      {children}
    </C>
  );
}

/* ------------------------------------------------------------------ Text */

interface TextRevealProps {
  text: string;
  /** Words slide up out of a mask; chars fade/rise individually (use sparingly, short text only). */
  by?: 'words' | 'chars';
  className?: string;
  /** Classes for specific words (0-based index), e.g. to colour a phrase with the accent. */
  wordClass?: Record<number, string>;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
}

/**
 * Accessible text reveal: screen readers get the plain sentence (sr-only), the animated copy is aria-hidden.
 * Each word sits in an overflow-hidden mask so lines reveal cleanly without layout shift.
 */
export function TextReveal({ text, by = 'words', className, wordClass, delay = 0, stagger, immediate }: TextRevealProps) {
  const words = text.split(' ');
  const step = stagger ?? (by === 'chars' ? 0.018 : 0.06);
  const [reduce] = useState(prefersReducedMotion);
  if (reduce) return <span className={className}>{text}</span>;
  let charIndex = 0;
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <m.span
        aria-hidden="true"
        initial="hidden"
        {...(immediate ? { animate: 'shown' } : { whileInView: 'shown', viewport: viewportOnce })}
        variants={staggerContainer(step, delay)}
      >
        {words.map((word, wi) => (
          <span key={wi} className="inline-block overflow-hidden pb-[0.16em] align-bottom -mb-[0.16em]">
            {by === 'words' ? (
              <m.span
                className={cn('inline-block will-change-transform', wordClass?.[wi])}
                variants={{ hidden: { y: '105%', opacity: 0 }, shown: { y: '0%', opacity: 1 } }}
                transition={{ duration: 0.7, ease: ease.out }}
              >
                {word}
              </m.span>
            ) : (
              <span className={cn('inline-block', wordClass?.[wi])}>
                {[...word].map((ch) => {
                  charIndex += 1;
                  return (
                    <m.span key={charIndex} className="inline-block" variants={{ hidden: { y: '60%', opacity: 0 }, shown: { y: '0%', opacity: 1 } }} transition={{ duration: 0.5, ease: ease.out }}>
                      {ch}
                    </m.span>
                  );
                })}
              </span>
            )}
            {wi < words.length - 1 && ' '}
          </span>
        ))}
      </m.span>
    </span>
  );
}

/* ------------------------------------------------------------------ Parallax */

/**
 * Scroll-linked vertical offset for an element: moves `distance` px across its pass through the viewport.
 * Returns 0 (static) under reduced motion so nothing drifts for users who asked for less motion.
 */
export function useParallax(ref: React.RefObject<HTMLElement | null>, distance = 60): MotionValue<number> {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const raw = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [distance, -distance]);
  return useSpring(raw, { stiffness: 120, damping: 30, mass: 0.3 });
}

export function Parallax({ children, distance = 40, className }: { children: ReactNode; distance?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const y = useParallax(ref, distance);
  return (
    <m.div ref={ref} style={{ y }} className={className}>
      {children}
    </m.div>
  );
}

/* ------------------------------------------------------------------ Magnetic */

/** Pulls its child gently toward the cursor (fine pointers only). Purely decorative; focus and clicks are unchanged. */
export function Magnetic({ children, strength = 0.25, className }: { children: ReactNode; strength?: number; className?: string }) {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, spring.magnetic);
  const sy = useSpring(y, spring.magnetic);
  const active = fine && !reduce;
  return (
    <m.span
      className={cn('inline-flex', className)}
      style={active ? { x: sx, y: sy } : undefined}
      onPointerMove={
        active
          ? (e: PointerEvent<HTMLSpanElement>) => {
              const r = e.currentTarget.getBoundingClientRect();
              x.set((e.clientX - (r.left + r.width / 2)) * strength);
              y.set((e.clientY - (r.top + r.height / 2)) * strength);
            }
          : undefined
      }
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
    >
      {children}
    </m.span>
  );
}

/* ------------------------------------------------------------------ Count-up */

/**
 * Counts from 0 to `value` once when it enters the view, and tweens between values when real data changes.
 * Use only for genuine numbers from the API.
 */
export function CountUp({ value, className }: { value: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  // A spring-followed motion value: no standalone animate() import, and value changes retarget smoothly.
  const target = useMotionValue(0);
  const smooth = useSpring(target, { stiffness: 90, damping: 22, restDelta: 0.5 });
  useMotionValueEvent(smooth, 'change', (v) => {
    if (ref.current) ref.current.textContent = String(Math.round(v));
  });
  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      target.jump(value);
      smooth.jump(value);
      if (ref.current) ref.current.textContent = String(value);
      return;
    }
    target.set(value);
  }, [value, inView, reduce, target, smooth]);
  return (
    <span ref={ref} className={className} aria-label={String(value)}>
      {reduce ? value : 0}
    </span>
  );
}

/* ------------------------------------------------------------------ Individual card reveals */

/** Synchronous reduced-motion check (first render must already know, so content never flashes hidden). */
export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

type RevealCallback = (entry: IntersectionObserverEntry) => void;
const revealCallbacks = new WeakMap<Element, RevealCallback>();
let sharedObserver: IntersectionObserver | null = null;

/** One IntersectionObserver for every card on the page: no scroll listeners, no per-frame work. */
function observeOnce(el: Element, cb: RevealCallback) {
  sharedObserver ??= new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const fn = revealCallbacks.get(entry.target);
        sharedObserver?.unobserve(entry.target);
        revealCallbacks.delete(entry.target);
        fn?.(entry);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );
  revealCallbacks.set(el, cb);
  sharedObserver.observe(el);
  return () => {
    sharedObserver?.unobserve(el);
    revealCallbacks.delete(el);
  };
}

/**
 * Cards that become visible within ~140ms of each other form one "burst" and are staggered 90ms apart,
 * so a row that scrolls in together cascades, while a card that arrives on its own animates immediately.
 */
let burstStart = 0;
let burstIndex = 0;
function burstDelay() {
  const now = performance.now();
  if (now - burstStart > 140) {
    burstStart = now;
    burstIndex = 0;
  } else burstIndex += 1;
  return Math.min(burstIndex, 5) * 0.09;
}

export type CardReveal = 'rise' | 'rise-scale' | 'fade';
const CARD_FROM: Record<CardReveal, { y: number; scale: number }> = {
  rise: { y: 24, scale: 1 },
  'rise-scale': { y: 18, scale: 0.97 },
  fade: { y: 0, scale: 1 },
};

/**
 * Reveals ONE card when that card enters the viewport (not when its section does). Fade + 24px rise, 0.6s
 * ease-out, once. When a card enters from the top (scrolling up) it drops in instead of rising.
 * Put hover styles on the child, not on this wrapper (this wrapper owns the transform).
 */
export function RevealCard({ children, as = 'div', variant = 'rise', delay, className, style }: { children: ReactNode; as?: Tag; variant?: CardReveal; delay?: number; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLElement>(null);
  const [reduce] = useState(prefersReducedMotion);
  const from = CARD_FROM[variant];
  const opacity = useMotionValue(reduce ? 1 : 0);
  const y = useMotionValue(reduce ? 0 : from.y);
  const scale = useMotionValue(reduce ? 1 : from.scale);
  const [target, setTarget] = useState<{ delay: number } | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || reduce) return;
    return observeOnce(el, (entry) => {
      const rootTop = entry.rootBounds?.top ?? 0;
      if (entry.boundingClientRect.top < rootTop && from.y) y.jump(-from.y); // entering from above
      setTarget({ delay: delay ?? burstDelay() });
    });
  }, [reduce, from.y, y, delay]);

  const C = tagOf(as);
  return (
    <C
      ref={ref}
      data-reveal=""
      className={className}
      style={{ ...style, opacity, y, scale }}
      animate={target ? { opacity: 1, y: 0, scale: 1 } : undefined}
      transition={{ duration: 0.55, ease: ease.out, delay: target?.delay ?? 0 }}
    >
      {children}
    </C>
  );
}