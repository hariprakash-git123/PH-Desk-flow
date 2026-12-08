import type { ReactNode } from 'react';
import type { DeviceStatus, SessionStatus } from '@/lib/api/types';
import { cn, DEVICE_STATUS_LABEL, SESSION_STATUS_LABEL } from '@/lib/format';

export type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'info';

const tones: Record<BadgeTone, string> = {
  neutral: 'border-line bg-surface-2 text-fg-muted',
  accent: 'border-[#D4B39E] bg-[#F5EAE2] font-semibold text-[#874523] dark:border-accent/40 dark:bg-accent-soft dark:text-accent-soft-fg',
  success: 'border-success/25 bg-success-soft text-success',
  warning: 'border-warning/30 bg-warning-soft text-warning',
  danger: 'border-danger/25 bg-danger-soft text-danger',
  info: 'border-line-strong bg-bg-subtle text-info',
};

export function Badge({ tone = 'neutral', children, className, dot }: { tone?: BadgeTone; children: ReactNode; className?: string; dot?: boolean | 'pulse' }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium transition-colors duration-300', tones[tone], className)}>
      {dot && (
        <span className="relative inline-flex h-1.5 w-1.5" aria-hidden="true">
          {dot === 'pulse' && <span className="absolute inset-0 animate-ping-soft rounded-full bg-current" />}
          <span className="relative h-1.5 w-1.5 rounded-full bg-current" />
        </span>
      )}
      {children}
    </span>
  );
}

const deviceTone: Record<DeviceStatus, BadgeTone> = { online: 'success', offline: 'neutral', pending: 'warning', disabled: 'warning', revoked: 'danger' };
export function DeviceStatusBadge({ status }: { status: DeviceStatus }) {
  return (
    <Badge key={status} className="animate-pop" tone={deviceTone[status]} dot={status === 'online' ? 'pulse' : true}>
      {DEVICE_STATUS_LABEL[status]}
    </Badge>
  );
}

const sessionTone: Record<SessionStatus, BadgeTone> = { connecting: 'accent', active: 'success', rejected: 'danger', ended: 'neutral', expired: 'warning', failed: 'danger' };
export function SessionStatusBadge({ status }: { status: SessionStatus }) {
  return (
    <Badge key={status} className="animate-pop" tone={sessionTone[status]} dot={status === 'active' || status === 'connecting' ? 'pulse' : true}>
      {SESSION_STATUS_LABEL[status]}
    </Badge>
  );
}

/** Marks marketing claims accurately as shipped, partial, or planned. */
export function AvailabilityBadge({ status }: { status: 'available' | 'planned' | 'partial' }) {
  if (status === 'available') return <Badge tone="accent">Available</Badge>;
  if (status === 'partial') return <Badge tone="warning">Partial</Badge>;
  return <Badge tone="neutral">Planned</Badge>;
}
