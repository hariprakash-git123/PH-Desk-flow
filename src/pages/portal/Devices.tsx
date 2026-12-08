import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { Download, Monitor, RefreshCw, SearchX, Trash2 } from 'lucide-react';
import { errorMessage } from '@/lib/api/client';
import { devicesApi } from '@/lib/api/endpoints';
import type { Device, DeviceStatus, OsType } from '@/lib/api/types';
import { DEVICE_STATUS_LABEL, formatRelative, OS_LABEL } from '@/lib/format';
import { useAsync, useDebounced, usePolling } from '@/hooks/useAsync';
import { usePageMeta } from '@/hooks/usePageMeta';
import { DeviceCard, DeviceIcon } from '@/components/portal/Items';
import { PortalHeader } from '@/components/portal/PortalLayout';
import { Badge, DeviceStatusBadge } from '@/components/ui/Badge';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/ui/Data';
import { EmptyState, ErrorState, SkeletonRows } from '@/components/ui/Feedback';
import { SearchInput, Select } from '@/components/ui/Form';
import { ConfirmDialog, useToast } from '@/components/ui/Overlay';

type GroupBy = 'none' | 'status' | 'os' | 'owner';
const ACCESS_LABEL = { owner: 'Owner', admin: 'Admin', full_control: 'Full control', view_only: 'View only' } as const;

export function canManage(d: Device) {
  return (d.access === 'owner' || d.access === 'admin') && d.status !== 'revoked';
}

export function RemoveDeviceDialog({ device, onClose, onRemoved }: { device: Device | null; onClose: () => void; onRemoved: (d: Device) => void }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  return (
    <ConfirmDialog
      open={device !== null}
      onClose={() => {
        if (!busy) {
          setError(null);
          onClose();
        }
      }}
      title="Remove this computer?"
      description={
        <>
          <strong className="text-fg">{device?.deviceName}</strong> will be removed from your organization. Its credentials are revoked immediately, open sessions to it are ended, and access grants are withdrawn. To add it again, sign in to Orbit on it.
        </>
      }
      confirmText={device?.deviceName}
      confirmLabel="Remove computer"
      busy={busy}
      error={error}
      onConfirm={async () => {
        if (!device) return;
        setBusy(true);
        setError(null);
        try {
          await devicesApi.remove(device.id);
          toast.success('Computer removed', device.deviceName);
          onRemoved(device);
        } catch (err) {
          setError(errorMessage(err));
        } finally {
          setBusy(false);
        }
      }}
    />
  );
}

