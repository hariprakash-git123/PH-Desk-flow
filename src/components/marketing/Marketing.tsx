import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { facts } from '@/config/site';
import { cn } from '@/lib/format';
import { Reveal, RevealCard, TextReveal } from '@/motion/Reveal';
import { ButtonLink } from '../ui/Button';

/** Section marker + display heading + optional intro. */
export function SectionHead({
  index,
  label,
  title,
  intro,
  id,
  className,
  size = 'lg',
  align = 'left',
}: {
  index?: string;
  label: string;
  title: string;
  intro?: ReactNode;
  id?: string;
  className?: string;
  size?: 'md' | 'lg' | 'xl';
  align?: 'left' | 'center';
}) {
  const sizes = {
    md: 'text-[clamp(1.65rem,3vw,2.25rem)] leading-[1.12]',
    lg: 'text-[clamp(1.95rem,3.6vw,2.75rem)] leading-[1.1]',
    xl: 'text-[clamp(2.2rem,4.4vw,3.35rem)] leading-[1.08]',
  };
  return (
    <div className={cn(align === 'center' && 'mx-auto text-center', className)}>
      <Reveal as="p" className="eyebrow" variant="fade">
        {index && <span className="index">{index}</span>}
        {label}
      </Reveal>
      <h2 id={id} className={cn('display mt-3 text-fg-strong', sizes[size])}>
        <TextReveal text={title} />
      </h2>
      {intro && (
        <Reveal as="p" className={cn('mt-4 max-w-2xl text-[1rem] leading-7 text-fg-muted', align === 'center' && 'mx-auto')} delay={0.12}>
          {intro}
        </Reveal>
      )}
    </div>
  );
}

/** Clean Cloud White / Soft Background header for interior product pages. */
export function PageHero({ label, title, intro, children, index = '01' }: { label: string; title: string; intro: ReactNode; children?: ReactNode; index?: string }) {
  return (
    <section className="relative overflow-hidden border-b border-line bg-bg-subtle">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-accent/10 blur-3xl" aria-hidden="true" />
      <div className="container-page relative pb-12 pt-14 sm:pb-16 sm:pt-18">
        <Reveal as="p" className="eyebrow" variant="fade" immediate>
          <span className="index">{index}</span>
          {label}
        </Reveal>
        <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-end lg:gap-14">
          <h1 className="display text-[clamp(2.15rem,4.2vw,3.4rem)] leading-[1.08] text-fg-strong">
            <TextReveal text={title} immediate delay={0.05} stagger={0.06} />
          </h1>
          <div>
            <Reveal as="p" className="text-[1rem] leading-7 text-fg-muted" variant="fade-up" delay={0.2} immediate>
              {intro}
            </Reveal>
            {children && (
              <Reveal className="mt-6" delay={0.3} immediate>
                {children}
              </Reveal>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Arrow text link with smooth hover indicator. */
export function ArrowLink({ to, children, className, external }: { to: string; children: ReactNode; className?: string; external?: boolean }) {
  const Icon = external ? ArrowUpRight : ArrowRight;
  return (
    <Link to={to} className={cn('group inline-flex items-center gap-2 font-heading text-sm font-semibold text-fg-strong', className)}>
      <span className="link-underline">{children}</span>
      <Icon className="h-4 w-4 text-accent-ink transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true" />
    </Link>
  );
}

/** Real configuration specifications from PH Remote backend & agent. */
export function FactStrip({ className }: { className?: string; inverse?: boolean }) {
  return (
    <dl className={cn('grid grid-cols-2 gap-4 lg:grid-cols-4', className)}>
      {facts.map((f) => (
        <RevealCard key={f.label} variant="fade" className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
          <dt className="sr-only">{f.label}</dt>
          <dd>
            <span className="display text-[clamp(2rem,3.6vw,2.75rem)] leading-none text-fg-strong">
              {f.value}
              {f.unit && <span className="ml-1 font-mono text-sm font-semibold text-accent-ink">{f.unit}</span>}
            </span>
            <span className="mt-2.5 block text-xs leading-5 text-fg-muted">{f.label}</span>
          </dd>
        </RevealCard>
      ))}
    </dl>
  );
}

/** Clean specification rows. */
export function Spec({ rows, className }: { rows: Array<{ k: string; v: ReactNode }>; className?: string }) {
  return (
    <dl className={cn('divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface', className)}>
      {rows.map((r, i) => (
        <div key={`${i}-${r.k}`} className="grid gap-1 px-5 py-3.5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-6">
          <dt className="label">{r.k}</dt>
          <dd className="text-sm leading-6 text-fg">{r.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Clean Cloud White + Liquid Glass closing CTA band with Charcoal & Copper accents. */
export function FinalCta({ title = 'Ready to simplify remote support?', text = 'Create an organization, enroll Windows computers with Orbit and connect from Control in minutes.' }: { title?: string; text?: string }) {
  return (
    <section className="relative overflow-hidden border-t border-line bg-bg-subtle py-16 sm:py-20">
      <div className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-accent/12 blur-3xl" aria-hidden="true" />
      <div className="container-page relative">
        <div className="glass-panel grid items-center gap-8 rounded-3xl p-8 sm:p-12 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
          <div>
            <p className="eyebrow">Get Started</p>
            <h2 className="display mt-3 text-[clamp(1.85rem,3.6vw,2.8rem)] leading-[1.1] text-fg-strong">
              <TextReveal text={title} />
            </h2>
          </div>
          <Reveal delay={0.15}>
            <p className="text-[0.98rem] leading-7 text-fg-muted">{text}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink to="/register" size="lg" variant="primary" rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
                Start for Free
              </ButtonLink>
              <ButtonLink to="/contact" size="lg" variant="secondary">
                Contact Us
              </ButtonLink>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
