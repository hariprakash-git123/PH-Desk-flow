import type { ReactNode } from 'react';
import { capabilities, type Capability } from '@/config/site';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Reveal, RevealCard, TextReveal } from '@/motion/Reveal';
import { AvailabilityBadge } from '@/components/ui/Badge';
import { AccessTable, ArchitectureDiagram } from '@/components/marketing/Diagrams';
import { FinalCta, PageHero } from '@/components/marketing/Marketing';
import { BusinessWindow, RemoteView, UICaption } from '@/components/marketing/ProductUI';

const groups: Array<{ id: Capability['group']; label: string; title: string; visual?: ReactNode }> = [
  {
    id: 'access',
    label: 'Remote access',
    title: 'See it. Then, if allowed, touch it.',
    visual: (
      <>
        <BusinessWindow nav="computers" statusRight="Direct">
          <RemoteView control state="Connected" />
        </BusinessWindow>
        <UICaption />
      </>
    ),
  },
  { id: 'devices', label: 'Computers', title: 'Every computer, accounted for.' },
  { id: 'control', label: 'Control', title: 'Who reaches what is a decision, not a default.', visual: <AccessTable /> },
  { id: 'records', label: 'Records', title: 'Every session lifecycle recorded.' },
  { id: 'network', label: 'Networks', title: 'Peer-to-peer across networks.', visual: <ArchitectureDiagram /> },
  { id: 'roadmap', label: 'Roadmap', title: 'Planned items, marked openly.' },
];

export default function Features() {
  usePageMeta({ title: 'Features', description: 'Every DeskFlow capability with its status: available, partial or planned.' });
  let counter = 0;
  return (
    <>
      <PageHero
        index="01"
        label="Capabilities"
        title="Every capability, with its live status."
        intro="Capabilities labeled Available ship in Control, Orbit, and the API service today. Partial and Planned capabilities are marked clearly."
      >
        <div className="flex flex-wrap items-center gap-3 text-sm text-fg-muted">
          <AvailabilityBadge status="available" /> shipped
          <AvailabilityBadge status="partial" /> partial
          <AvailabilityBadge status="planned" /> planned
        </div>
      </PageHero>

      <div className="container-page grid gap-12 py-16 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-14">
        <nav className="hidden lg:block" aria-label="Capability groups">
          <ol className="sticky top-24 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {groups.map((g, i) => (
              <li key={g.id}>
                <a href={`#${g.id}`} className="group flex items-center gap-3 px-4 py-3 font-heading text-xs font-semibold text-fg-muted transition-colors hover:bg-bg-subtle hover:text-fg-strong">
                  <span className="font-mono text-[11px] text-fg-subtle group-hover:text-accent-ink">{String(i + 1).padStart(2, '0')}</span>
                  {g.label}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="space-y-20">
          {groups.map((g, gi) => {
            const items = capabilities.filter((c) => c.group === g.id);
            return (
              <section key={g.id} id={g.id} className="scroll-mt-24" aria-labelledby={`${g.id}-title`}>
                <Reveal as="p" className="eyebrow" variant="fade">
                  <span className="index">{String(gi + 1).padStart(2, '0')}</span>
                  {g.label}
                </Reveal>
                <h2 id={`${g.id}-title`} className="display mt-2.5 max-w-3xl text-[clamp(1.75rem,3.2vw,2.5rem)] text-fg-strong">
                  <TextReveal text={g.title} />
                </h2>
                <div className={g.visual ? 'mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]' : 'mt-8'}>
                  <ol className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
                    {items.map((c) => {
                      counter += 1;
                      return (
                        <RevealCard as="li" key={c.id} className="px-5 py-5">
                          <div className="grid grid-cols-[2.25rem_minmax(0,1fr)] gap-3">
                            <span className="font-mono text-xs text-fg-subtle">{String(counter).padStart(2, '0')}</span>
                            <div>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <h3 className="font-heading text-base font-bold text-fg-strong">{c.title}</h3>
                                <AvailabilityBadge status={c.status} />
                              </div>
                              <p className="mt-2 text-sm leading-6 text-fg-muted">{c.detail}</p>
                              {c.statusNote && <p className="mt-2.5 rounded-r-lg border-l-2 border-accent bg-bg-subtle px-3 py-1.5 text-xs leading-5 text-fg-muted">{c.statusNote}</p>}
                            </div>
                          </div>
                        </RevealCard>
                      );
                    })}
                  </ol>
                  {g.visual && (
                    <Reveal variant="fade" className="xl:pt-1">
                      {g.visual}
                    </Reveal>
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </div>

      <FinalCta />
    </>
  );
}
