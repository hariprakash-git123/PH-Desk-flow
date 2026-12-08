import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { animate, m, useMotionValueEvent, useReducedMotion, useScroll, useSpring, useTransform, type MotionStyle, type MotionValue } from 'motion/react';
import { ArrowLeft, ArrowRight, Check, Keyboard, Monitor, MousePointer2 } from 'lucide-react';
import { capability, type Capability } from '@/config/site';
import { cn } from '@/lib/format';
import { useMinWidth } from '@/motion/MotionProvider';
import { ease } from '@/motion/presets';
import { AvailabilityBadge } from '@/components/ui/Badge';
import { RemoteScreen } from './ProductUI';

/**
 * Light Cloud White & Liquid Glass scroll-driven feature showcase.
 * Desktop (≥1024px, motion allowed): sticky stage over clean #F7F8F7 backdrop with white translucent cards
 * and Copper (#D18B55) active highlights. Tablet / mobile / reduced motion: clean horizontal snap carousel.
 */

const FEATURE_IDS = ['remote-desktop', 'remote-control', 'device-management', 'multi-device', 'permissions', 'authorization', 'monitoring', 'connectivity'];
const features = FEATURE_IDS.map((id) => capability(id)).filter((c): c is Capability => Boolean(c));
const N = features.length;
const pad = (n: number) => String(n).padStart(2, '0');

function Chip({ children, on }: { children: React.ReactNode; on?: boolean }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-heading text-[11px] font-semibold',
        on ? 'border-accent/40 bg-accent-soft text-accent-soft-fg' : 'border-line bg-bg-subtle text-fg-muted',
      )}
    >
      {children}
    </span>
  );
}

function MiniVisual({ id }: { id: string }) {
  switch (id) {
    case 'remote-desktop':
      return (
        <div className="h-full overflow-hidden rounded-xl border border-line">
          <RemoteScreen cursor={false} className="h-full w-full aspect-auto" />
        </div>
      );
    case 'remote-control':
      return (
        <div className="flex h-full flex-col justify-center gap-3">
          <div className="flex flex-wrap gap-2">
            <Chip on>
              <Check className="h-3 w-3" aria-hidden="true" /> Control on
            </Chip>
            <Chip>Control paused</Chip>
          </div>
          <div className="flex items-center gap-2.5 text-fg-muted">
            <MousePointer2 className="h-4 w-4 text-accent-ink" strokeWidth={1.75} aria-hidden="true" />
            <Keyboard className="h-4 w-4 text-accent-ink" strokeWidth={1.75} aria-hidden="true" />
            <span className="font-mono text-[10.5px]">Verified message by message</span>
          </div>
        </div>
      );
      case 'device-management':
        return (
          <div className="flex h-full flex-col justify-center gap-2.5">
            <span className="rounded-xl border border-accent bg-accent-soft py-2 text-center font-heading text-xs font-semibold text-fg-strong">Add This Computer</span>
            <span className="flex items-center justify-between font-mono text-[10.5px] text-fg-muted">
              <span>WIN-OFF-014</span>
              <span className="text-success">Enrolled</span>
            </span>
          </div>
        );
    case 'multi-device':
      return (
        <ul className="flex h-full flex-col justify-center divide-y divide-line text-xs">
          {[
            ['Office PC', true],
            ['Home Laptop', true],
            ['Warehouse terminal', false],
          ].map(([name, online]) => (
            <li key={String(name)} className="flex items-center justify-between py-1.5">
              <span className="flex items-center gap-2 font-medium text-fg-strong">
                <Monitor className="h-3.5 w-3.5 text-fg-muted" aria-hidden="true" />
                {name}
              </span>
              <span className={cn('flex items-center gap-1.5 font-mono text-[10.5px]', online ? 'text-success' : 'text-fg-subtle')}>
                <span className="h-1.5 w-1.5 rounded-full bg-current" />
                {online ? 'Online' : 'Offline'}
              </span>
            </li>
          ))}
        </ul>
      );
    case 'permissions':
      return (
        <div className="flex h-full flex-col justify-center gap-2">
          <div className="grid grid-cols-2 rounded-full border border-line bg-bg-subtle p-1 text-center font-heading text-[11px]">
            <span className="rounded-full py-1.5 text-fg-muted">View only</span>
            <span className="rounded-full bg-accent py-1.5 font-semibold text-white">Full control</span>
          </div>
          <span className="font-mono text-[10.5px] text-fg-muted">Decided per person and device</span>
        </div>
      );
    case 'authorization':
      return (
        <div className="flex h-full items-center justify-between gap-4 rounded-xl border border-line bg-bg-subtle px-4">
          <span>
            <span className="block font-heading text-xs font-semibold text-fg-strong">One-click connections</span>
            <span className="block font-mono text-[10px] text-fg-muted">Controlled by computer owner</span>
          </span>
          <span className="relative h-6 w-11 shrink-0 rounded-full bg-accent">
            <span className="absolute right-1 top-1 h-4 w-4 rounded-full bg-white shadow-xs" />
          </span>
        </div>
      );
    case 'monitoring':
      return (
        <ol className="flex h-full items-center justify-between font-mono text-[10.5px]">
          {['Connecting', 'Active', 'Ended'].map((s, i) => (
            <li key={s} className="flex flex-1 flex-col items-center gap-2 text-fg-muted">
              <span className="relative flex w-full items-center justify-center">
                {i > 0 && <span className="absolute right-1/2 h-px w-full bg-line-strong" />}
                <span className={cn('relative h-3 w-3 rounded-full border-2', i === 1 ? 'border-accent bg-accent' : 'border-line-strong bg-surface')} />
              </span>
              {s}
            </li>
          ))}
        </ol>
      );
    case 'connectivity':
      return (
        <div className="flex h-full flex-col justify-center gap-3 font-mono text-[11px] text-fg-muted">
          <div className="flex items-center gap-2 text-fg-strong">
            <span>Control</span>
            <span className="h-[3px] flex-1 rounded-full bg-accent" />
            <span>Orbit</span>
          </div>
          <div className="flex gap-2">
            <Chip on>Direct WebRTC</Chip>
            <Chip>TURN Relay</Chip>
          </div>
        </div>
      );
    default:
      return null;
  }
}

