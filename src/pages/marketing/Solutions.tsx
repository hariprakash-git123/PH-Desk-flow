import type { ReactNode } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { capabilities, solutionAliases, solutions, workflow } from '@/config/site';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/format';
import { Reveal, RevealCard, TextReveal } from '@/motion/Reveal';
import { AvailabilityBadge } from '@/components/ui/Badge';
import { ButtonLink } from '@/components/ui/Button';
import { AccessTable } from '@/components/marketing/Diagrams';
import { ArrowLink, FinalCta, PageHero, SectionHead } from '@/components/marketing/Marketing';
import { BusinessWindow, ComputersView, DeviceAccessView, HistoryView, RemoteView, StreamerWindow, UICaption } from '@/components/marketing/ProductUI';

export function SolutionsIndex() {
  usePageMeta({ title: 'Solutions', description: 'How IT support teams, MSPs, businesses and remote employees use DeskFlow.' });
  return (
    <>
      <PageHero
        index="01"
        label="Solutions"
        title="One product. Five practical ways to help."
        intro="The software stays consistent across teams. What changes is who may reach which Windows computers, and what oversight you need afterward."
      />
      <section className="container-page py-16 sm:py-20">
        <div className="grid gap-6 md:grid-cols-2">
          {solutions.map((s, i) => {
            const Icon = s.icon;
            return (
              <RevealCard key={s.slug} delay={i * 0.06} className={cn('h-full', i === solutions.length - 1 && 'md:col-span-2')}>
                <div className="group/card lift flex h-full flex-col justify-between rounded-3xl border border-line bg-surface p-7 shadow-xs">
                  <div>
                    <div className="flex items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-2 rounded-full border border-[#E4DCD5] bg-[#F5F2EF] px-3 py-1 font-mono text-[11px] font-semibold text-accent-ink transition-colors duration-300 group-hover/card:border-accent/45">
                        <Icon className="h-3.5 w-3.5 text-accent transition-transform duration-300 group-hover/card:-translate-y-0.5" aria-hidden="true" />
                        {s.kicker}
                      </span>
                      <span className="font-mono text-xs text-fg-subtle">{String(i + 1).padStart(2, '0')}</span>
                    </div>
                    <h2 className="mt-5 font-heading text-2xl font-bold text-fg-strong">{s.title}</h2>
                    <p className="mt-2.5 text-[0.95rem] leading-7 text-fg-muted">{s.intro}</p>
                  </div>
                  <div className="mt-6 border-t border-line pt-4">
                    <ArrowLink to={`/solutions/${s.slug}`}>Explore {s.kicker.toLowerCase()} solution</ArrowLink>
                  </div>
                </div>
              </RevealCard>
            );
          })}
        </div>
      </section>
      <FinalCta />
    </>
  );
}

const visuals: Record<string, ReactNode> = {
  'it-support': (
    <BusinessWindow nav="computers" statusRight="Direct">
      <RemoteView control state="Connected" />
    </BusinessWindow>
  ),
  'managed-service-providers': <AccessTable />,
  'internal-it': (
    <BusinessWindow nav="history">
      <HistoryView />
    </BusinessWindow>
  ),
  business: <StreamerWindow state="enroll" className="mx-auto max-w-sm" />,
  'remote-assistance': (
    <BusinessWindow nav="computers">
      <DeviceAccessView on />
    </BusinessWindow>
  ),
};

