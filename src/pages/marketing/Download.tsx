import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Check, Clock, Copy, Download as DownloadIcon, FileText, Laptop, Monitor } from 'lucide-react';
import { env } from '@/config/env';
import { downloadsCatalog } from '@/config/site';
import { cn } from '@/lib/format';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Reveal, RevealCard } from '@/motion/Reveal';
import { Badge } from '@/components/ui/Badge';
import { Button, ExternalButton } from '@/components/ui/Button';
import { ArrowLink, FinalCta, PageHero, Spec } from '@/components/marketing/Marketing';
import { BusinessWindow, ComputersView, StreamerWindow, UICaption } from '@/components/marketing/ProductUI';

const visuals: Record<'business' | 'streamer', ReactNode> = {
  business: (
    <BusinessWindow nav="computers">
      <ComputersView selected={0} />
    </BusinessWindow>
  ),
  streamer: <StreamerWindow state="enroll" className="mx-auto max-w-sm" />,
};

const icons = {
  business: Monitor,
  streamer: Laptop,
};

function Checksum({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="mt-3 flex items-center gap-3 rounded-xl border border-line bg-surface px-3.5 py-2.5">
      <span className="label shrink-0">SHA-256</span>
      <code className="min-w-0 flex-1 truncate font-mono text-xs text-fg-muted" title={value}>
        {value}
      </code>
      <button
        type="button"
        onClick={() => {
          void navigator.clipboard?.writeText(value).then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1500);
          });
        }}
        className="grid h-7 w-7 shrink-0 place-items-center rounded-md text-fg-subtle hover:bg-surface-2 hover:text-fg-strong"
        aria-label={copied ? 'Checksum copied' : 'Copy checksum'}
      >
        <span key={String(copied)} className="animate-pop">
          {copied ? <Check className="h-4 w-4 text-success" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
        </span>
      </button>
    </div>
  );
}