function CardBody({ c, i, detailStyle }: { c: Capability; i: number; detailStyle?: MotionStyle }) {
  const Icon = c.icon;
  return (
    <>
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] tracking-[0.1em] text-fg-subtle">
          {pad(i + 1)} / {pad(N)}
        </span>
        <AvailabilityBadge status={c.status} />
      </div>
      <div className="mt-4 h-[7.25rem] overflow-hidden">
        <MiniVisual id={c.id} />
      </div>
      <div className="mt-4 flex items-center gap-2 text-fg-muted">
        <Icon className="h-4 w-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
        <span className="font-mono text-[10.5px] uppercase tracking-[0.12em]">Capability</span>
      </div>
      <h3 className="display mt-1.5 text-[1.35rem] leading-[1.2] text-fg-strong">{c.title}</h3>
      <p className="mt-2 text-[0.875rem] leading-6 text-fg-muted">{c.summary}</p>
      <m.p className="mt-2 text-[0.79rem] leading-[1.4rem] text-fg-muted" style={detailStyle}>
        {c.detail}
      </m.p>
    </>
  );
}

function StageCard({ c, i, pos }: { c: Capability; i: number; pos: MotionValue<number> }) {
  const dist = useTransform(pos, (p) => i - p);
  const abs = useTransform(dist, (v) => Math.min(Math.abs(v), 2.2));
  const x = useTransform(dist, (v) => `calc(-50% + ${(v * 112).toFixed(3)}%)`);
  const scale = useTransform(abs, [0, 1, 2], [1.05, 0.95, 0.9]);
  const opacity = useTransform(abs, [0, 1, 1.55, 2], [1, 0.72, 0.2, 0]);
  const focus = useTransform(abs, [0, 1], [1, 0]);
  const zIndex = useTransform(abs, (v) => Math.round(30 - v * 10));
  const detailOpacity = useTransform(abs, [0, 0.55], [1, 0.3]);
  const style = { x, y: '-50%', scale, opacity, zIndex, '--focus': focus } as unknown as MotionStyle;
  return (
    <m.article
      className="glass-card absolute left-1/2 top-1/2 flex w-[clamp(290px,25vw,360px)] flex-col p-6 will-change-transform"
      style={style}
      role="group"
      aria-roledescription="feature"
      aria-label={`${i + 1} of ${N}: ${c.title}`}
    >
      <CardBody c={c} i={i} detailStyle={{ opacity: detailOpacity }} />
    </m.article>
  );
}

function Backdrop() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(#D9DEDE_1px,transparent_1px)] [background-size:28px_28px] opacity-45" />
      <div className="absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-accent/10 blur-[90px]" />
      <div className="absolute -right-24 bottom-1/4 h-80 w-80 rounded-full bg-white blur-[80px]" />
    </div>
  );
}

