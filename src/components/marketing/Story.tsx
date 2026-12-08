import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { animate, AnimatePresence, m, useInView, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ShieldCheck } from 'lucide-react';
import { workflow } from '@/config/site';
import { cn } from '@/lib/format';
import { useMinWidth } from '@/motion/MotionProvider';
import { ease } from '@/motion/presets';
import { Reveal, TextReveal } from '@/motion/Reveal';
import { BusinessWindow, ComputersView, ConnectDialog, DeviceAccessView, HistoryView, RemoteView, StreamerWindow, UICaption } from './ProductUI';

function useAfter(ms: number) {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setDone(true), ms);
    return () => window.clearTimeout(t);
  }, [ms]);
  return done;
}

function Note({ children }: { children: ReactNode }) {
  return <p className="mt-3 rounded-r-lg border-l-2 border-accent bg-bg-subtle py-2 pl-3 pr-3 text-xs leading-6 text-fg-muted">{children}</p>;
}

function EnrollScene() {
  const added = useAfter(1700);
  return (
    <div className="mx-auto max-w-sm">
      <StreamerWindow state={added ? 'added' : 'enroll'} />
      <Note>Signing in issues a one-time 10-minute enrollment token. Orbit generates its own Ed25519 device key.</Note>
    </div>
  );
}

function SelectScene() {
  return (
    <BusinessWindow nav="computers">
      <ComputersView selected={0} pressing animateIn />
    </BusinessWindow>
  );
}

function RequestScene() {
  return (
    <div className="relative">
      <BusinessWindow nav="computers">
        <div className="opacity-35">
          <ComputersView selected={0} />
        </div>
      </BusinessWindow>
      <m.div className="absolute inset-0 grid place-items-center p-4" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: ease.out }}>
        <ConnectDialog animate />
      </m.div>
    </div>
  );
}

const checks = ['Organization membership verified', 'Per-computer access grant present', 'Plan concurrent session slot open', 'Target computer online'];
function ApprovalScene() {
  return (
    <div className="grid gap-4 @container sm:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <BusinessWindow nav="computers">
        <DeviceAccessView on animate />
      </BusinessWindow>
      <div className="self-center rounded-2xl border border-line bg-surface p-4">
        <p className="label">Service authorization checks</p>
        <ul className="mt-3 space-y-2.5">
          {checks.map((c, i) => (
            <m.li key={c} className="flex gap-2.5 text-xs text-fg" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.15, duration: 0.35, ease: ease.out }}>
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink" aria-hidden="true" />
              {c}
            </m.li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ConnectScene() {
  const connected = useAfter(1500);
  const stages = ['One-time ticket', 'ICE signaling', 'DTLS-SRTP WebRTC'];
  return (
    <div>
      <BusinessWindow nav="computers" statusRight={connected ? 'Direct' : 'Negotiating…'}>
        <RemoteView state={connected ? 'Connected' : 'Connecting'} />
      </BusinessWindow>
      <ol className="mt-3 grid grid-cols-3 overflow-hidden rounded-xl border border-line bg-surface">
        {stages.map((s, i) => (
          <m.li key={s} className="border-l border-line px-2 py-2.5 text-center font-mono text-[10px] uppercase leading-tight tracking-[0.06em] text-fg-muted first:border-l-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 + i * 0.3 }}>
            <span className="index mb-1 block">{String(i + 1).padStart(2, '0')}</span>
            {s}
          </m.li>
        ))}
      </ol>
    </div>
  );
}

function InputScene() {
  return (
    <div>
      <BusinessWindow nav="computers" statusRight="Direct">
        <RemoteView control state="Connected" />
      </BusinessWindow>
      <Note>Mouse and keyboard travel on their own data channel. Orbit checks every input event locally.</Note>
    </div>
  );
}

function EndScene() {
  const ended = useAfter(1100);
  return (
    <BusinessWindow nav={ended ? 'history' : 'computers'} statusRight={ended ? 'Session ended' : 'Direct'}>
      <div className="relative">
        <div className={ended ? 'invisible' : undefined} aria-hidden={ended || undefined}>
          <RemoteView state="Connected" />
        </div>
        {ended && (
          <div className="absolute inset-0">
            <HistoryView highlightFirst fresh />
          </div>
        )}
      </div>
    </BusinessWindow>
  );
}

const scenes: ComponentType[] = [EnrollScene, SelectScene, RequestScene, ApprovalScene, ConnectScene, InputScene, EndScene];

function StepBar({ progress, index, total }: { progress: MotionValue<number>; index: number; total: number }) {
  const scaleX = useTransform(progress, [index / total, (index + 1) / total], [0, 1], { clamp: true });
  return <m.span className="absolute inset-x-0 bottom-0 h-[2px] origin-left bg-accent" style={{ scaleX }} aria-hidden="true" />;
}

function Header({ center }: { center?: boolean }) {
  return (
    <div className={cn('max-w-xl', center && 'mx-auto text-center')}>
      <Reveal as="p" className="eyebrow" variant="fade">
        <span className="index">02</span> How DeskFlow Works
      </Reveal>
      <h2 className="display mt-3 text-[clamp(1.85rem,3.5vw,2.75rem)] leading-[1.1] text-fg-strong">
        <TextReveal text="Seven steps from setup to session record." />
      </h2>
    </div>
  );
}

function PinnedStory() {
  const ref = useRef<HTMLElement>(null);
  const total = workflow.length;
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [step, setStep] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (v) => setStep(Math.min(total - 1, Math.max(0, Math.floor(v * total)))));
  const current = workflow[step]!;
  const Scene = scenes[step]!;

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const travel = el.offsetHeight - window.innerHeight;
    const controls = animate(window.scrollY, top + ((i + 0.5) / total) * travel, { duration: 0.85, ease: ease.inOut, onUpdate: (v) => window.scrollTo(0, v) });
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
    <section ref={ref} id="how-it-works" className="relative border-y border-line bg-bg-subtle" style={{ height: '320vh' }} aria-labelledby="how-title">
      <div className="sticky top-0 flex h-dvh flex-col overflow-hidden pt-16">
        <div className="container-page grid flex-1 grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] items-center gap-14 py-8">
          <div>
            <span id="how-title" className="sr-only">
              How DeskFlow works
            </span>
            <Header />
            <ol className="mt-8 border-t border-line">
              {workflow.map((s, i) => (
                <li key={s.n} className="border-b border-line">
                  <button type="button" onClick={() => goTo(i)} aria-current={i === step ? 'step' : undefined} className="relative flex h-10 w-full items-center gap-4 text-left">
                    <StepBar progress={scrollYProgress} index={i} total={total} />
                    <span className={cn('font-mono text-xs font-semibold transition-colors', i <= step ? 'text-accent-ink' : 'text-fg-subtle')}>{s.n}</span>
                    <span className={cn('font-heading text-sm font-semibold transition-colors', i === step ? 'text-fg-strong' : 'text-fg-muted')}>{s.title}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="relative mt-5 h-24" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <m.div key={step} className="absolute inset-0" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }} transition={{ duration: 0.25, ease: ease.out }}>
                  <p className="text-sm leading-6 text-fg-muted">{current.text}</p>
                  {current.note && <p className="mt-1.5 text-xs leading-5 text-fg-subtle">{current.note}</p>}
                </m.div>
              </AnimatePresence>
            </div>
          </div>
          <div className="relative">
            <div className="relative min-h-[24rem]">
              <AnimatePresence mode="wait">
                <m.div key={step} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12, transition: { duration: 0.2, ease: ease.inOut } }} transition={{ duration: 0.4, ease: ease.out }}>
                  <Scene />
                </m.div>
              </AnimatePresence>
            </div>
            <UICaption />
          </div>
        </div>
      </div>
    </section>
  );
}

