import { Link } from 'react-router';
import { ChevronRight, Monitor, Radio } from 'lucide-react';
import type { Device, SessionListItem } from '@/lib/api/types';
import { formatDateTime, formatDuration, formatRelative, OS_LABEL } from '@/lib/format';
import { DeviceStatusBadge, SessionStatusBadge } from '../ui/Badge';

export function DeviceIcon({ online }: { online: boolean }) {
  return (
    <span className="relative grid h-9 w-9 shrink-0 place-items-center rounded-md border border-line bg-surface-2 text-fg-muted">
      <Monitor className="h-4 w-4" aria-hidden="true" />
      <span className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-surface ${online ? 'bg-success' : 'bg-line-strong'}`} aria-hidden="true" />
    </span>
  );
}

/** Compact device card: mobile table rows and dashboard lists. */
export function DeviceCard({ device }: { device: Device }) {
  return (
    <Link to={`/app/devices/${device.id}`} className="flex items-center gap-3 rounded-md">
      <DeviceIcon online={device.status === 'online'} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{device.deviceName}</p>
        <p className="truncate text-xs text-fg-muted">
          {OS_LABEL[device.osType]}
          {device.osVersion ? ` ${device.osVersion}` : ''} · {device.status === 'online' ? 'Online now' : `Seen ${formatRelative(device.lastSeen)}`}
        </p>
      </div>
      <DeviceStatusBadge status={device.status} />
      <ChevronRight className="h-4 w-4 shrink-0 text-fg-subtle" aria-hidden="true" />
    </Link>
  );
}

export function SessionCard({ session }: { session: SessionListItem }) {
  return (
    <Link to={`/app/sessions/${session.id}`} className="flex items-center gap-3 rounded-md">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-line bg-surface-2 text-fg-muted">
        <Radio className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{session.deviceName ?? 'Removed computer'}</p>
        <p className="truncate text-xs text-fg-muted">
          {session.requesterName ?? 'Unknown user'} · {formatDateTime(session.startedAt ?? session.createdAt)} · {formatDuration(session.startedAt, session.endedAt)}
        </p>
      </div>
      <SessionStatusBadge status={session.status} />
      <ChevronRight className="h-4 w-4 shrink-0 text-fg-subtle" aria-hidden="true" />
    </Link>
  );
}
