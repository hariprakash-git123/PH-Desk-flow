import { lazy, Suspense } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Check, Headphones, ShieldCheck, Zap } from 'lucide-react';
import { capabilities, homeFaq, pricingTiers, products, securityControls, solutions } from '@/config/site';
import { usePageMeta } from '@/hooks/usePageMeta';
import { useMinWidth } from '@/motion/MotionProvider';
import { useReducedMotion } from 'motion/react';
import { Reveal, RevealCard, TextReveal } from '@/motion/Reveal';
import { AvailabilityBadge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { Accordion } from '@/components/ui/Data';
import { AccessTable } from '@/components/marketing/Diagrams';
import { CapabilityStack } from '@/components/marketing/CapabilityStack';
import { ArrowLink, FactStrip, FinalCta, SectionHead } from '@/components/marketing/Marketing';
import { PortalMini } from '@/components/marketing/PortalMini';
import { BusinessWindow, ComputersView, StreamerWindow, UICaption } from '@/components/marketing/ProductUI';
// EXPERIMENT (reversible): 3D laptop hero visual. Original: <HeroDashboardPreview /> from ProductUI.
// Rollback: backups/hero-before-3d-experiment/ROLLBACK.md
import { HeroLaptop3D } from '@/components/marketing/HeroLaptop3D';

const GlassShowcase = lazy(() => import('@/components/marketing/GlassShowcase').then((mod) => ({ default: mod.GlassShowcase })));
const SessionStory = lazy(() => import('@/components/marketing/Story').then((mod) => ({ default: mod.SessionStory })));

function ShowcasePlaceholder() {
  const reduce = useReducedMotion();
  const wide = useMinWidth(1024);
  return <div className="border-y border-line bg-bg-subtle" style={{ height: wide && !reduce ? '344vh' : '40rem' }} aria-hidden="true" />;
}

const highlights = [
  {
    icon: Zap,
    title: 'Blazing Fast Performance',
    text: 'Direct peer-to-peer WebRTC H.264 screen streaming with a dedicated low-latency mouse and keyboard channel.',
  },
  {
    icon: ShieldCheck,
    title: 'Enterprise-Grade Security',
    text: 'Owner-approved access, Argon2id accounts, Ed25519 device keys, per-computer grants and DTLS-SRTP encryption.',
  },
  {
    icon: Headphones,
    title: 'Direct Support & Audit Trail',
    text: 'Full session history, organization audit logs and direct contact with the DeskFlow engineering team.',
  },
];

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line bg-bg-subtle/60">
      <div className="pointer-events-none absolute -right-28 -top-28 h-[24rem] w-[24rem] rounded-full bg-accent/10 blur-[100px]" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-white blur-[70px]" aria-hidden="true" />

      <div className="container-page relative py-14 sm:py-20 lg:py-22">
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-14">
          <div>
            <Reveal as="p" variant="fade" immediate className="inline-flex items-center gap-2 rounded-full border border-accent/35 bg-accent-soft px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.1em] text-accent-soft-fg">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              DeskFlow · Windows Remote Access
            </Reveal>

            <h1 className="display mt-6 text-[clamp(2.65rem,5vw,4.25rem)] leading-[1.04] text-fg-strong">
              <span className="block">
                <TextReveal text="Remote Access." immediate delay={0.04} stagger={0.06} />
              </span>
              <span className="block text-accent">
                <TextReveal text="Made Simple." immediate delay={0.22} stagger={0.06} />
              </span>
            </h1>

            <Reveal as="p" variant="fade-up" immediate delay={0.35} className="mt-5 max-w-lg text-lg leading-8 text-fg-muted">
              Peak performance. Complete control. Anywhere, anytime. Connect to the Windows computers you support — only when their owner allows it.
            </Reveal>

            <Reveal immediate delay={0.45} className="mt-8 flex flex-wrap gap-3.5">
              <ButtonLink to="/register" size="lg" variant="primary" rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
                Start for Free
              </ButtonLink>
              <ButtonLink to="/product" size="lg" variant="secondary">
                Explore Product
              </ButtonLink>
            </Reveal>

            <Reveal immediate delay={0.55} variant="fade">
              <ul className="mt-9 flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-5 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-muted">
                <li>Windows apps</li>
                <li aria-hidden="true">·</li>
                <li>WebRTC · DTLS-SRTP</li>
                <li aria-hidden="true">·</li>
                <li>Owner-approved</li>
                <li aria-hidden="true">·</li>
                <li>Audit log</li>
              </ul>
            </Reveal>
          </div>

          <div className="ph-scene">
            <HeroLaptop3D />
          </div>
        </div>

        {/* Trust / feature highlights — solid clean white cards with subtle borders and soft shadows */}
        <div className="mt-14 grid gap-4 sm:grid-cols-3">
          {highlights.map((item, idx) => (
            <RevealCard key={item.title} delay={idx * 0.06} className="h-full">
              <div className="group/card lift h-full rounded-2xl border border-line bg-surface p-5 shadow-xs">
                <div className="flex items-start gap-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#E4DCD5] bg-[#F5F2EF] text-accent transition-all duration-300 group-hover/card:-translate-y-0.5 group-hover/card:border-accent/45 group-hover/card:text-accent-hover">
                    <item.icon className="h-4.5 w-4.5" strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-heading text-sm font-bold text-fg-strong">{item.title}</h2>
                    <p className="mt-1 text-xs leading-5 text-fg-muted">{item.text}</p>
                  </div>
                </div>
              </div>
            </RevealCard>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Home() {
  usePageMeta({ title: 'DeskFlow — Remote Access. Made Simple.' });
  const business = products.find((p) => p.id === 'business')!;
  const streamer = products.find((p) => p.id === 'streamer')!;
  const portal = products.find((p) => p.id === 'portal')!;

  return (
    <>
      <Hero />

      {/* 1. Product Introduction */}
      <section className="border-b border-line bg-bg" aria-labelledby="platform-title">
        <div className="container-page py-20 sm:py-24">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:items-end">
            <SectionHead id="platform-title" index="01" label="Product Introduction" title="Three focused applications. One coherent workflow." />
            <Reveal as="p" className="max-w-md text-[0.98rem] leading-7 text-fg-muted" delay={0.12}>
              Control initiates connections. Orbit enforces session permissions on the remote computer. The Web Portal keeps people, grants and logs organized.
            </Reveal>
          </div>

          <div className="mt-14 grid gap-8 lg:grid-cols-12">
            <RevealCard delay={0} className="lg:col-span-7 lg:row-span-2">
              <div className="lift flex h-full flex-col justify-between rounded-3xl border border-line bg-surface p-6 shadow-xs sm:p-7">
                <div>
                  <BusinessWindow nav="computers">
                    <ComputersView selected={0} />
                  </BusinessWindow>
                </div>
                <div className="mt-6 flex items-start gap-4">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#E4DCD5] bg-[#F5F2EF] font-heading text-lg font-bold text-accent">{business.code}</span>
                  <div>
                    <h3 className="font-heading text-xl font-bold text-fg-strong">{business.name}</h3>
                    <p className="font-heading text-xs font-semibold uppercase tracking-[0.08em] text-accent">{business.role}</p>
                    <p className="mt-2 text-sm leading-6 text-fg-muted">{business.description}</p>
                  </div>
                </div>
              </div>
            </RevealCard>

            {[streamer, portal].map((p, idx) => (
              <RevealCard key={p.id} delay={(idx + 1) * 0.08} className="lg:col-span-5">
                <div className="lift h-full rounded-3xl border border-line bg-surface p-6 shadow-xs">
                  <div className="grid gap-5 sm:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] sm:items-center lg:grid-cols-1 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                    <div>{p.id === 'streamer' ? <StreamerWindow state="added" /> : <PortalMini />}</div>
                    <div>
                      <span className="index">{p.code}</span>
                      <h3 className="mt-1 font-heading text-lg font-bold text-fg-strong">{p.name}</h3>
                      <p className="font-heading text-xs font-semibold text-accent">{p.role}</p>
                      <p className="mt-2 text-sm leading-6 text-fg-muted">{p.description}</p>
                    </div>
                  </div>
                </div>
              </RevealCard>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
            <UICaption />
            <ArrowLink to="/product">Explore how the three apps work together</ArrowLink>
          </div>
        </div>
      </section>

      {/* 2. How PH Remote Works */}
      <Suspense fallback={<div className="min-h-dvh border-y border-line bg-bg-subtle" aria-hidden="true" />}>
        <SessionStory pinned={false} />
      </Suspense>

      {/* 3. Product Capabilities */}
      <section className="border-b border-line bg-bg" aria-labelledby="capabilities-title">
        <div className="container-page py-20 sm:py-24">
          <div className="mx-auto flex max-w-3xl flex-wrap items-end justify-between gap-6">
            <SectionHead
              id="capabilities-title"
              index="03"
              label="Capabilities"
              title="Built for reliable support, labelled honestly."
              intro="Every capability shipped today is marked Available. Items in progress or planned are marked transparently."
            />
            <ArrowLink to="/features">View full capability matrix</ArrowLink>
          </div>
          <CapabilityStack items={capabilities.slice(0, 6)} />
        </div>
      </section>

      {/* 4. Business Use Cases */}
      <section className="border-b border-line bg-bg-subtle" aria-labelledby="uses-title">
        <div className="container-page py-20 sm:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead id="uses-title" index="04" label="Business Use Cases" title="One platform for every support workflow." />
            <ArrowLink to="/solutions">Explore all solutions</ArrowLink>
          </div>
          <ol className="mt-10 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
            {solutions.map((s, i) => (
              <RevealCard as="li" key={s.slug}>
                <Link to={`/solutions/${s.slug}`} className="row-hover group grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-4 px-6 py-5 sm:grid-cols-[3.5rem_minmax(0,1.05fr)_minmax(0,1fr)_auto] sm:gap-8">
                  <span className="font-mono text-xs text-fg-subtle">{String(i + 1).padStart(2, '0')}</span>
                  <span>
                    <span className="block font-mono text-[10.5px] uppercase tracking-[0.08em] text-accent-ink">{s.kicker}</span>
                    <span className="mt-0.5 block font-heading text-lg font-bold text-fg-strong transition-colors group-hover:text-accent-ink sm:text-xl">{s.title}</span>
                  </span>
                  <span className="hidden text-sm leading-6 text-fg-muted sm:block">{s.short}</span>
                  <ArrowRight className="h-4.5 w-4.5 text-fg-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:text-accent-ink" aria-hidden="true" />
                </Link>
              </RevealCard>
            ))}
          </ol>
        </div>
      </section>

      {/* 5. Security Overview */}
      <section className="bg-bg" aria-labelledby="security-title">
        <div className="container-page py-20 sm:py-24">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-16">
            <div>
              <SectionHead
                id="security-title"
                index="05"
                label="Security Overview"
                title="Access is granted, never assumed."
                intro="Controls verified directly in Control, Orbit, and the API service — no unverified marketing claims."
                size="md"
              />
              <div className="mt-7">
                <ButtonLink to="/security" variant="secondary" rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
                  Read security architecture
                </ButtonLink>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
              <div className="grid grid-cols-[5.5rem_minmax(0,1fr)_auto] gap-3 border-b border-line bg-bg-subtle px-5 py-3 font-mono text-[11px] uppercase tracking-[0.08em] text-fg-muted">
                <span>Area</span>
                <span>Control</span>
                <span>Status</span>
              </div>
              <ul className="divide-y divide-line">
                {securityControls.slice(0, 7).map((c) => (
                  <RevealCard as="li" key={c.control} variant="fade" className="grid grid-cols-[5.5rem_minmax(0,1fr)_auto] items-center gap-3 px-5 py-3.5">
                    <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-fg-subtle">{c.area}</span>
                    <span className="text-sm leading-6 text-fg">{c.control}</span>
                    <AvailabilityBadge status={c.status} />
                  </RevealCard>
                ))}
              </ul>
            </div>
          </div>

          <FactStrip className="mt-12" />

          <div className="mt-16 grid items-center gap-12 lg:grid-cols-[minmax(0,0.88fr)_minmax(0,1.12fr)] lg:gap-16">
            <SectionHead
              label="Session Enforcement"
              title="View only means view only."
              intro="Grants are scoped per teammate and computer. Orbit checks each message locally before forwarding input."
              size="md"
            />
            <Reveal>
              <AccessTable />
            </Reveal>
          </div>
        </div>
      </section>

      {/* 6. Interactive Feature Showcase */}
      <Suspense fallback={<ShowcasePlaceholder />}>
        <GlassShowcase />
      </Suspense>

      {/* 7. Pricing Preview */}
      <section className="border-b border-line bg-bg" aria-labelledby="pricing-preview-title">
        <div className="container-page py-20 sm:py-24">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHead
              id="pricing-preview-title"
              index="07"
              label="Pricing Preview"
              title="Start free. Scale when ready."
              intro="Begin on the Free plan. Pro pricing is coming soon and Enterprise is priced with our team."
            />
            <ArrowLink to="/pricing">Compare all plans</ArrowLink>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {pricingTiers.map((t, idx) => (
              <RevealCard key={t.id} delay={idx * 0.06} className="h-full">
                <div className={`lift flex h-full flex-col rounded-2xl border bg-surface p-6 shadow-xs ${t.highlight ? 'border-accent ring-1 ring-accent/25' : 'border-line'}`}>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-heading text-lg font-bold text-fg-strong">{t.name}</h3>
                    {t.highlight && <span className="rounded-full border border-[#D4B39E] bg-[#F5EAE2] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#874523]">Popular</span>}
                  </div>
                  <p className="mt-1.5 text-xs leading-5 text-fg-muted">{t.description}</p>
                  <p className="mt-5 font-heading text-2xl font-bold text-fg-strong">
                    {t.monthly === 0 ? 'Free' : t.priceLabel}
                  </p>
                  <ul className="mt-5 flex-1 space-y-2 border-t border-line pt-4">
                    {t.limits.map((l) => (
                      <li key={l} className="flex items-start gap-2 text-xs text-fg-muted">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                        {l}
                      </li>
                    ))}
                  </ul>
                  <ButtonLink to={t.cta.to} size="sm" variant={t.highlight ? 'primary' : 'secondary'} className="mt-6 w-full">
                    {t.cta.label}
                  </ButtonLink>
                </div>
              </RevealCard>
            ))}
          </div>
        </div>
      </section>

      {/* 8. FAQ */}
      <section className="bg-bg" aria-labelledby="home-faq-title">
        <div className="container-page grid gap-12 py-20 sm:py-24 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
          <div>
            <SectionHead id="home-faq-title" index="08" label="FAQ" title="Common questions, answered clearly." size="md" />
            <div className="mt-6 flex flex-col gap-2.5">
              <ArrowLink to="/resources">Browse getting started guide</ArrowLink>
              <ArrowLink to="/contact">Contact our team</ArrowLink>
            </div>
          </div>
          <Reveal>
            <Accordion items={homeFaq} />
          </Reveal>
        </div>
      </section>

      {/* 9. Final CTA */}
      <FinalCta />
    </>
  );
}
