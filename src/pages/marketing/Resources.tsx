import { BookOpen, Download, HelpCircle, LifeBuoy, MonitorCheck, Wrench } from 'lucide-react';
import { faq, glossary } from '@/config/site';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Reveal, RevealCard } from '@/motion/Reveal';
import { Accordion } from '@/components/ui/Data';
import { ArrowLink, FinalCta, PageHero, SectionHead, Spec } from '@/components/marketing/Marketing';

const resourceHub = [
  { icon: BookOpen, title: 'Getting started', desc: 'Six steps from organization signup to your first remote session.', href: '#getting-started' },
  { icon: Download, title: 'Installation guides', desc: 'Setup instructions for Orbit and Control on Windows.', to: '/downloads' },
  { icon: MonitorCheck, title: 'System requirements', desc: 'Supported environments, browsers and network expectations.', href: '#requirements' },
  { icon: Wrench, title: 'Troubleshooting', desc: 'Checks for enrollment, offline status and firewalls.', href: '#troubleshooting' },
  { icon: HelpCircle, title: 'FAQ & glossary', desc: 'Answers and exact definitions of DeskFlow terms.', href: '#faq' },
];

const start = [
  { title: 'Create your organization', text: 'Register with your work e-mail and verify it. New accounts start on the Free plan.', link: { to: '/register', label: 'Create account' } },
  { title: 'Install Orbit', text: 'Install on each Windows computer you support, sign in, and choose “Add This Computer”.', link: { to: '/downloads', label: 'Get Orbit' } },
  { title: 'Enable owner approval', text: 'Switch one-click connections on and assign view-only or full control grants in the portal.', link: { to: '/security#approval', label: 'Owner approval' } },
  { title: 'Install Control', text: 'Install the viewer app on technician computers and sign in to view permitted endpoints.', link: { to: '/downloads', label: 'Get Control' } },
  { title: 'Start a session', text: 'Pick an online device in Control, verify permissions, and connect over WebRTC.', link: { to: '/#how-it-works', label: 'See workflow' } },
  { title: 'Audit and review', text: 'Review session outcomes, durations, and organization activity anytime in the portal.', link: { to: '/login?next=/app', label: 'Open portal' } },
];

const troubleshooting = [
  {
    issue: 'Computer appears Offline in Control or the portal',
    fix: 'Verify the remote computer is powered on with outbound HTTPS/WebSocket internet access, and confirm Orbit is running with “Keep this computer reachable” enabled.',
  },
  {
    issue: 'Connect button fails or refuses a session request',
    fix: 'Confirm the device owner has enabled One-Click Connections on that computer, your account holds an active grant (or owner/admin role), and your plan still has a free session slot.',
  },
  {
    issue: 'Cannot sign in immediately after registering',
    fix: 'Open the single-use verification link sent to your registration e-mail address. Unverified accounts are blocked from signing in.',
  },
  {
    issue: 'Screen video stalls on a strict corporate firewall',
    fix: 'Direct WebRTC paths require UDP/STUN reachability; restrictive networks rely on configured TURN relays where available.',
  },
];