function PinnedShowcase() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const raw = useTransform(scrollYProgress, [0.06, 0.88], [0, N - 1], { clamp: true });
  const pos = useSpring(raw, { stiffness: 150, damping: 28, mass: 0.45 });
  const [active, setActive] = useState(0);
  useMotionValueEvent(pos, 'change', (v) => setActive(Math.min(N - 1, Math.max(0, Math.round(v)))));
  const stageScale = useTransform(scrollYProgress, [0.9, 1], [1, 0.96]);
  const stageY = useTransform(scrollYProgress, [0.9, 1], [0, -24]);
  const progress = useTransform(scrollYProgress, [0.06, 0.88], [0, 1], { clamp: true });

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    const target = top + (0.06 + (i / (N - 1)) * 0.82) * travel;
    const controls = animate(window.scrollY, target, { duration: 0.75, ease: ease.inOut, onUpdate: (v) => window.scrollTo(0, v) });
    const stop = () => {
      controls.stop();
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
    };
    window.addEventListener('wheel', stop, { passive: true, once: true });
    window.addEventListener('touchstart', stop, { passive: true, once: true });
    window.addEventListener('keydown', stop, { once: true });
    void controls.then(stop);
  };

  return (
    <section ref={ref} id="features-showcase" className="relative border-y border-line bg-bg-subtle text-fg" style={{ height: `${106 + (N - 1) * 34}vh` }} aria-labelledby="showcase-title">
      <div className="sticky top-0 flex h-dvh flex-col overflow-hidden">
        <Backdrop />
        <div className="container-page relative z-10 flex items-end justify-between gap-6 pt-20">
          <div>
            <p className="eyebrow">
              <span className="index">06</span> Feature Showcase
            </p>
            <h2 id="showcase-title" className="display mt-2 text-[clamp(1.7rem,3vw,2.4rem)] leading-[1.1] text-fg-strong">
              Eight core capabilities, step by step.
            </h2>
          </div>
          <p className="hidden font-mono text-xs uppercase tracking-[0.1em] text-fg-muted md:block" aria-live="polite">
            {pad(active + 1)} / {pad(N)} · {features[active]!.title}
          </p>
        </div>

        <m.div className="relative z-10 flex-1" style={{ scale: stageScale, y: stageY }}>
          {features.map((c, i) => (
            <StageCard key={c.id} c={c} i={i} pos={pos} />
          ))}
        </m.div>

        <div className="container-page relative z-10 pb-6">
          <div className="relative h-0.5 rounded-full bg-line">
            <m.span className="absolute inset-y-0 left-0 w-full origin-left rounded-full bg-accent" style={{ scaleX: progress }} />
          </div>
          <ol className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5" aria-label="Jump to a capability">
            {features.map((c, i) => (
              <li key={c.id}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={i === active ? 'true' : undefined}
                  className={cn('rounded-md px-1.5 py-0.5 font-mono text-[11px] uppercase tracking-[0.06em] transition-colors', i === active ? 'bg-accent-soft font-semibold text-accent-soft-fg' : 'text-fg-muted hover:text-fg-strong')}
                >
                  {pad(i + 1)} {c.title}
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

function SwipeShowcase() {
  const rowRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.index));
      },
      { root: row, threshold: 0.6 },
    );
    row.querySelectorAll('[data-index]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  const scrollToCard = (i: number) => {
    const row = rowRef.current;
    const el = row?.querySelector<HTMLElement>(`[data-index="${i}"]`);
    if (row && el) row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.clientWidth) / 2, behavior: 'smooth' });
  };

  return (
    <section id="features-showcase" className="relative overflow-hidden border-y border-line bg-bg-subtle py-16 text-fg" aria-labelledby="showcase-title-s">
      <Backdrop />
      <div className="container-page relative z-10">
        <p className="eyebrow">
          <span className="index">06</span> Feature Showcase
        </p>
        <h2 id="showcase-title-s" className="display mt-2.5 text-[clamp(1.7rem,6vw,2.4rem)] leading-[1.1] text-fg-strong">
          Eight core capabilities.
        </h2>
      </div>
      <ol ref={rowRef} className="relative z-10 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[9vw] pb-6 [scrollbar-width:none] sm:px-[22vw] [&::-webkit-scrollbar]:hidden" aria-label="Capabilities">
        {features.map((c, i) => (
          <li
            key={c.id}
            data-index={i}
            className={cn('glass-card relative flex w-[82vw] shrink-0 snap-center flex-col p-6 transition-[transform,opacity] duration-500 sm:w-[54vw]', i === active ? 'scale-100 opacity-100' : 'scale-[0.95] opacity-80')}
            style={{ '--focus': i === active ? 1 : 0 } as CSSProperties}
            aria-label={`${i + 1} of ${N}: ${c.title}`}
          >
            <CardBody c={c} i={i} />
          </li>
        ))}
      </ol>
      <div className="container-page relative z-10 flex items-center justify-between gap-4">
        <div className="flex gap-1.5" aria-hidden="true">
          {features.map((c, i) => (
            <span key={c.id} className={cn('h-1.5 rounded-full transition-all duration-300', i === active ? 'w-6 bg-accent' : 'w-2 bg-line-strong')} />
          ))}
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => scrollToCard(Math.max(0, active - 1))} disabled={active === 0} className="grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-surface text-fg-strong disabled:opacity-35" aria-label="Previous capability">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button type="button" onClick={() => scrollToCard(Math.min(N - 1, active + 1))} disabled={active === N - 1} className="grid h-10 w-10 place-items-center rounded-full border border-line-strong bg-surface text-fg-strong disabled:opacity-35" aria-label="Next capability">
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}

export function GlassShowcase() {
  const reduce = useReducedMotion();
  const wide = useMinWidth(1024);
  return wide && !reduce ? <PinnedShowcase /> : <SwipeShowcase />;
}

export const showcaseHeight = (pinned: boolean) => (pinned ? `${106 + (N - 1) * 34}vh` : 'auto');