export default function Download() {
  usePageMeta({
    title: 'Downloads',
    description: 'Download Control and Orbit for Windows. View system compatibility, version placeholders, file sizes, and release notes.',
  });

  return (
    <>
      <PageHero
        index="01"
        label="Downloads"
        title="Windows applications for support and host access."
        intro="Control runs on technician computers to view and control endpoints. Orbit runs on each Windows computer you support. Installer packages are currently being finalized."
      >
        <div className="inline-flex items-center gap-2 rounded-xl border border-[#D4B39E] bg-[#F5EAE2] px-3.5 py-2 font-mono text-xs font-semibold text-[#874523]">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Signed Windows installers: Coming Soon
        </div>
      </PageHero>

      {/* Quick jump cards */}
      <section className="border-b border-line bg-bg py-12" aria-label="Available download packages">
        <div className="container-page grid gap-5 md:grid-cols-2">
          {downloadsCatalog.map((app, idx) => {
            const Icon = icons[app.id];
            const config = env.downloads[app.id];
            const published = config.url !== null;
            return (
              <RevealCard key={app.id} delay={idx * 0.06} className="h-full">
                <a href={`#${app.id}`} className="group/card lift flex h-full items-start justify-between gap-4 rounded-2xl border border-line bg-surface p-6 shadow-xs">
                  <div className="flex items-start gap-4">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#E4DCD5] bg-[#F5F2EF] text-accent transition-transform duration-300 group-hover/card:-translate-y-0.5 group-hover/card:text-accent-hover">
                      <Icon className="h-5 w-5" strokeWidth={1.85} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-fg-subtle">{app.category}</p>
                      <h2 className="mt-1 font-heading text-lg font-bold text-fg-strong">{app.name}</h2>
                      <p className="mt-1 text-sm leading-6 text-fg-muted">{app.role}</p>
                    </div>
                  </div>
                  <Badge tone={published ? 'accent' : 'neutral'}>{published ? 'Available' : 'Coming Soon'}</Badge>
                </a>
              </RevealCard>
            );
          })}
        </div>
      </section>

      {/* Dedicated download sections */}
      {downloadsCatalog.map((app, i) => {
        const config = env.downloads[app.id];
        const published = config.url !== null;
        return (
          <section
            key={app.id}
            id={app.id}
            className={cn('scroll-mt-24 border-b border-line py-20', i % 2 === 1 ? 'bg-bg-subtle' : 'bg-bg')}
            aria-labelledby={`${app.id}-title`}
          >
            <div className="container-page grid items-start gap-12 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-16">
              <div>
                <Reveal as="p" className="eyebrow" variant="fade">
                  <span className="index">{app.code}</span> {app.category}
                </Reveal>
                <Reveal>
                  <div className="mt-2.5 flex flex-wrap items-center gap-3">
                    <h2 id={`${app.id}-title`} className="display text-[clamp(1.9rem,3.6vw,2.75rem)] text-fg-strong">
                      {app.name}
                    </h2>
                    <Badge tone={published ? 'accent' : 'neutral'}>{published ? 'Ready' : 'Coming Soon'}</Badge>
                  </div>
                  <p className="mt-1 font-heading text-sm font-semibold text-accent-ink">{app.role}</p>
                  <p className="mt-3 max-w-xl text-[0.98rem] leading-7 text-fg-muted">{app.description}</p>
                </Reveal>

                {/* Metadata strip: version, file size, architecture */}
                <Reveal className="mt-6" delay={0.08}>
                  <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    <div className="rounded-xl border border-line bg-surface px-4 py-3 shadow-xs">
                      <dt className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-fg-subtle">Version</dt>
                      <dd className="mt-1 font-mono text-sm font-semibold text-fg-strong">{config.version ?? 'Pending release'}</dd>
                    </div>
                    <div className="rounded-xl border border-line bg-surface px-4 py-3 shadow-xs">
                      <dt className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-fg-subtle">File Size</dt>
                      <dd className="mt-1 font-mono text-sm font-semibold text-fg-strong">{config.fileSize ?? 'To be announced'}</dd>
                    </div>
                    <div className="col-span-2 rounded-xl border border-line bg-surface px-4 py-3 shadow-xs sm:col-span-1">
                      <dt className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-fg-subtle">Compatibility</dt>
                      <dd className="mt-1 font-mono text-sm font-semibold text-fg-strong">Windows 10 / 11 (x64)</dd>
                    </div>
                  </dl>
                </Reveal>

                {/* Action area: Coming Soon state until real URL is supplied */}
                <Reveal className="mt-7" delay={0.12}>
                  {published ? (
                    <>
                      <div className="flex flex-wrap items-center gap-4">
                        <ExternalButton href={config.url!} size="lg" leftIcon={<DownloadIcon className="h-4 w-4" aria-hidden="true" />} rel="noopener" download>
                          Download {app.name}
                        </ExternalButton>
                        {config.version && <span className="font-mono text-xs text-fg-muted">v{config.version} · Windows</span>}
                      </div>
                      {config.sha256 && <Checksum value={config.sha256} />}
                    </>
                  ) : (
                    <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div>
                          <p className="font-heading text-sm font-bold text-fg-strong">Windows Installer — Coming Soon</p>
                          <p className="mt-1 text-xs leading-5 text-fg-muted">
                            Packaged installers are not yet published. Signed download links will appear here once released.
                          </p>
                        </div>
                        <Button size="lg" variant="secondary" disabled leftIcon={<Clock className="h-4 w-4" aria-hidden="true" />}>
                          Coming Soon
                        </Button>
                      </div>
                      <p className="mt-3 border-t border-line pt-3 text-xs text-fg-muted">
                        Need early onboarding updates?{' '}
                        <Link to="/contact?subject=download" className="link-underline font-semibold text-accent-ink">
                          Contact our team
                        </Link>
                        .
                      </p>
                    </div>
                  )}
                </Reveal>

                {/* Windows Compatibility */}
                <div className="mt-8">
                  <p className="label">Windows compatibility &amp; requirements</p>
                  <Spec className="mt-2.5" rows={app.compatibility.map((r, ri) => ({ k: ri === 0 ? 'Requirements' : '', v: r }))} />
                </div>

                {/* Release Notes Placeholder */}
                <div className="mt-8 rounded-2xl border border-line bg-surface p-5 shadow-xs">
                  <div className="flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 font-heading text-sm font-bold text-fg-strong">
                      <FileText className="h-4 w-4 text-accent" aria-hidden="true" />
                      Release Notes
                    </span>
                    <span className="font-mono text-[11px] text-fg-subtle">{config.version ? `v${config.version}` : 'Upcoming v1.0'}</span>
                  </div>
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-6 text-fg-muted marker:text-accent">
                    {app.releaseNotesPlaceholder.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </div>

                {/* Installation steps */}
                <div className="mt-8">
                  <p className="label">Installation steps</p>
                  <ol className="mt-2.5 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                    {app.steps.map((s, si) => (
                      <RevealCard as="li" key={s} delay={si * 0.05} className="flex items-center gap-4 px-5 py-3.5 text-sm text-fg">
                        <span className="font-mono text-xs font-semibold text-accent-ink">{String(si + 1).padStart(2, '0')}</span>
                        <span>{s}</span>
                      </RevealCard>
                    ))}
                  </ol>
                </div>
              </div>

              <div className="lg:sticky lg:top-24">
                <Reveal variant="mask">{visuals[app.id]}</Reveal>
                <UICaption />
              </div>
            </div>
          </section>
        );
      })}

      <section className="container-page flex flex-col gap-6 py-12 sm:flex-row sm:items-center sm:justify-between">
        <p className="max-w-xl text-sm leading-6 text-fg-muted">
          Only download official DeskFlow installers from this page or your organization portal once published. macOS and Linux desktop apps are not available.
        </p>
        <ArrowLink to="/resources#getting-started">Getting started guide</ArrowLink>
      </section>

      <FinalCta title="Preparing to deploy DeskFlow?" text="Create your organization account now and enroll Windows computers once installers are published." />
    </>
  );
}
