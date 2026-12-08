import type { Transition, Variants } from 'motion/react';

/**
 * PH Remote motion tokens. One easing family everywhere so the site moves consistently:
 *  - `out`   : decisive entrances (expo-out feel)
 *  - `inOut` : state changes inside components
 * Distances are small (8–24px) so content stays readable while it moves.
 */
export const ease = {
  out: [0.16, 1, 0.3, 1] as const,
  inOut: [0.65, 0, 0.35, 1] as const,
  soft: [0.22, 0.61, 0.36, 1] as const,
};

export const duration = { fast: 0.18, base: 0.45, slow: 0.7 };

export const spring = {
  snappy: { type: 'spring', stiffness: 420, damping: 34, mass: 0.7 } satisfies Transition,
  gentle: { type: 'spring', stiffness: 160, damping: 22 } satisfies Transition,
  magnetic: { type: 'spring', stiffness: 260, damping: 18, mass: 0.4 } satisfies Transition,
};

export type RevealVariant = 'fade' | 'fade-up' | 'fade-down' | 'slide-left' | 'slide-right' | 'scale' | 'mask' | 'blur-up';

/** Hidden → shown states for each reveal style. Only opacity, transform and clip-path (GPU friendly, no layout). */
export const revealVariants: Record<RevealVariant, Variants> = {
  fade: { hidden: { opacity: 0 }, shown: { opacity: 1 } },
  'fade-up': { hidden: { opacity: 0, y: 18 }, shown: { opacity: 1, y: 0 } },
  'fade-down': { hidden: { opacity: 0, y: -16 }, shown: { opacity: 1, y: 0 } },
  'slide-left': { hidden: { opacity: 0, x: -28 }, shown: { opacity: 1, x: 0 } },
  'slide-right': { hidden: { opacity: 0, x: 28 }, shown: { opacity: 1, x: 0 } },
  scale: { hidden: { opacity: 0, scale: 0.94 }, shown: { opacity: 1, scale: 1 } },
  mask: { hidden: { opacity: 0, clipPath: 'inset(0 0 100% 0 round 12px)' }, shown: { opacity: 1, clipPath: 'inset(0 0 0% 0 round 12px)' } },
  'blur-up': { hidden: { opacity: 0, y: 14, filter: 'blur(6px)' }, shown: { opacity: 1, y: 0, filter: 'blur(0px)' } },
};

export const staggerContainer = (stagger = 0.07, delayChildren = 0): Variants => ({
  hidden: {},
  shown: { transition: { staggerChildren: stagger, delayChildren } },
});

/** Shared viewport options: reveal once, slightly before the element is fully in view. */
export const viewportOnce = { once: true, margin: '0px 0px -12% 0px', amount: 0.15 } as const;