export default function Devices() {
  usePageMeta({ title: 'Devices', noindex: true });
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<DeviceStatus | ''>('');
  const [os, setOs] = useState<OsType | ''>('');
  const [groupBy, setGroupBy] = useState<GroupBy>('none');
  const [removing, setRemoving] = useState<Device | null>(null);
  const q = useDebounced(query.trim(), 300);

  const devices = useAsync((signal) => devicesApi.list({ q: q || undefined, status: status || undefined, os: os || undefined }, signal), [q, status, os]);
  // Presence changes arrive from the backend; refresh every 30 s while visible (badges animate on real changes).
  usePolling(devices.reload, 30_000);
  const rows = devices.data ?? [];
  const filtered = Boolean(q || status || os);

  const groups = useMemo(() => {
    if (groupBy === 'none') return [{ key: 'all', label: '', rows }];
    const keyOf = (d: Device) => (groupBy === 'status' ? DEVICE_STATUS_LABEL[d.status] : groupBy === 'os' ? OS_LABEL[d.osType] : d.ownerName || 'Unknown owner');
    const map = new Map<string, Device[]>();
    for (const d of rows) map.set(keyOf(d), [...(map.get(keyOf(d)) ?? []), d]);
    return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([label, r]) => ({ key: label, label, rows: r }));
  }, [rows, groupBy]);

  const columns: Array<Column<Device>> = [
    {
      key: 'name',
      header: 'Computer',
      cell: (d) => (
        <div className="flex items-center gap-3">
          <DeviceIcon online={d.status === 'online'} />
          <div className="min-w-0">
            <p className="truncate font-medium">{d.deviceName}</p>
            <p className="truncate text-xs text-fg-muted">{d.agentVersion ? `Agent ${d.agentVersion}` : 'Agent version unknown'}</p>
          </div>
        </div>
      ),
    },
    { key: 'status', header: 'Status', cell: (d) => <DeviceStatusBadge status={d.status} /> },
    { key: 'os', header: 'Operating system', hideBelow: 'lg', cell: (d) => <span className="text-fg-muted">{OS_LABEL[d.osType]}{d.osVersion ? ` ${d.osVersion}` : ''}</span> },
    { key: 'owner', header: 'Owner', hideBelow: 'xl', cell: (d) => <span className="text-fg-muted">{d.ownerName || '—'}</span> },
    { key: 'seen', header: 'Last seen', hideBelow: 'lg', cell: (d) => <span className="text-fg-muted">{d.status === 'online' ? 'Now' : formatRelative(d.lastSeen)}</span> },
    { key: 'access', header: 'Your access', cell: (d) => <Badge tone={d.access === 'view_only' ? 'neutral' : 'accent'}>{ACCESS_LABEL[d.access]}</Badge> },
    {
      key: 'actions',
      header: '',
      className: 'w-12 text-right',
      cell: (d) =>
        canManage(d) ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setRemoving(d);
            }}
            className="grid h-8 w-8 place-items-center rounded-md text-fg-subtle hover:bg-danger-soft hover:text-danger"
            aria-label={`Remove ${d.deviceName}`}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null,
    },
  ];

  return (
    <>
      <PortalHeader
        title="Devices"
        description="Computers in your organization that run Orbit."
        actions={
          <>
            <Button variant="secondary" onClick={devices.reload} loading={devices.isLoading && Boolean(devices.data)} leftIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}>
              Refresh
            </Button>
            <ButtonLink to="/download" leftIcon={<Download className="h-4 w-4" aria-hidden="true" />}>
              Add computer
            </ButtonLink>
          </>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-line p-4 lg:flex-row lg:items-center">
          <SearchInput value={query} onChange={setQuery} placeholder="Search by computer name" className="lg:max-w-xs lg:flex-1" aria-label="Search computers" />
          <div className="grid grid-cols-3 gap-2 lg:ml-auto lg:flex">
            <Select value={status} onChange={(e) => setStatus(e.target.value as DeviceStatus | '')} aria-label="Filter by status" className="lg:w-36">
              <option value="">All statuses</option>
              {(['online', 'offline', 'pending', 'disabled'] as const).map((s) => (
                <option key={s} value={s}>
                  {DEVICE_STATUS_LABEL[s]}
                </option>
              ))}
            </Select>
            <Select value={os} onChange={(e) => setOs(e.target.value as OsType | '')} aria-label="Filter by operating system" className="lg:w-36">
              <option value="">All systems</option>
              {(['windows', 'macos', 'linux'] as const).map((o) => (
                <option key={o} value={o}>
                  {OS_LABEL[o]}
                </option>
              ))}
            </Select>
            <Select value={groupBy} onChange={(e) => setGroupBy(e.target.value as GroupBy)} aria-label="Group computers" className="lg:w-40">
              <option value="none">No grouping</option>
              <option value="status">Group by status</option>
              <option value="os">Group by system</option>
              <option value="owner">Group by owner</option>
            </Select>
          </div>
        </div>

        {devices.status === 'error' && !devices.data ? (
          <ErrorState error={devices.error} onRetry={devices.reload} />
        ) : !devices.data ? (
          <SkeletonRows rows={6} />
        ) : rows.length === 0 ? (
          filtered ? (
            <EmptyState
              icon={SearchX}
              title="No computers match"
              description="Try a different name or clear the filters."
              action={
                <Button
                  variant="secondary"
                  onClick={() => {
                    setQuery('');
                    setStatus('');
                    setOs('');
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <EmptyState
              icon={Monitor}
              title="No computers yet"
              description="Install Orbit on a computer and sign in with your DeskFlow account. It appears here as soon as it connects."
              action={<ButtonLink to="/download">Get Orbit</ButtonLink>}
            />
          )
        ) : (
          <div aria-busy={devices.isLoading}>
            {groups.map((g) => (
              <section key={g.key} aria-label={g.label || 'Computers'}>
                {g.label && (
                  <h2 className="flex items-center gap-2 border-b border-line bg-surface-2/60 px-5 py-2 font-mono text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-fg-muted">
                    {g.label}
                    <span className="font-normal text-fg-subtle">{g.rows.length}</span>
                  </h2>
                )}
                <DataTable caption={g.label ? `Computers: ${g.label}` : 'Computers'} rows={g.rows} columns={columns} rowKey={(d) => d.id} onRowClick={(d) => navigate(`/app/devices/${d.id}`)} mobileCard={(d) => <DeviceCard device={d} />} />
              </section>
            ))}
            <p className="border-t border-line px-5 py-3 text-sm text-fg-muted">
              {rows.length} computer{rows.length === 1 ? '' : 's'}
              {filtered ? ' match your filters' : ''}
            </p>
          </div>
        )}
      </Card>

      <RemoveDeviceDialog
        device={removing}
        onClose={() => setRemoving(null)}
        onRemoved={(d) => {
          setRemoving(null);
          devices.setData((prev) => (prev ?? []).filter((x) => x.id !== d.id));
        }}
      />
    </>
  );
}