export default function Resources() {
  usePageMeta({ title: 'Resources', description: 'Getting started guides, installation requirements, troubleshooting and FAQ for DeskFlow.' });
  return (
    <>
      <PageHero
        index="01"
        label="Resources"
        title="Setup documentation, guides & answers."
        intro="Everything needed to deploy Orbit, configure Control, verify system requirements, and troubleshoot connections."
      />

      {/* Quick Navigation Hub */}
      <section className="container-page pt-14" aria-label="Resource categories">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {resourceHub.map((item, idx) => {
            const Icon = item.icon;
            return (
              <RevealCard key={item.title} delay={idx * 0.06} className="h-full">
                <div className="group/card lift flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-xs">
                  <div>
                    <span className="grid h-9 w-9 place-items-center rounded-xl border border-[#E4DCD5] bg-[#F5F2EF] text-accent transition-all duration-300 group-hover/card:-translate-y-0.5 group-hover/card:border-accent/45 group-hover/card:text-accent-hover">
                      <Icon className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
                    </span>
                    <h2 className="mt-3 font-heading text-sm font-bold text-fg-strong">{item.title}</h2>
                    <p className="mt-1 text-xs leading-5 text-fg-muted">{item.desc}</p>
                  </div>
                  <div className="mt-4">
                    {item.to ? (
                      <ArrowLink to={item.to}>Open guide</ArrowLink>
                    ) : (
                      <a href={item.href} className="font-heading text-xs font-semibold text-accent-ink hover:underline">
                        Jump to section →
                      </a>
                    )}
                  </div>
                </div>
              </RevealCard>
            );
          })}
        </div>
      </section>

      <section id="getting-started" className="container-page scroll-mt-20 py-20" aria-labelledby="start-title">
        <SectionHead id="start-title" index="02" label="Getting Started" title="From signup to your first session." size="md" />
        <ol className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {start.map((s, i) => (
            <RevealCard as="li" key={s.title} delay={i * 0.06} className="h-full">
              <div className="lift flex h-full flex-col justify-between rounded-2xl border border-line bg-surface p-6 shadow-xs">
                <div>
                  <span className="index">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mt-2 font-heading text-base font-bold text-fg-strong">{s.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-fg-muted">{s.text}</p>
                </div>
                <div className="mt-5">
                  <ArrowLink to={s.link.to}>{s.link.label}</ArrowLink>
                </div>
              </div>
            </RevealCard>
          ))}
        </ol>
      </section>

      <section id="requirements" className="scroll-mt-20 border-y border-line bg-bg-subtle" aria-labelledby="req-title">
        <div className="container-page grid gap-12 py-20 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <SectionHead id="req-title" index="03" label="Setup & Requirements" title="What each component requires." size="md" />
          <Reveal>
            <Spec
              rows={[
                { k: 'Orbit', v: 'Windows desktop · Microsoft Edge WebView2 Runtime (included in Windows 11) · outbound internet access' },
                { k: 'Control', v: 'Windows desktop · Microsoft Edge WebView2 Runtime · a verified DeskFlow organization account' },
                { k: 'Web portal', v: 'Modern web browser with JavaScript and cookies enabled' },
                { k: 'Network', v: 'Zero inbound ports on supported computers. Strict networks may require a TURN relay.' },
                { k: 'Other platforms', v: 'Native macOS and Linux desktop apps are not available.' },
              ]}
            />
            <p className="mt-4 font-mono text-xs text-fg-subtle">Exact supported Windows builds will accompany each signed installer release.</p>
          </Reveal>
        </div>
      </section>

      <section id="troubleshooting" className="container-page scroll-mt-20 py-20" aria-labelledby="trouble-title">
        <SectionHead id="trouble-title" index="04" label="Troubleshooting" title="Resolving common setup and connection issues." size="md" />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {troubleshooting.map((t, i) => (
            <RevealCard key={t.issue} delay={i * 0.06} className="h-full">
              <div className="group/card lift h-full rounded-2xl border border-line bg-surface p-6 shadow-xs">
                <div className="flex items-start gap-3">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-[#E4DCD5] bg-[#F5F2EF] text-accent transition-all duration-300 group-hover/card:-translate-y-0.5 group-hover/card:text-accent-hover">
                    <LifeBuoy className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-heading text-sm font-bold text-fg-strong">{t.issue}</h3>
                    <p className="mt-2 text-sm leading-6 text-fg-muted">{t.fix}</p>
                  </div>
                </div>
              </div>
            </RevealCard>
          ))}
        </div>
      </section>

      <section id="glossary" className="scroll-mt-20 border-y border-line bg-bg-subtle py-20" aria-labelledby="glossary-title">
        <div className="container-page">
          <SectionHead id="glossary-title" index="05" label="Glossary" title="Exact terminology used across DeskFlow." size="md" />
          <dl className="mt-10 grid gap-4 md:grid-cols-2">
            {glossary.map((g) => (
              <RevealCard key={g.term} variant="fade" className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
                <dt className="font-heading text-base font-bold text-fg-strong">{g.term}</dt>
                <dd className="mt-1.5 text-sm leading-6 text-fg-muted">{g.definition}</dd>
              </RevealCard>
            ))}
          </dl>
        </div>
      </section>

      <section id="faq" className="container-page scroll-mt-20 py-20" aria-labelledby="faq-title">
        <div className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
          <div>
            <SectionHead id="faq-title" index="06" label="FAQ" title="Frequently asked questions." size="md" />
            <div className="mt-7 flex flex-col gap-3">
              <ArrowLink to="/security">Security documentation</ArrowLink>
              <ArrowLink to="/contact">Ask our support team</ArrowLink>
            </div>
          </div>
          <Reveal>
            <Accordion items={faq} />
          </Reveal>
        </div>
      </section>

      <FinalCta />
    </>
  );
}