export function SolutionDetail() {
  const { slug = '' } = useParams();
  const resolved = solutionAliases[slug] ?? slug;
  const s = solutions.find((x) => x.slug === resolved);
  usePageMeta({ title: s ? s.title : 'Solutions', description: s?.short });
  if (!s) return <Navigate to="/solutions" replace />;
  if (resolved !== slug) return <Navigate to={`/solutions/${resolved}`} replace />;
  const visual = visuals[s.slug] ?? (
    <BusinessWindow nav="computers">
      <ComputersView selected={0} />
    </BusinessWindow>
  );
  const isTable = s.slug === 'managed-service-providers';
  const relevantCapabilities = capabilities.filter((c) => c.status === 'available').slice(0, 4);

  return (
    <>
      <PageHero index={String(solutions.indexOf(s) + 1).padStart(2, '0')} label={`Solutions · ${s.kicker}`} title={s.title} intro={s.intro}>
        <div className="flex flex-wrap gap-3">
          <ButtonLink to="/register" size="lg" rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
            Start for Free
          </ButtonLink>
          <ButtonLink to="/contact" size="lg" variant="secondary">
            Talk to Us
          </ButtonLink>
        </div>
      </PageHero>

      <section className="container-page grid gap-10 py-16 lg:grid-cols-2 lg:gap-12">
        <div className="rounded-3xl border border-line bg-bg-subtle p-7">
          <p className="eyebrow">
            <span className="index">A</span> Common Challenges
          </p>
          <ol className="mt-5 divide-y divide-line">
            {s.problem.map((p, i) => (
              <RevealCard as="li" key={p} variant="fade" className="flex items-baseline gap-4 py-4">
                <span className="font-mono text-sm font-semibold text-fg-subtle">{String(i + 1).padStart(2, '0')}</span>
                <span className="text-[0.98rem] font-medium text-fg-strong">{p}</span>
              </RevealCard>
            ))}
          </ol>
        </div>
        <div className="rounded-3xl border border-line bg-surface p-7 shadow-card">
          <p className="eyebrow">
            <span className="index">B</span> How DeskFlow Helps
          </p>
          <ol className="mt-5 divide-y divide-line">
            {s.approach.map((a, i) => (
              <RevealCard as="li" key={a.title} className="flex items-start gap-4 py-4">
                <span className="mt-0.5 font-mono text-sm font-semibold text-accent-ink">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <p className="font-heading text-base font-bold text-fg-strong">{a.title}</p>
                  <p className="mt-1 text-sm leading-6 text-fg-muted">{a.text}</p>
                </div>
              </RevealCard>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-y border-line bg-bg-subtle">
        <div className="container-page grid items-center gap-12 py-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <div>
            <p className="eyebrow">
              <span className="index">C</span> In Practice
            </p>
            <h2 className="display mt-3 text-[clamp(1.75rem,3.2vw,2.5rem)] text-fg-strong">
              <TextReveal text="What it looks like on screen." />
            </h2>
            <p className="mt-4 max-w-md text-sm leading-7 text-fg-muted">
              Every connection follows the same verified seven-step lifecycle from device enrollment to session audit history.
            </p>
            <ol className="mt-7 grid grid-cols-7 overflow-hidden rounded-xl border border-line bg-surface">
              {workflow.map((w) => (
                <li key={w.n} className="border-l border-line px-1 py-2.5 text-center first:border-l-0" title={w.title}>
                  <span className="index">{w.n}</span>
                </li>
              ))}
            </ol>
            <div className="mt-6">
              <ArrowLink to="/#how-it-works">See the seven steps explained</ArrowLink>
            </div>
          </div>
          <Reveal variant={isTable ? 'fade' : 'mask'}>
            {visual}
            {!isTable && <UICaption />}
          </Reveal>
        </div>
      </section>

      <section className="container-page py-16" aria-labelledby="sol-cap-title">
        <SectionHead id="sol-cap-title" label="Verified Capabilities" title="Included controls for this workflow" size="md" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {relevantCapabilities.map((c, i) => (
            <RevealCard key={c.id} delay={i * 0.06} className="h-full">
              <div className="group/card lift flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl border border-[#E4DCD5] bg-[#F5F2EF] text-accent transition-all duration-300 group-hover/card:-translate-y-0.5 group-hover/card:border-accent/45 group-hover/card:text-accent-hover">
                    <c.icon className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                  </span>
                  <AvailabilityBadge status={c.status} />
                </div>
                <h3 className="mt-3.5 font-heading text-sm font-bold text-fg-strong">{c.title}</h3>
                <p className="mt-1.5 text-xs leading-5 text-fg-muted">{c.summary}</p>
              </div>
            </RevealCard>
          ))}
        </div>
      </section>

      <nav className="border-t border-line bg-bg-subtle py-12" aria-label="Other solutions">
        <div className="container-page">
          <p className="label">Other solutions</p>
          <ul className="mt-4 flex flex-wrap gap-3">
            {solutions
              .filter((o) => o.slug !== s.slug)
              .map((o) => (
                <li key={o.slug}>
                  <Link to={`/solutions/${o.slug}`} className="inline-flex rounded-xl border border-line bg-surface px-4 py-2 font-heading text-sm font-semibold text-fg-strong transition-colors hover:border-accent hover:text-accent-ink">
                    {o.title}
                  </Link>
                </li>
              ))}
            <li className="flex items-center px-2">
              <ArrowLink to="/solutions">All solutions</ArrowLink>
            </li>
          </ul>
        </div>
      </nav>
      <FinalCta />
    </>
  );
}
