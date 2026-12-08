import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ArrowLeft, CheckCircle2, Circle, History, KeyRound, Pencil, Radio, Trash2, UserPlus, X } from 'lucide-react';
import { useAuth, useRoles } from '@/auth/AuthProvider';
import { ApiError, errorMessage } from '@/lib/api/client';
import { auditApi, devicesApi, sessionsApi, teamApi } from '@/lib/api/endpoints';
import type { AccessMode, Device } from '@/lib/api/types';
import { actionLabel, formatDateTime, formatRelative, OS_LABEL } from '@/lib/format';
import { useAsync } from '@/hooks/useAsync';
import { usePageMeta } from '@/hooks/usePageMeta';
import { SessionCard } from '@/components/portal/Items';
import { PortalHeader } from '@/components/portal/PortalLayout';
import { Badge, DeviceStatusBadge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader, DetailList } from '@/components/ui/Card';
import { Alert, EmptyState, ErrorState, PageLoader, SkeletonRows } from '@/components/ui/Feedback';
import { Field, Input, Select, Switch } from '@/components/ui/Form';
import { ConfirmDialog, Modal, useToast } from '@/components/ui/Overlay';
import { canManage, RemoveDeviceDialog } from './Devices';

function ReadinessItem({ ok, label, hint }: { ok: boolean; label: string; hint?: string }) {
  return (
    <li className="flex gap-2.5 py-2">
      {ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-label="Met" /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" aria-label="Not met" />}
      <div className="text-sm">
        <p className={ok ? 'text-fg' : 'text-fg-muted'}>{label}</p>
        {!ok && hint && <p className="text-xs text-fg-subtle">{hint}</p>}
      </div>
    </li>
  );
}

function RenameDialog({ device, open, onClose, onSaved }: { device: Device; open: boolean; onClose: () => void; onSaved: (d: Device) => void }) {
  const [name, setName] = useState(device.deviceName);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const v = name.trim();
    if (!v) return setError('Enter a name.');
    if (v.length > 120) return setError('Use at most 120 characters.');
    setBusy(true);
    setError(null);
    try {
      onSaved(await devicesApi.update(device.id, { deviceName: v }));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal open={open} onClose={onClose} title="Rename computer" size="sm" locked={busy}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Computer name" error={error}>
          {({ id, describedBy, invalid }) => <Input id={id} value={name} onChange={(e) => setName(e.target.value)} aria-describedby={describedBy} invalid={invalid} maxLength={120} autoFocus />}
        </Field>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            Save
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function AccessGrants({ device }: { device: Device }) {
  const toast = useToast();
  const { canSeeTeam } = useRoles();
  const grants = useAsync((s) => devicesApi.permissions(device.id, s), [device.id]);
  const members = useAsync((s) => (canSeeTeam ? teamApi.members(s) : Promise.resolve(null)), [canSeeTeam]);
  const [adding, setAdding] = useState(false);
  const [userId, setUserId] = useState('');
  const [mode, setMode] = useState<AccessMode>('view_only');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [revoking, setRevoking] = useState<{ id: string; name: string } | null>(null);
  const [revokeBusy, setRevokeBusy] = useState(false);
  const [revokeError, setRevokeError] = useState<string | null>(null);

  const granted = new Set((grants.data ?? []).map((g) => g.userId));
  const candidates = (members.data ?? []).filter((m) => m.userId !== device.ownerId && !granted.has(m.userId) && m.status !== 'deleted');

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!userId) return setError('Choose a team member.');
    setBusy(true);
    setError(null);
    try {
      await devicesApi.grant(device.id, { userId, accessMode: mode });
      toast.success('Access granted');
      setAdding(false);
      setUserId('');
      grants.reload();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Access grants"
        description="Team members who can reach this computer besides its owner and organization admins."
        action={
          canSeeTeam && (
            <Button size="sm" variant="secondary" onClick={() => setAdding(true)} leftIcon={<UserPlus className="h-4 w-4" aria-hidden="true" />}>
              Grant access
            </Button>
          )
        }
      />
      {grants.status === 'error' ? (
        <ErrorState error={grants.error} onRetry={grants.reload} />
      ) : !grants.data ? (
        <SkeletonRows rows={2} />
      ) : grants.data.length === 0 ? (
        <EmptyState icon={KeyRound} title="No additional access" description="Only the owner and organization owners/admins can reach this computer." compact />
      ) : (
        <ul className="divide-y divide-line">
          {grants.data.map((g) => (
            <li key={g.id} className="flex items-center gap-3 px-5 py-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{g.userName || 'Unknown user'}</p>
                <p className="truncate text-xs text-fg-muted">
                  {g.userEmail} · since {formatRelative(g.createdAt)}
                </p>
              </div>
              <Badge tone={g.accessMode === 'full_control' ? 'accent' : 'neutral'}>{g.accessMode === 'full_control' ? 'Full control' : 'View only'}</Badge>
              <button type="button" onClick={() => setRevoking({ id: g.id, name: g.userName || g.userEmail })} className="grid h-8 w-8 place-items-center rounded-md text-fg-subtle hover:bg-danger-soft hover:text-danger" aria-label={`Revoke access for ${g.userName}`}>
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
      {!canSeeTeam && <p className="border-t border-line px-5 py-3 text-xs text-fg-muted">Ask an organization owner or admin to grant access to other members.</p>}

      <Modal open={adding} onClose={() => setAdding(false)} title="Grant access" description={`Allow a team member to reach ${device.deviceName}.`} locked={busy}>
        <form onSubmit={add} className="space-y-4">
          {members.status === 'error' && <Alert tone="danger">{errorMessage(members.error)}</Alert>}
          <Field label="Team member" error={error}>
            {({ id, describedBy, invalid }) => (
              <Select id={id} value={userId} onChange={(e) => setUserId(e.target.value)} aria-describedby={describedBy} invalid={invalid} disabled={!members.data}>
                <option value="">{members.data ? (candidates.length ? 'Choose a member…' : 'Everyone already has access') : 'Loading members…'}</option>
                {candidates.map((m) => (
                  <option key={m.userId} value={m.userId}>
                    {m.name} ({m.email})
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <fieldset>
            <legend className="text-sm font-medium">Access level</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {(
                [
                  ['view_only', 'View only', 'See the screen. Input is refused by the host.'],
                  ['full_control', 'Full control', 'See the screen and use mouse and keyboard.'],
                ] as const
              ).map(([v, label, text]) => (
                <label key={v} className={`cursor-pointer rounded-lg border p-3 text-sm ${mode === v ? 'border-accent bg-accent-soft' : 'border-line hover:border-line-strong'}`}>
                  <input type="radio" name="mode" value={v} checked={mode === v} onChange={() => setMode(v)} className="sr-only" />
                  <span className="font-medium">{label}</span>
                  <span className="mt-0.5 block text-xs text-fg-muted">{text}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAdding(false)} disabled={busy}>
              Cancel
            </Button>
            <Button type="submit" loading={busy} disabled={!candidates.length}>
              Grant access
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={revoking !== null}
        onClose={() => {
          if (!revokeBusy) {
            setRevoking(null);
            setRevokeError(null);
          }
        }}
        title="Revoke access?"
        description={
          <>
            <strong className="text-fg">{revoking?.name}</strong> will no longer be able to start sessions on {device.deviceName}.
          </>
        }
        confirmLabel="Revoke"
        busy={revokeBusy}
        error={revokeError}
        onConfirm={async () => {
          if (!revoking) return;
          setRevokeBusy(true);
          setRevokeError(null);
          try {
            await devicesApi.revokeGrant(device.id, revoking.id);
            grants.setData((prev) => (prev ?? []).filter((g) => g.id !== revoking.id));
            toast.success('Access revoked');
            setRevoking(null);
          } catch (err) {
            setRevokeError(errorMessage(err));
          } finally {
            setRevokeBusy(false);
          }
        }}
      />
    </Card>
  );
}

export default function DeviceDetail() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { me } = useAuth();
  const { isAdmin } = useRoles();
  const device = useAsync((s) => devicesApi.get(id, s), [id]);
  const sessions = useAsync((s) => sessionsApi.list(1, 100, s), []);
  const history = useAsync((s) => (isAdmin ? auditApi.list({ limit: 200 }, s) : Promise.resolve(null)), [isAdmin]);
  const [renaming, setRenaming] = useState(false);
  const [removing, setRemoving] = useState(false);
  const [saving, setSaving] = useState<'auto' | 'unattended' | null>(null);
  usePageMeta({ title: device.data?.deviceName ?? 'Device', noindex: true });

  if (device.status === 'error' && !device.data) {
    return (
      <>
        <PortalHeader title="Device" back={<BackLink />} />
        <Card>
          <ErrorState error={device.error} onRetry={device.reload} title={device.error instanceof ApiError && device.error.status === 404 ? 'This computer wasn’t found' : undefined} />
        </Card>
      </>
    );
  }
  if (!device.data) return <PageLoader label="Loading computer" />;
  const d = device.data;
  const manage = canManage(d);
  const isDeviceOwner = d.ownerId === me?.user.id;
  const deviceSessions = (sessions.data?.items ?? []).filter((s) => s.deviceId === d.id || s.hostDeviceId === d.id);
  const deviceEvents = (history.data?.items ?? []).filter((a) => a.resourceType === 'device' && a.resourceId === d.id);

  const toggle = async (field: 'autoAcceptEnabled' | 'unattendedEnabled', value: boolean) => {
    setSaving(field === 'autoAcceptEnabled' ? 'auto' : 'unattended');
    try {
      const updated = await devicesApi.update(d.id, { [field]: value });
      device.setData(() => updated);
      toast.success(field === 'autoAcceptEnabled' ? (value ? 'Connections turned on' : 'Connections turned off') : value ? 'Unattended access on' : 'Unattended access off', field === 'autoAcceptEnabled' && !value ? 'Open sessions to this computer were ended.' : undefined);
    } catch (err) {
      toast.error('Setting not changed', errorMessage(err));
    } finally {
      setSaving(null);
    }
  };

  return (
    <>
      <PortalHeader
        back={<BackLink />}
        title={
          <span className="flex items-center gap-3">
            {d.deviceName} <DeviceStatusBadge status={d.status} />
          </span>
        }
        description={`${OS_LABEL[d.osType]}${d.osVersion ? ` ${d.osVersion}` : ''} · Owned by ${d.ownerName || 'unknown'}`}
        actions={
          manage && (
            <>
              <Button variant="secondary" onClick={() => setRenaming(true)} leftIcon={<Pencil className="h-4 w-4" aria-hidden="true" />}>
                Rename
              </Button>
              <Button variant="danger-outline" onClick={() => setRemoving(true)} leftIcon={<Trash2 className="h-4 w-4" aria-hidden="true" />}>
                Remove
              </Button>
            </>
          )
        }
      />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <div className="space-y-6">
          <Card>
            <CardHeader title="Device information" />
            <CardBody>
              <DetailList
                items={[
                  { label: 'Name', value: d.deviceName },
                  { label: 'Status', value: <DeviceStatusBadge status={d.status} /> },
                  { label: 'Operating system', value: `${OS_LABEL[d.osType]}${d.osVersion ? ` ${d.osVersion}` : ''}` },
                  { label: 'Agent version', value: d.agentVersion ?? 'Unknown' },
                  { label: 'Owner', value: d.ownerName || '—' },
                  { label: 'Your access', value: { owner: 'Owner', admin: 'Organization admin', full_control: 'Full control', view_only: 'View only' }[d.access] },
                  { label: 'Last seen', value: d.status === 'online' ? 'Online now' : formatDateTime(d.lastSeen, 'Never') },
                  { label: 'Added', value: formatDateTime(d.createdAt) },
                ]}
              />
            </CardBody>
          </Card>

          {manage && <AccessGrants device={d} />}

          <Card>
            <CardHeader title="Recent sessions" description="From your organization’s 100 most recent sessions." />
            {sessions.status === 'error' ? (
              <ErrorState error={sessions.error} onRetry={sessions.reload} />
            ) : !sessions.data ? (
              <SkeletonRows rows={3} />
            ) : deviceSessions.length === 0 ? (
              <EmptyState icon={Radio} title="No recent sessions" compact />
            ) : (
              <ul className="divide-y divide-line">
                {deviceSessions.slice(0, 10).map((s) => (
                  <li key={s.id} className="px-5 py-3 hover:bg-surface-2/60">
                    <SessionCard session={s} />
                  </li>
                ))}
              </ul>
            )}
          </Card>

          {isAdmin && (
            <Card>
              <CardHeader title="Device history" description="Changes to this computer in the latest audit entries." />
              {history.status === 'error' ? (
                <ErrorState error={history.error} onRetry={history.reload} />
              ) : !history.data ? (
                <SkeletonRows rows={2} />
              ) : deviceEvents.length === 0 ? (
                <EmptyState icon={History} title="No recorded changes" compact />
              ) : (
                <ol className="divide-y divide-line">
                  {deviceEvents.map((a) => (
                    <li key={a.id} className="flex justify-between gap-3 px-5 py-3 text-sm">
                      <span>{actionLabel(a.action)}</span>
                      <time dateTime={a.createdAt} className="shrink-0 text-xs text-fg-subtle">
                        {formatDateTime(a.createdAt)}
                      </time>
                    </li>
                  ))}
                </ol>
              )}
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader title="Connection" description="Remote sessions run in Control." />
            <CardBody>
              <ul className="divide-y divide-line">
                <ReadinessItem ok={d.status === 'online'} label="Computer is online" hint="Orbit must be running and connected." />
                <ReadinessItem ok={d.autoAcceptEnabled} label="Owner allows connections" hint="The owner turns on one-click connections below or in Control." />
                <ReadinessItem ok={d.access !== 'view_only'} label="You can control input" hint="Your grant is view only; sessions will be view-only." />
              </ul>
              <Alert tone="neutral" className="mt-4">
                The browser portal has no remote viewer. Open <strong className="text-fg">Control</strong> and choose this computer to connect.
              </Alert>
            </CardBody>
          </Card>

          {manage && (
            <Card>
              <CardHeader title="Access settings" />
              <CardBody className="space-y-5">
                <Switch
                  label="One-click connections"
                  description={isDeviceOwner || d.autoAcceptEnabled ? 'Allow authorized members to connect. Turning this off ends open sessions.' : 'Only the owner of this computer can turn this on.'}
                  checked={d.autoAcceptEnabled}
                  disabled={!d.autoAcceptEnabled && !isDeviceOwner}
                  busy={saving === 'auto'}
                  onChange={(v) => void toggle('autoAcceptEnabled', v)}
                />
                <Switch
                  label="Unattended access"
                  description={isDeviceOwner || d.unattendedEnabled ? 'Allow sessions when nobody is at the computer. Your organization policy must also allow it.' : 'Only the owner of this computer can turn this on.'}
                  checked={d.unattendedEnabled}
                  disabled={!d.unattendedEnabled && !isDeviceOwner}
                  busy={saving === 'unattended'}
                  onChange={(v) => void toggle('unattendedEnabled', v)}
                />
              </CardBody>
            </Card>
          )}
        </div>
      </div>

      <RenameDialog
        key={d.deviceName}
        device={d}
        open={renaming}
        onClose={() => setRenaming(false)}
        onSaved={(u) => {
          device.setData(() => u);
          setRenaming(false);
          toast.success('Computer renamed');
        }}
      />
      <RemoveDeviceDialog device={removing ? d : null} onClose={() => setRemoving(false)} onRemoved={() => navigate('/app/devices', { replace: true })} />
    </>
  );
}

function BackLink() {
  return (
    <Link to="/app/devices" className="inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg">
      <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" /> Devices
    </Link>
  );
}
