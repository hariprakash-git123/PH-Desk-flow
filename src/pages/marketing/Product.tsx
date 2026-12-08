import type { ReactNode } from 'react';
import { products, workflow } from '@/config/site';
import { usePageMeta } from '@/hooks/usePageMeta';
import { cn } from '@/lib/format';
import { Parallax, Reveal, RevealCard } from '@/motion/Reveal';
import { ArchitectureDiagram } from '@/components/marketing/Diagrams';
import { ArrowLink, FinalCta, PageHero, SectionHead, Spec } from '@/components/marketing/Marketing';
import { PortalMini } from '@/components/marketing/PortalMini';
import { BusinessWindow, ComputersView, RemoteView, StreamerWindow, UICaption } from '@/components/marketing/ProductUI';
import { GlassShowcase } from '@/components/marketing/GlassShowcase';

const details: Record<string, { runs: string; users: string; talks: string; visual: ReactNode }> = {
  business: {
    runs: 'Windows desktop (native viewer app)',
    users: 'Technicians, admins — anyone who connects',
    talks: 'DeskFlow service (HTTPS, WebSocket) · remote computer (WebRTC)',
    visual: (
      <div className="grid gap-4">
        <BusinessWindow nav="computers" statusRight="Direct">
          <RemoteView control state="Connected" />
        </BusinessWindow>
        <div className="ml-auto w-[88%]">
          <BusinessWindow nav="computers">
            <ComputersView selected={0} />
          </BusinessWindow>
        </div>
      </div>
    ),
  },
  streamer: {
    runs: 'Windows, on every computer you want to reach',
    users: 'Installed once by the computer owner to enroll',
    talks: 'DeskFlow service (HTTPS, WebSocket with Ed25519 key) · viewer (WebRTC)',
    visual: (
      <div className="grid gap-4 sm:grid-cols-2">
        <StreamerWindow state="enroll" />
        <div className="sm:pt-10">
          <StreamerWindow state="added" />
        </div>
      </div>
    ),
  },
  portal: {
    runs: 'Any modern web browser — right here on this site',
    users: 'Owners, admins and team members managing inventory & logs',
    talks: 'DeskFlow service (HTTPS). Does not stream screens or remote input.',
    visual: <PortalMini />,
  },
};

export default function Product() {
  usePageMeta({ title: 'Product', description: 'Control, Orbit and the DeskFlow web portal: distinct apps built for remote Windows support.' });
  return (
    <>
      <PageHero
        index="01"
        label="Product Overview"
        title="Three apps, each with a clear boundary."
        intro="Control is for the technician’s desk. Orbit runs on the Windows computer being supported. The Web Portal manages permissions and records — it never streams screens."
      />

      {products.map((p, i) => {
        const d = details[p.id]!;
        const flip = i % 2 === 1;
        return (
          <section key={p.id} className={cn('border-b border-line', flip ? 'bg-bg-subtle' : 'bg-bg')} aria-labelledby={`${p.id}-title`}>
            <div className="container-page grid items-center gap-12 py-20 lg:grid-cols-2 lg:gap-16">
              <div className={cn(flip && 'lg:order-2')}>
                <Reveal variant="fade">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-accent/35 bg-accent-soft font-heading text-xl font-bold text-accent-soft-fg">
                    {p.code}
                  </span>
                </Reveal>
                <Reveal as="p" className="label mt-5" variant="fade">
                  {p.audience}
                </Reveal>
                <Reveal>
                  <h2 id={`${p.id}-title`} className="display mt-2 text-[clamp(1.9rem,3.6vw,2.75rem)] text-fg-strong">
                    {p.name}
                  </h2>
                  <p className="mt-1 font-heading text-sm font-semibold text-accent-ink">{p.role}</p>
                  <p className="mt-3 max-w-lg text-[0.98rem] leading-7 text-fg-muted">{p.description}</p>
                </Reveal>
                <ul className="mt-7 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                  {p.responsibilities.map((r, ri) => (
                    <RevealCard as="li" key={r} variant="fade" className="flex items-center gap-4 px-5 py-3 text-sm text-fg">
                      <span className="font-mono text-xs text-accent-ink">{String(ri + 1).padStart(2, '0')}</span>
                      {r}
                    </RevealCard>
                  ))}
                </ul>
                <Spec
                  className="mt-6"
                  rows={[
                    { k: 'Runs on', v: d.runs },
                    { k: 'Used by', v: d.users },
                    { k: 'Talks to', v: d.talks },
                  ]}
                />
              </div>
              <div className={cn(flip && 'lg:order-1')}>
                <Reveal variant="mask">
                  <Parallax distance={12}>{d.visual}</Parallax>
                </Reveal>
                <UICaption />
              </div>
            </div>
          </section>
        );
      })}

      {/* Connection Architecture */}
      <section className="container-page grid items-center gap-12 py-20 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16" aria-labelledby="arch-title">
        <div>
          <SectionHead
            id="arch-title"
            index="02"
            label="Connection Architecture"
            title="Signaling in the middle. Encrypted media peer to peer."
            intro="The DeskFlow service authenticates users, verifies access grants, and relays signaling. Screen capture and input travel over WebRTC directly between Control and Orbit."
            size="md"
          />
          <div className="mt-7 flex flex-col gap-3">
            <ArrowLink to="/security">Inspect security controls</ArrowLink>
            <ArrowLink to="/features">View all capabilities &amp; roadmap</ArrowLink>
            <ArrowLink to="/downloads">Windows downloads &amp; setup</ArrowLink>
          </div>
        </div>
        <Reveal variant="fade">
          <ArchitectureDiagram />
        </Reveal>
      </section>

      {/* Remote Access Workflow */}
      <section className="border-t border-line bg-bg-subtle py-20" aria-labelledby="workflow-title">
        <div className="container-page">
          <SectionHead id="workflow-title" index="03" label="Remote Access Workflow" title="Device management to active session in seven predictable steps." size="md" />
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {workflow.map((w, i) => (
              <RevealCard key={w.n} delay={i * 0.05} className="h-full">
                <div className="lift h-full rounded-2xl border border-line bg-surface p-5 shadow-xs">
                  <span className="index">{w.n}</span>
                  <h3 className="mt-2 font-heading text-sm font-bold text-fg-strong">{w.title}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-fg-muted">{w.text}</p>
                </div>
              </RevealCard>
            ))}
          </ol>
        </div>
      </section>

      <GlassShowcase />

      <FinalCta title="Install once. Connect whenever permitted." text="Enroll your Windows computers with Orbit and manage your team’s access from DeskFlow." />
    </>
  );
}
