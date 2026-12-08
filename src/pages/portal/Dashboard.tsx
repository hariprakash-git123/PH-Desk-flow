import { Link } from 'react-router';
import { Activity, ArrowRight, Bell, CreditCard, Download, Monitor, MonitorOff, MonitorSmartphone, Radio, UserPlus, Wifi } from 'lucide-react';
import { useAuth, useRoles } from '@/auth/AuthProvider';
import { auditApi, billingApi, devicesApi, downloadsApi, sessionsApi } from '@/lib/api/endpoints';
import type { Downloads, SubscriptionOverview } from '@/lib/api/types';
import { actionLabel, formatDate, formatRelative } from '@/lib/format';
import { useAsync, usePolling } from '@/hooks/useAsync';
import { usePrototypeSubscription } from '@/hooks/usePrototypeSubscription';
import { allowanceText, fileTransferText } from '@/config/plans';
import { Reveal, Stagger, StaggerItem } from '@/motion/Reveal';
import { usePageMeta } from '@/hooks/usePageMeta';
import { DeviceCard, SessionCard } from '@/components/portal/Items';
import { PortalHeader } from '@/components/portal/PortalLayout';
import { PrototypeBadge } from '@/components/portal/Subscription';
import { ButtonLink } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/Data';
import { Alert, EmptyState, ErrorState, SkeletonRows } from '@/components/ui/Feedback';

