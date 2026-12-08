import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, Check, FlaskConical } from 'lucide-react';
import { allowanceText, fileTransferText, priceLabel, type SubscriptionPlan } from '@/config/plans';
import { cn } from '@/lib/format';
import { Badge } from '@/components/ui/Badge';
import { DetailList } from '@/components/ui/Card';

/** Shared pieces of the Phase 1 subscription prototype (billing page, plan picker, demo checkout, dashboard). */

export function PrototypeBadge({ className }: { className?: string }) {
  return (
    <Badge tone="info" className={className}>
      <FlaskConical className="h-3 w-3" aria-hidden="true" />
      Prototype
    </Badge>
  );
}

export function PlanStatusBadge() {
  return (
    <Badge tone="success" dot>
      Active
    </Badge>
  );
}

export function PlanFeatures({ plan, className }: { plan: SubscriptionPlan; className?: string }) {
  return (
    <ul className={cn('space-y-2', className)}>
      {plan.features.map((f) => (
        <li key={f} className="flex items-start gap-2 text-sm text-fg">
          <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
          <span>{f}</span>
        </li>
      ))}
    </ul>
  );
}

export function PlanAllowances({ plan, extra = [], className }: { plan: SubscriptionPlan; extra?: Array<{ label: string; value: ReactNode }>; className?: string }) {
  return (
    <DetailList
      className={className}
      items={[
        { label: 'Device allowance', value: allowanceText.devices(plan.limits.devices) },
        { label: 'Sessions at a time', value: plan.limits.concurrentSessions === 'custom' ? 'Custom' : String(plan.limits.concurrentSessions) },
        { label: 'File transfer allowance', value: fileTransferText(plan.limits) },
        { label: 'Price', value: priceLabel(plan) },
        ...extra,
      ]}
    />
  );
}

/** A selectable plan card for the portal plan picker. */
export function PlanOption({ plan, current, action }: { plan: SubscriptionPlan; current: boolean; action: ReactNode }) {
  return (
    <div className={cn('flex h-full flex-col rounded-2xl border bg-surface p-5 shadow-xs', current ? 'border-accent ring-1 ring-accent/25' : 'border-line')}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-heading text-lg font-bold text-fg-strong">{plan.name}</h2>
        {current ? <Badge tone="accent">Current plan</Badge> : plan.highlight ? <Badge tone="neutral">Recommended</Badge> : null}
      </div>
      <p className="mt-1.5 text-sm leading-6 text-fg-muted">{plan.tagline}</p>
      <p className="mt-4 font-heading text-2xl font-bold text-fg-strong">{priceLabel(plan)}</p>
      <dl className="mt-4 space-y-1.5 border-y border-line py-4 text-sm">
        <div className="flex justify-between gap-3">
          <dt className="text-fg-muted">Computers</dt>
          <dd className="text-right font-medium text-fg">{allowanceText.devices(plan.limits.devices)}</dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-fg-muted">File transfer</dt>
          <dd className="text-right font-medium text-fg">{fileTransferText(plan.limits)}</dd>
        </div>
      </dl>
      <PlanFeatures plan={plan} className="mt-4 flex-1" />
      <div className="mt-6">{action}</div>
    </div>
  );
}

export function BillingBackLink({ to = '/app/billing', children = 'Billing' }: { to?: string; children?: ReactNode }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg">
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> {children}
    </Link>
  );
}

export const PROTOTYPE_NOTE =
  'Prototype data: this plan is stored in this browser only. Demo checkout never charges you and doesn’t change the plan the DeskFlow service enforces.';
