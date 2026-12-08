import { useSearchParams } from 'react-router';
import { ArrowRight, CreditCard, FileText, Receipt } from 'lucide-react';
import { useRoles } from '@/auth/AuthProvider';
import { isPlanId, planById } from '@/config/plans';
import { billingApi } from '@/lib/api/endpoints';
import type { SubscriptionStatus } from '@/lib/api/types';
import { cn, formatDate } from '@/lib/format';
import { useAsync } from '@/hooks/useAsync';
import { usePageMeta } from '@/hooks/usePageMeta';
import { usePrototypeSubscription } from '@/hooks/usePrototypeSubscription';
import { PortalHeader } from '@/components/portal/PortalLayout';
import { PlanAllowances, PlanFeatures, PlanStatusBadge, PROTOTYPE_NOTE, PrototypeBadge } from '@/components/portal/Subscription';
import { Badge, type BadgeTone } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card, CardBody, CardHeader, DetailList } from '@/components/ui/Card';
import { DataTable } from '@/components/ui/Data';
import { Alert, EmptyState, ErrorState, Skeleton, SkeletonRows } from '@/components/ui/Feedback';

const STATUS: Record<SubscriptionStatus, { label: string; tone: BadgeTone }> = {
  trialing: { label: 'Trial', tone: 'info' },
  active: { label: 'Active', tone: 'success' },
  past_due: { label: 'Past due', tone: 'warning' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
  expired: { label: 'Expired', tone: 'danger' },
};

function UsageMeter({ label, used, limit }: { label: string; used: number; limit: number | undefined }) {
  const pct = limit ? Math.min(100, Math.round((used / limit) * 100)) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className="tabular-nums text-fg-muted">
          {used}
          {limit !== undefined ? ` of ${limit}` : ' · no limit set'}
        </span>
      </div>
      {limit !== undefined && (
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-surface-3" role="progressbar" aria-valuemin={0} aria-valuemax={limit} aria-valuenow={used} aria-label={label}>
          <div className={cn('h-full rounded-full transition-[width]', pct >= 100 ? 'bg-danger' : pct >= 80 ? 'bg-warning' : 'bg-accent')} style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  );
}

/** Phase 1 prototype subscription (browser-only state; see lib/subscription/prototype-store.ts). */
function SubscriptionCard({ isAdmin }: { isAdmin: boolean }) {
  const { subscription, plan } = usePrototypeSubscription();
  const top = plan.id === 'enterprise';
  return (
    <Card>
      <CardHeader title="Subscription" description="Your organization’s DeskFlow plan" action={<PrototypeBadge />} />
      <CardBody>
        {!subscription ? (
          <div className="space-y-3">
            <Skeleton className="h-7 w-40" />
            <Skeleton className="h-4 w-64" />
          </div>
        ) : (
          <div className="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div>
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-heading text-2xl font-bold text-fg-strong">{plan.name}</h2>
                <PlanStatusBadge />
              </div>
              <p className="mt-1 text-sm text-fg-muted">{plan.tagline}</p>
              <PlanAllowances
                className="mt-6"
                plan={plan}
                extra={[
                  { label: subscription.source === 'default' ? 'On this plan since' : 'Changed on', value: formatDate(subscription.since) },
                  { label: 'How it was set', value: subscription.source === 'default' ? 'Default for new accounts' : <span>Demo checkout{subscription.reference && <code className="ml-1.5 font-mono text-xs">{subscription.reference}</code>}</span> },
                ]}
              />
            </div>
            <div className="flex flex-col">
              <p className="mb-3 text-xs font-medium text-fg-muted">Plan features</p>
              <PlanFeatures plan={plan} className="flex-1" />
              {isAdmin ? (
                <ButtonLink to="/app/billing/plans" className="mt-6 w-full sm:w-auto sm:self-start" rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}>
                  {top ? 'Manage plan' : 'Upgrade plan'}
                </ButtonLink>
              ) : (
                <ButtonLink to="/app/billing/plans" variant="secondary" className="mt-6 w-full sm:w-auto sm:self-start">
                  Compare plans
                </ButtonLink>
              )}
            </div>
          </div>
        )}
        <p className="mt-6 border-t border-line pt-4 text-xs leading-5 text-fg-muted">{PROTOTYPE_NOTE}</p>
      </CardBody>
    </Card>
  );
}

export default function Billing() {
  usePageMeta({ title: 'Billing', noindex: true });
  const { isAdmin } = useRoles();
  const current = useAsync((s) => billingApi.current(s), []);
  const history = useAsync((s) => billingApi.history(s), []);
  const sub = current.data?.subscription;
  const [params, setParams] = useSearchParams();
  const upgraded = params.get('checkout') === 'success' ? params.get('plan') : null;
  const upgradedPlan = isPlanId(upgraded) ? planById(upgraded) : null;
  const reference = params.get('ref');

  return (
    <>
      <PortalHeader
        title="Billing"
        description="Your plan, usage and subscription history."
        actions={
          isAdmin && (
            <ButtonLink to="/app/billing/plans" leftIcon={<CreditCard className="h-4 w-4" aria-hidden="true" />}>
              Manage plan
            </ButtonLink>
          )
        }
      />

      {upgradedPlan && (
        <Alert
          tone="success"
          className="mb-6"
          title={`You’re now on ${upgradedPlan.name}`}
          action={
            <Button variant="ghost" size="sm" onClick={() => setParams({}, { replace: true })}>
              Dismiss
            </Button>
          }
        >
          Demo checkout complete{reference ? <> · reference <code className="font-mono text-xs">{reference}</code></> : null}. No payment was taken.
        </Alert>
      )}

      <div className="mb-6">
        <SubscriptionCard isAdmin={isAdmin} />
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <Card>
          <CardHeader title="Service plan" description="What the DeskFlow service enforces today" />
          <CardBody>
            {current.status === 'error' && !current.data ? (
              <ErrorState error={current.error} onRetry={current.reload} className="py-6" />
            ) : !sub ? (
              <div className="space-y-3">
                <Skeleton className="h-7 w-40" />
                <Skeleton className="h-4 w-64" />
              </div>
            ) : sub.state === 'none' ? (
              <EmptyState icon={CreditCard} title="No plan on record" description="Your organization doesn’t have a subscription. Contact us to activate one." action={<ButtonLink to="/contact?subject=upgrade">Contact us</ButtonLink>} compact />
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="text-2xl font-semibold">{sub.state === 'active' ? sub.planName : sub.plan}</h2>
                  <Badge tone={STATUS[sub.status]?.tone ?? 'neutral'}>{STATUS[sub.status]?.label ?? sub.status}</Badge>
                </div>
                {sub.state === 'inactive' && (
                  <Alert tone="danger" className="mt-4" title="This plan is no longer active">
                    New sessions and new computers are refused until a plan is activated.
                  </Alert>
                )}
                <DetailList
                  className="mt-6"
                  items={[
                    { label: sub.state === 'active' ? 'Renews or ends' : 'Ended', value: sub.expiresAt ? formatDate(sub.expiresAt) : 'No end date' },
                    { label: 'Plan key', value: <code className="font-mono text-xs">{sub.plan}</code> },
                    { label: 'Who can add computers', value: current.data?.policy.enrollment === 'admins' ? 'Owners and admins' : 'All members' },
                    { label: 'Unattended access', value: current.data?.policy.allowUnattended ? 'Allowed by policy' : 'Turned off by policy' },
                  ]}
                />
              </>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Usage" />
          <CardBody className="space-y-5">
            {!current.data ? (
              <>
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
              </>
            ) : (
              <>
                <UsageMeter label="Computers" used={current.data.usage.devices} limit={sub?.state === 'active' ? sub.limits.devices : undefined} />
                <UsageMeter label="Open sessions" used={current.data.usage.openSessions} limit={sub?.state === 'active' ? sub.limits.concurrentSessions : undefined} />
              </>
            )}
          </CardBody>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Subscription history" />
          {history.status === 'error' && !history.data ? (
            <ErrorState error={history.error} onRetry={history.reload} />
          ) : !history.data ? (
            <SkeletonRows rows={2} />
          ) : history.data.length === 0 ? (
            <EmptyState icon={FileText} title="No subscriptions yet" compact />
          ) : (
            <DataTable
              caption="Subscription history"
              rows={history.data}
              rowKey={(r) => r.id}
              columns={[
                { key: 'plan', header: 'Plan', cell: (r) => <span className="font-medium">{r.plan}</span> },
                { key: 'status', header: 'Status', cell: (r) => <Badge tone={STATUS[r.status]?.tone ?? 'neutral'}>{STATUS[r.status]?.label ?? r.status}</Badge> },
                { key: 'start', header: 'Started', cell: (r) => <span className="text-fg-muted">{formatDate(r.startsAt)}</span> },
                { key: 'end', header: 'Ends', cell: (r) => <span className="text-fg-muted">{formatDate(r.expiresAt, 'No end date')}</span> },
              ]}
              mobileCard={(r) => (
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium">{r.plan}</p>
                    <p className="text-xs text-fg-muted">
                      {formatDate(r.startsAt)} – {formatDate(r.expiresAt, 'no end date')}
                    </p>
                  </div>
                  <Badge tone={STATUS[r.status]?.tone ?? 'neutral'}>{STATUS[r.status]?.label ?? r.status}</Badge>
                </div>
              )}
            />
          )}
        </Card>

        <Card>
          <CardHeader title="Invoices" />
          <EmptyState icon={Receipt} title="No invoices available" description="Invoices will appear here once online billing is connected. For billing documents, contact the DeskFlow team." compact />
        </Card>
      </div>
    </>
  );
}