/** Compact view of the Phase 1 prototype plan, linking to Billing. */
function PlanSummary() {
  const { plan, subscription } = usePrototypeSubscription();
  return (
    <Card>
      <CardHeader
        title="Your plan"
        action={
          <Link to="/app/billing" className="inline-flex items-center gap-1 text-sm font-medium text-accent-ink hover:underline">
            Manage <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        }
      />
      <div className="p-5">
        {!subscription ? (
          <div className="skeleton h-16" />
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2.5">
              <p className="font-heading text-xl font-bold text-fg-strong">{plan.name}</p>
              <PrototypeBadge />
            </div>
            <dl className="mt-3 space-y-1.5 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-fg-muted">Computers</dt>
                <dd className="text-right font-medium">{allowanceText.devices(plan.limits.devices)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-fg-muted">File transfer</dt>
                <dd className="text-right font-medium">{fileTransferText(plan.limits)}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-5 text-fg-muted">Prototype plan stored in this browser.</p>
          </>
        )}
      </div>
    </Card>
  );
}

interface Notice {
  tone: 'warning' | 'info' | 'danger';
  title: string;
  body: string;
  action?: { label: string; to: string };
}

function notices(sub: SubscriptionOverview | undefined, downloads: Downloads | undefined, deviceCount: number | undefined): Notice[] {
  const out: Notice[] = [];
  if (sub) {
    const s = sub.subscription;
    if (s.state === 'none' || s.state === 'inactive') {
      out.push({ tone: 'danger', title: 'No active plan', body: 'New remote sessions and new computers are refused until a plan is active.', action: { label: 'Contact us', to: '/contact?subject=upgrade' } });
    } else {
      if (s.expiresAt) {
        const days = Math.ceil((new Date(s.expiresAt).getTime() - Date.now()) / 86_400_000);
        if (days <= 7) out.push({ tone: 'warning', title: `${s.planName} ends ${days <= 0 ? 'today' : `in ${days} day${days === 1 ? '' : 's'}`}`, body: `Your plan expires on ${formatDate(s.expiresAt)}.`, action: { label: 'View billing', to: '/app/billing' } });
      }
      const max = s.limits.devices;
      if (typeof max === 'number' && sub.usage.devices >= max) {
        out.push({ tone: 'warning', title: 'Device limit reached', body: `Your plan allows ${max} computer${max === 1 ? '' : 's'}. Remove one or change your plan to add another.`, action: { label: 'View billing', to: '/app/billing' } });
      }
    }
  }
  if (downloads && !downloads.streamer) out.push({ tone: 'info', title: 'Orbit installer not yet published', body: 'The DeskFlow team hasn’t published a signed installer for your service yet.' });
  if (deviceCount === 0) out.push({ tone: 'info', title: 'Add your first computer', body: 'Install Orbit on a computer and sign in with your account to add it.', action: { label: 'Get Orbit', to: '/download' } });
  return out;
}

export default function Dashboard() {
  usePageMeta({ title: 'Dashboard', noindex: true });
  const { me } = useAuth();
  const { isAdmin } = useRoles();
  const devices = useAsync((s) => devicesApi.list({}, s), []);
  const sessions = useAsync((s) => sessionsApi.list(1, 6, s), []);
  const billing = useAsync((s) => billingApi.current(s), []);
  const downloads = useAsync((s) => downloadsApi.get(s), []);
  const audit = useAsync((s) => (isAdmin ? auditApi.list({ limit: 8 }, s) : Promise.resolve(null)), [isAdmin]);
  // Live status comes from the real API: presence and open sessions refresh every 30 s while the tab is visible.
  usePolling(devices.reload, 30_000);
  usePolling(billing.reload, 30_000);
  usePolling(sessions.reload, 30_000);

  const list = devices.data ?? [];
  const online = list.filter((d) => d.status === 'online').length;
  const offline = list.filter((d) => d.status === 'offline').length;
  const openSessions = billing.data?.usage.openSessions;
  const firstName = me?.user.name.split(' ')[0] ?? '';
  const items = notices(billing.data, downloads.data, devices.status === 'success' ? list.length : undefined);

  return (
    <>
      <PortalHeader
        title={`Welcome back${firstName ? `, ${firstName}` : ''}`}
        description={`Here’s what’s happening in ${me?.organization.name ?? 'your organization'}.`}
        actions={
          <ButtonLink to="/download" variant="secondary" leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}>
            Add a computer
          </ButtonLink>
        }
      />

      {devices.status === 'error' ? (
        <Card className="mb-6">
          <ErrorState error={devices.error} onRetry={devices.reload} title="Device statistics are unavailable" />
        </Card>
      ) : (
        <Stagger immediate className="grid grid-cols-2 gap-4 lg:grid-cols-4" stagger={0.07}>
          <StaggerItem>
            <StatCard label="Registered computers" value={list.length} loading={devices.isLoading && !devices.data} icon={<MonitorSmartphone className="h-4 w-4" aria-hidden="true" />} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Online" value={online} loading={devices.isLoading && !devices.data} icon={<Wifi className="h-4 w-4" aria-hidden="true" />} hint="Reporting heartbeats now" />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Offline" value={offline} loading={devices.isLoading && !devices.data} icon={<MonitorOff className="h-4 w-4" aria-hidden="true" />} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Open sessions" value={openSessions ?? '—'} loading={billing.isLoading && !billing.data} icon={<Radio className="h-4 w-4" aria-hidden="true" />} hint="Connecting or active" />
          </StaggerItem>
        </Stagger>
      )}

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Reveal immediate delay={0.15}>
          <Card>
            <CardHeader
              title="Recent remote sessions"
              action={
                <Link to="/app/sessions" className="inline-flex items-center gap-1 text-sm font-medium text-accent-ink hover:underline">
                  View all <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              }
            />
            {sessions.status === 'error' ? (
              <ErrorState error={sessions.error} onRetry={sessions.reload} />
            ) : !sessions.data ? (
              <SkeletonRows rows={4} />
            ) : sessions.data.items.length === 0 ? (
              <EmptyState icon={Radio} title="No sessions yet" description="Sessions you start from Control appear here." compact />
            ) : (
              <ul className="divide-y divide-line">
                {sessions.data.items.map((s) => (
                  <li key={s.id} className="px-5 py-3 hover:bg-surface-2/60">
                    <SessionCard session={s} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
          </Reveal>

          <Reveal immediate delay={0.25}>
          <Card>
            <CardHeader
              title="Computers"
              action={
                <Link to="/app/devices" className="inline-flex items-center gap-1 text-sm font-medium text-accent-ink hover:underline">
                  Manage <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              }
            />
            {devices.status === 'error' ? (
              <ErrorState error={devices.error} onRetry={devices.reload} />
            ) : !devices.data ? (
              <SkeletonRows rows={3} />
            ) : list.length === 0 ? (
              <EmptyState
                icon={Monitor}
                title="No computers yet"
                description="Install Orbit on a computer and sign in to add it to your organization."
                action={<ButtonLink to="/download">Get Orbit</ButtonLink>}
                compact
              />
            ) : (
              <ul className="divide-y divide-line">
                {[...list]
                  .sort((a, b) => Number(b.status === 'online') - Number(a.status === 'online'))
                  .slice(0, 5)
                  .map((d) => (
                    <li key={d.id} className="px-5 py-3 hover:bg-surface-2/60">
                      <DeviceCard device={d} />
                    </li>
                  ))}
              </ul>
            )}
          </Card>
          </Reveal>
        </div>

        <Stagger immediate delay={0.2} stagger={0.1} className="space-y-6">
          <StaggerItem variant="slide-right">
            <PlanSummary />
          </StaggerItem>

          <StaggerItem variant="slide-right">
          <Card>
            <CardHeader title="Notifications" action={<Bell className="h-4 w-4 text-fg-subtle" aria-hidden="true" />} />
            <div className="space-y-3 p-4">
              {billing.isLoading && !billing.data ? (
                <div className="skeleton h-16" />
              ) : items.length === 0 ? (
                <p className="px-1 py-3 text-sm text-fg-muted">You’re all caught up.</p>
              ) : (
                items.map((n) => (
                  <Alert
                    key={n.title}
                    tone={n.tone}
                    title={n.title}
                    action={
                      n.action ? (
                        <Link to={n.action.to} className="whitespace-nowrap text-sm font-medium text-accent-ink hover:underline">
                          {n.action.label}
                        </Link>
                      ) : undefined
                    }
                  >
                    {n.body}
                  </Alert>
                ))
              )}
              {billing.status === 'error' && <Alert tone="warning" title="Plan status unavailable">We couldn’t load your subscription.</Alert>}
            </div>
          </Card>
          </StaggerItem>

          <StaggerItem variant="slide-right">
          <Card>
            <CardHeader title="Quick actions" />
            <div className="grid grid-cols-2 gap-2 p-4">
              {[
                { to: '/download', label: 'Add computer', icon: Download },
                { to: '/app/devices', label: 'Devices', icon: MonitorSmartphone },
                ...(isAdmin ? [{ to: '/app/team?invite=1', label: 'Invite member', icon: UserPlus }] : []),
                { to: '/app/sessions', label: 'Sessions', icon: Radio },
                { to: '/app/billing', label: 'Billing', icon: CreditCard },
              ].map((a) => (
                <Link key={a.to} to={a.to} className="group flex min-h-11 items-center gap-2.5 rounded-lg border border-line px-3 py-2.5 text-sm font-medium transition-[background-color,border-color,transform] duration-200 hover:border-line-strong hover:bg-surface-2 active:scale-[0.98]">
                  <a.icon className="h-4 w-4 text-accent-ink transition-transform duration-300 group-hover:scale-110" aria-hidden="true" />
                  {a.label}
                </Link>
              ))}
            </div>
          </Card>
          </StaggerItem>

          {isAdmin && (
            <StaggerItem variant="slide-right">
            <Card>
              <CardHeader
                title="Recent activity"
                action={
                  <Link to="/app/activity" className="inline-flex items-center gap-1 text-sm font-medium text-accent-ink hover:underline">
                    All <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                }
              />
              {audit.status === 'error' ? (
                <ErrorState error={audit.error} onRetry={audit.reload} />
              ) : !audit.data ? (
                <SkeletonRows rows={4} />
              ) : audit.data.items.length === 0 ? (
                <EmptyState icon={Activity} title="No activity yet" compact />
              ) : (
                <ol className="divide-y divide-line">
                  {audit.data.items.map((a) => (
                    <li key={a.id} className="flex items-start justify-between gap-3 px-5 py-3">
                      <span className="text-sm">{actionLabel(a.action)}</span>
                      <time dateTime={a.createdAt} className="shrink-0 text-xs text-fg-subtle">
                        {formatRelative(a.createdAt)}
                      </time>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
            </StaggerItem>
          )}
        </Stagger>
      </div>
    </>
  );
}
