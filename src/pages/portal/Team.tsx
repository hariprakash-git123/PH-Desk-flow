import { useEffect, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { Check, Lock, Minus, Trash2, UserPlus, Users } from 'lucide-react';
import { useAuth, useRoles } from '@/auth/AuthProvider';
import { errorMessage } from '@/lib/api/client';
import { teamApi } from '@/lib/api/endpoints';
import type { InviteInput, Member, OrgRole } from '@/lib/api/types';
import { initials, ROLE_LABEL } from '@/lib/format';
import { validateEmail, validateRequired } from '@/lib/validation';
import { useAsync } from '@/hooks/useAsync';
import { usePageMeta } from '@/hooks/usePageMeta';
import { PortalHeader } from '@/components/portal/PortalLayout';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { DataTable, type Column } from '@/components/ui/Data';
import { Alert, EmptyState, ErrorState, SkeletonRows } from '@/components/ui/Feedback';
import { Field, Input, Select } from '@/components/ui/Form';
import { ConfirmDialog, Modal, useToast } from '@/components/ui/Overlay';

const PRIVILEGED: OrgRole[] = ['owner', 'admin'];

/** Mirrors PH-Backend organizations.routes.ts member-management rules, so the UI only offers allowed actions. */
function manageable(actorRole: OrgRole, actorId: string | undefined, m: Member) {
  if (m.userId === actorId) return false;
  if (actorRole === 'owner') return true;
  if (actorRole === 'admin') return !PRIVILEGED.includes(m.role);
  return false;
}
function assignableRoles(actorRole: OrgRole): OrgRole[] {
  return actorRole === 'owner' ? ['owner', 'admin', 'technician', 'user'] : ['technician', 'user'];
}

const permissionMatrix: Array<{ label: string; roles: Record<OrgRole, boolean> }> = [
  { label: 'Connect to own and granted computers', roles: { owner: true, admin: true, technician: true, user: true } },
  { label: 'See and connect to every computer', roles: { owner: true, admin: true, technician: false, user: false } },
  { label: 'Manage computers and access grants', roles: { owner: true, admin: true, technician: false, user: false } },
  { label: 'View team members', roles: { owner: true, admin: true, technician: true, user: false } },
  { label: 'Invite members, change roles, remove', roles: { owner: true, admin: true, technician: false, user: false } },
  { label: 'Manage owners and admins', roles: { owner: true, admin: false, technician: false, user: false } },
  { label: 'View audit log and all sessions', roles: { owner: true, admin: true, technician: false, user: false } },
];

function InviteDialog({ open, onClose, onInvited, actorRole }: { open: boolean; onClose: () => void; onInvited: () => void; actorRole: OrgRole }) {
  const toast = useToast();
  const roles = assignableRoles(actorRole).filter((r): r is InviteInput['role'] => r !== 'owner');
  const [v, setV] = useState<InviteInput>({ name: '', email: '', role: 'technician' });
  const [errors, setErrors] = useState<{ name?: string | null; email?: string | null }>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (open) {
      setV({ name: '', email: '', role: 'technician' });
      setErrors({});
      setFailure(null);
    }
  }, [open]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = { name: validateRequired(v.name, 'their name'), email: validateEmail(v.email) };
    setErrors(found);
    setFailure(null);
    if (found.name || found.email) return;
    setBusy(true);
    try {
      await teamApi.invite({ name: v.name.trim(), email: v.email.trim(), role: v.role });
      toast.success('Invitation sent', `${v.email.trim()} will receive a link to set a password (valid 7 days).`);
      onInvited();
    } catch (err) {
      setFailure(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Invite a team member" description="They’ll get an e-mail to choose a password and join your organization." locked={busy}>
      <form onSubmit={submit} noValidate className="space-y-4">
        {failure && <Alert tone="danger" title="Invitation not sent">{failure}</Alert>}
        <Field label="Name" error={errors.name}>
          {({ id, describedBy, invalid }) => <Input id={id} value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} aria-describedby={describedBy} invalid={invalid} maxLength={120} autoFocus />}
        </Field>
        <Field label="E-mail" error={errors.email}>
          {({ id, describedBy, invalid }) => <Input id={id} type="email" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} aria-describedby={describedBy} invalid={invalid} />}
        </Field>
        <Field label="Role" hint={actorRole === 'admin' ? 'Admins can invite technicians and users. Owners can also invite admins.' : undefined}>
          {({ id, describedBy }) => (
            <Select id={id} value={v.role} onChange={(e) => setV({ ...v, role: e.target.value as InviteInput['role'] })} aria-describedby={describedBy}>
              {roles.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABEL[r]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            Cancel
          </Button>
          <Button type="submit" loading={busy}>
            Send invitation
          </Button>
        </div>
      </form>
    </Modal>
  );
}

export default function Team() {
  usePageMeta({ title: 'Team', noindex: true });
  const { me } = useAuth();
  const { role, isAdmin, canSeeTeam } = useRoles();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const members = useAsync((s) => (canSeeTeam ? teamApi.members(s) : Promise.resolve([] as Member[])), [canSeeTeam]);
  const [inviting, setInviting] = useState(params.get('invite') === '1' && isAdmin);
  const [changing, setChanging] = useState<string | null>(null);
  const [removing, setRemoving] = useState<Member | null>(null);
  const [removeBusy, setRemoveBusy] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  if (!canSeeTeam) {
    return (
      <>
        <PortalHeader title="Team" />
        <Card>
          <EmptyState icon={Lock} title="Team management isn’t available for your role" description="Owners, admins and technicians can view the team. Ask an owner or admin for help." />
        </Card>
      </>
    );
  }

  const changeRole = async (m: Member, next: OrgRole) => {
    if (next === m.role) return;
    setChanging(m.userId);
    try {
      await teamApi.changeRole(m.userId, next);
      members.setData((prev) => (prev ?? []).map((x) => (x.userId === m.userId ? { ...x, role: next } : x)));
      toast.success('Role updated', `${m.name} is now ${ROLE_LABEL[next].toLowerCase()}.`);
    } catch (err) {
      toast.error('Role not changed', errorMessage(err));
    } finally {
      setChanging(null);
    }
  };

  const list = members.data ?? [];
  const pending = list.filter((m) => m.status === 'pending');

  const columns: Array<Column<Member>> = [
    {
      key: 'name',
      header: 'Member',
      cell: (m) => (
        <div className="flex items-center gap-3">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-3 text-xs font-semibold">{initials(m.name)}</span>
          <div className="min-w-0">
            <p className="truncate font-medium">
              {m.name} {m.userId === me?.user.id && <span className="font-normal text-fg-subtle">(you)</span>}
            </p>
            <p className="truncate text-xs text-fg-muted">{m.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      hideBelow: 'lg',
      cell: (m) => (m.status === 'pending' ? <Badge tone="warning">Invitation pending</Badge> : m.status === 'active' ? <Badge tone="success" dot>Active</Badge> : <Badge>{m.status}</Badge>),
    },
    {
      key: 'role',
      header: 'Role',
      cell: (m) =>
        isAdmin && manageable(role, me?.user.id, m) ? (
          <Select value={m.role} onChange={(e) => void changeRole(m, e.target.value as OrgRole)} disabled={changing === m.userId} aria-label={`Role for ${m.name}`} className="h-8 w-36 text-sm" onClick={(e) => e.stopPropagation()}>
            {[...new Set([m.role, ...assignableRoles(role)])].map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]}
              </option>
            ))}
          </Select>
        ) : (
          <Badge tone={PRIVILEGED.includes(m.role) ? 'accent' : 'neutral'}>{ROLE_LABEL[m.role]}</Badge>
        ),
    },
    {
      key: 'actions',
      header: '',
      className: 'w-12 text-right',
      cell: (m) =>
        isAdmin && manageable(role, me?.user.id, m) ? (
          <button type="button" onClick={() => setRemoving(m)} className="grid h-8 w-8 place-items-center rounded-md text-fg-subtle hover:bg-danger-soft hover:text-danger" aria-label={`Remove ${m.name}`}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : null,
    },
  ];

  return (
    <>
      <PortalHeader
        title="Team"
        description={`People in ${me?.organization.name ?? 'your organization'} and what they can do.`}
        actions={
          isAdmin && (
            <Button onClick={() => setInviting(true)} leftIcon={<UserPlus className="h-4 w-4" aria-hidden="true" />}>
              Invite member
            </Button>
          )
        }
      />

      <div className="space-y-6">
        {pending.length > 0 && (
          <Alert tone="info" title={`${pending.length} pending invitation${pending.length === 1 ? '' : 's'}`}>
            {pending.map((p) => p.email).join(', ')} {pending.length === 1 ? 'hasn’t' : 'haven’t'} set a password yet.
          </Alert>
        )}

        <Card>
          <CardHeader title="Members" description={members.data ? `${list.length} member${list.length === 1 ? '' : 's'}` : undefined} />
          {members.status === 'error' && !members.data ? (
            <ErrorState error={members.error} onRetry={members.reload} />
          ) : !members.data ? (
            <SkeletonRows rows={4} />
          ) : list.length === 0 ? (
            <EmptyState icon={Users} title="No members" />
          ) : (
            <DataTable
              caption="Team members"
              rows={list}
              columns={columns}
              rowKey={(m) => m.userId}
              mobileCard={(m) => (
                <div className="flex items-center gap-3">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-surface-3 text-xs font-semibold">{initials(m.name)}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{m.name}</p>
                    <p className="truncate text-xs text-fg-muted">{m.email}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    {columns[2]!.cell(m)}
                    {columns[3]!.cell(m)}
                  </div>
                </div>
              )}
            />
          )}
        </Card>

        <Card>
          <CardHeader title="Roles and permissions" description="Enforced by the DeskFlow service on every request." />
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <caption className="sr-only">Role permissions</caption>
              <thead>
                <tr className="border-b border-line font-mono text-[0.68rem] uppercase tracking-[0.1em] text-fg-subtle">
                  <th scope="col" className="px-5 py-2.5 text-left font-medium">
                    Permission
                  </th>
                  {(['owner', 'admin', 'technician', 'user'] as const).map((r) => (
                    <th key={r} scope="col" className="px-3 py-2.5 text-center font-medium">
                      {ROLE_LABEL[r]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {permissionMatrix.map((row) => (
                  <tr key={row.label}>
                    <th scope="row" className="px-5 py-2.5 text-left font-normal text-fg-muted">
                      {row.label}
                    </th>
                    {(['owner', 'admin', 'technician', 'user'] as const).map((r) => (
                      <td key={r} className="px-3 py-2.5 text-center">
                        {row.roles[r] ? <Check className="mx-auto h-4 w-4 text-accent-ink" aria-label="Yes" /> : <Minus className="mx-auto h-4 w-4 text-fg-subtle" aria-label="No" />}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="border-t border-line px-5 py-3 text-xs text-fg-muted">Nobody can change their own role. An organization always keeps at least one owner.</p>
        </Card>
      </div>

      <InviteDialog
        open={inviting}
        actorRole={role}
        onClose={() => {
          setInviting(false);
          if (params.has('invite')) setParams({}, { replace: true });
        }}
        onInvited={() => {
          setInviting(false);
          members.reload();
        }}
      />
      <ConfirmDialog
        open={removing !== null}
        onClose={() => {
          if (!removeBusy) {
            setRemoving(null);
            setRemoveError(null);
          }
        }}
        title="Remove member?"
        description={
          <>
            <strong className="text-fg">{removing?.name}</strong> loses access to {me?.organization.name} and its computers on their next request.
          </>
        }
        confirmLabel="Remove member"
        busy={removeBusy}
        error={removeError}
        onConfirm={async () => {
          if (!removing) return;
          setRemoveBusy(true);
          setRemoveError(null);
          try {
            await teamApi.remove(removing.userId);
            members.setData((prev) => (prev ?? []).filter((m) => m.userId !== removing.userId));
            toast.success('Member removed');
            setRemoving(null);
          } catch (err) {
            setRemoveError(errorMessage(err));
          } finally {
            setRemoveBusy(false);
          }
        }}
      />
    </>
  );
}
