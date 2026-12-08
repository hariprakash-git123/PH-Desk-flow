import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, RefreshCw, XCircle, type LucideIcon } from 'lucide-react';
import { ApiError, errorMessage } from '@/lib/api/client';
import { cn } from '@/lib/format';
import { BrandedLoader } from './BrandedLoader';

export function Spinner({ className }: { className?: string }) {
  return (
    <svg className={cn('animate-spin', className ?? 'h-5 w-5')} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton', className)} aria-hidden="true" />;
}

export function SkeletonRows({ rows = 5 }: { rows?: number }) {
  return (
    <div className="divide-y divide-line" role="status" aria-label="Loading">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 px-4 py-4">
          <Skeleton className="h-9 w-9 shrink-0 rounded-md" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3.5 w-1/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>
          <Skeleton className="hidden h-6 w-20 sm:block" />
        </div>
      ))}
    </div>
  );
}

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
  compact?: boolean;
}
export function EmptyState({ icon: Icon, title, description, action, className, compact }: EmptyStateProps) {
  return (
    <div className={cn('flex animate-fade-up flex-col items-center justify-center text-center', compact ? 'px-4 py-8' : 'px-6 py-14', className)}>
      <div className="mb-4 grid h-11 w-11 animate-pop place-items-center rounded-lg border border-line bg-surface-2 text-fg-muted">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm text-fg-muted">{description}</p>}
      {action && <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{action}</div>}
    </div>
  );
}

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  title?: string;
  className?: string;
}
export function ErrorState({ error, onRetry, title, className }: ErrorStateProps) {
  const forbidden = error instanceof ApiError && error.status === 403;
  const notFound = error instanceof ApiError && error.status === 404;
  const heading = title ?? (forbidden ? 'You don’t have access to this' : notFound ? 'Not found' : 'We couldn’t load this');
  return (
    <div className={cn('flex animate-fade-up flex-col items-center px-6 py-12 text-center', className)} role="alert">
      <div className="mb-4 grid h-11 w-11 place-items-center rounded-lg bg-danger-soft text-danger">
        <AlertTriangle className="h-5 w-5" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold">{heading}</h3>
      <p className="mt-1.5 max-w-md text-sm text-fg-muted">{errorMessage(error)}</p>
      {error instanceof ApiError && error.requestId && <p className="mt-2 font-mono text-2xs text-fg-subtle">Request ID {error.requestId}</p>}
      {onRetry && !forbidden && !notFound && (
        <button type="button" onClick={onRetry} className="mt-5 inline-flex items-center gap-2 rounded-md border border-line-strong bg-surface px-3 py-1.5 text-sm font-medium hover:bg-surface-2">
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" /> Try again
        </button>
      )}
    </div>
  );
}

type Tone = 'info' | 'success' | 'warning' | 'danger' | 'neutral';
const toneClass: Record<Tone, string> = {
  info: 'border-info/25 bg-info-soft text-fg [&_svg]:text-info',
  success: 'border-success/25 bg-success-soft text-fg [&_svg]:text-success',
  warning: 'border-warning/30 bg-warning-soft text-fg [&_svg]:text-warning',
  danger: 'border-danger/30 bg-danger-soft text-fg [&_svg]:text-danger',
  neutral: 'border-line bg-surface-2 text-fg [&_svg]:text-fg-muted',
};
const toneIcon: Record<Tone, LucideIcon> = { info: Info, success: CheckCircle2, warning: AlertTriangle, danger: XCircle, neutral: Info };

export function Alert({ tone = 'info', title, children, className, action }: { tone?: Tone; title?: string; children?: ReactNode; className?: string; action?: ReactNode }) {
  const Icon = toneIcon[tone];
  return (
    <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('flex animate-fade-up gap-3 rounded-lg border px-4 py-3 text-sm', toneClass[tone], className)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-medium">{title}</p>}
        {children && <div className={cn('text-fg-muted', title && 'mt-0.5')}>{children}</div>}
      </div>
      {action && <div className="shrink-0 self-center">{action}</div>}
    </div>
  );
}

export function PageLoader({ label = 'Loading', fullScreen = false }: { label?: string; fullScreen?: boolean }) {
  return <BrandedLoader label={label} fullScreen={fullScreen} />;
}

/**
 * CSS-only tooltip: shows on hover and on keyboard focus of the wrapped control, never blocks clicks.
 * The label is also the control's accessible name (pass it as aria-label on the child).
 */
export function Tooltip({ label, children, side = 'bottom' }: { label: string; children: ReactNode; side?: 'top' | 'bottom' }) {
  return (
    <span className="group/tip relative inline-flex">
      {children}
      <span
        role="presentation"
        className={cn(
          'pointer-events-none absolute left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-md bg-fg px-2 py-1 text-xs font-medium text-bg opacity-0 shadow-pop transition-[opacity,transform] duration-200',
          side === 'bottom' ? 'top-full mt-2 translate-y-1' : 'bottom-full mb-2 -translate-y-1',
          'group-hover/tip:translate-y-0 group-hover/tip:opacity-100 group-focus-within/tip:translate-y-0 group-focus-within/tip:opacity-100 [@media(hover:none)]:hidden',
        )}
      >
        {label}
      </span>
    </span>
  );
}