function SceneOnView({ Scene }: { Scene: ComponentType }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  return (
    <div ref={ref} className="ph-scene">
      <Scene key={inView ? 'live' : 'idle'} />
    </div>
  );
}

function StackedStory() {
  return (
    <section id="how-it-works" className="border-y border-line bg-bg-subtle py-20" aria-labelledby="how-title-s">
      <div className="container-page">
        <span id="how-title-s" className="sr-only">
          How DeskFlow works
        </span>
        <Header />
        <ol className="mt-12 space-y-16">
          {workflow.map((s, i) => {
            const Scene = scenes[i]!;
            return (
              <li key={s.n} className={cn('grid items-center gap-8 md:gap-12', i % 2 ? 'md:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]' : 'md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]')}>
                <Reveal className={cn(i % 2 === 1 && 'md:order-2')}>
                  <span className="inline-flex rounded-full border border-accent/35 bg-accent-soft px-3 py-1 font-mono text-xs font-semibold text-accent-soft-fg">{s.n}</span>
                  <h3 className="mt-3 font-heading text-xl font-bold text-fg-strong">{s.title}</h3>
                  <p className="mt-2 text-[0.95rem] leading-7 text-fg-muted">{s.text}</p>
                  {s.note && <p className="mt-2 text-xs leading-5 text-fg-subtle">{s.note}</p>}
                </Reveal>
                <Reveal variant="fade" className={cn(i % 2 === 1 && 'md:order-1')}>
                  <SceneOnView Scene={Scene} />
                </Reveal>
              </li>
            );
          })}
        </ol>
        <UICaption />
      </div>
    </section>
  );
}

export function SessionStory({ pinned = true }: { pinned?: boolean }) {
  const reduce = useReducedMotion();
  const wide = useMinWidth(1024);
  return pinned && wide && !reduce ? <PinnedStory /> : <StackedStory />;
}
