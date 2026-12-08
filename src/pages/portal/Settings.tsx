import { useState, type FormEvent } from 'react';
import { BadgeCheck, KeyRound, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth, useRoles } from '@/auth/AuthProvider';
import { errorMessage } from '@/lib/api/client';
import { accountApi, authApi } from '@/lib/api/endpoints';
import { formatDateTime, ROLE_LABEL } from '@/lib/format';
import { validateRequired } from '@/lib/validation';
import { usePageMeta } from '@/hooks/usePageMeta';
import { ThemeSelector } from '@/components/layout/Brand';
import { PortalHeader } from '@/components/portal/PortalLayout';
import { AvailabilityBadge, Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Alert } from '@/components/ui/Feedback';
import { Field, Input, Switch } from '@/components/ui/Form';
import { ConfirmDialog, useToast } from '@/components/ui/Overlay';

function NameForm({ label, initial, onSave, disabled, hint }: { label: string; initial: string; onSave: (v: string) => Promise<void>; disabled?: boolean; hint?: string }) {
  const [value, setValue] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const dirty = value.trim() !== initial;
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const err = validateRequired(value, label.toLowerCase());
    setError(err);
    if (err || !dirty) return;
    setBusy(true);
    try {
      await onSave(value.trim());
    } catch (e2) {
      setError(errorMessage(e2));
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row sm:items-start">
      <Field label={label} error={error} hint={hint} className="flex-1">
        {({ id, describedBy, invalid }) => <Input id={id} value={value} onChange={(e) => setValue(e.target.value)} aria-describedby={describedBy} invalid={invalid} disabled={disabled} maxLength={120} />}
      </Field>
      {!disabled && (
        <Button type="submit" variant="secondary" loading={busy} disabled={!dirty} className="sm:mt-[1.625rem]">
          Save
        </Button>
      )}
    </form>
  );
}

export default function Settings() {
  usePageMeta({ title: 'Settings', noindex: true });
  const { me, patchMe, logoutEverywhere } = useAuth();
  const { isAdmin } = useRoles();
  const toast = useToast();
  const [resetState, setResetState] = useState<'idle' | 'sending' | 'sent'>('idle');
  const [resetError, setResetError] = useState<string | null>(null);
  const [confirmAll, setConfirmAll] = useState(false);
  const [allBusy, setAllBusy] = useState(false);
  const [allError, setAllError] = useState<string | null>(null);
  if (!me) return null;

  const sendReset = async () => {
    setResetState('sending');
    setResetError(null);
    try {
      await authApi.forgotPassword(me.user.email);
      setResetState('sent');
    } catch (err) {
      setResetError(errorMessage(err));
      setResetState('idle');
    }
  };

  return (
    <>
      <PortalHeader title="Settings" description="Your profile, organization, security and preferences." />
      <div className="mx-auto max-w-3xl space-y-6">
        <Card>
          <CardHeader title="Profile" />
          <CardBody className="space-y-5">
            <NameForm
              label="Full name"
              initial={me.user.name}
              onSave={async (name) => {
                const u = await accountApi.updateName(me.user.id, name);
                patchMe((m) => ({ ...m, user: { ...m.user, name: u.name } }));
                toast.success('Name updated');
              }}
            />
            <div>
              <p className="text-sm font-medium">E-mail</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="text-sm text-fg-muted">{me.user.email}</span>
                {me.user.emailVerifiedAt ? (
                  <Badge tone="success">
                    <BadgeCheck className="h-3 w-3" aria-hidden="true" /> Verified
                  </Badge>
                ) : (
                  <Badge tone="warning">Not verified</Badge>
                )}
              </div>
              <p className="mt-1 text-xs text-fg-subtle">Contact support to change your e-mail address.</p>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Organization" description={`Your role: ${ROLE_LABEL[me.role]}`} />
          <CardBody className="space-y-4">
            <NameForm
              label="Organization name"
              initial={me.organization.name}
              disabled={!isAdmin}
              hint={isAdmin ? undefined : 'Only owners and admins can rename the organization.'}
              onSave={async (name) => {
                const o = await accountApi.renameOrganization(me.organization.id, name);
                patchMe((m) => ({ ...m, organization: { ...m.organization, name: o.name } }));
                toast.success('Organization renamed');
              }}
            />
            {me.memberships.length > 1 && (
              <p className="text-xs text-fg-muted">
                You belong to {me.memberships.length} organizations: {me.memberships.map((m) => m.name).join(', ')}. The portal shows the one you signed in to.
              </p>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Security" />
          <CardBody className="space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="flex items-center gap-2 text-sm font-medium">
                  <KeyRound className="h-4 w-4 text-fg-subtle" aria-hidden="true" /> Password
                </p>
                <p className="mt-1 text-sm text-fg-muted">We’ll e-mail you a secure link to choose a new password. Changing it signs you out everywhere.</p>
              </div>
              <Button variant="secondary" onClick={sendReset} loading={resetState === 'sending'} disabled={resetState === 'sent'}>
                {resetState === 'sent' ? 'Link sent' : 'Send reset link'}
              </Button>
            </div>
            {resetState === 'sent' && <Alert tone="success" title="Check your inbox">If the address can receive mail, a reset link valid for 30 minutes is on its way.</Alert>}
            {resetError && <Alert tone="danger">{resetError}</Alert>}

            <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="flex items-center gap-2 text-sm font-medium">
                  <ShieldAlert className="h-4 w-4 text-fg-subtle" aria-hidden="true" /> Multi-factor authentication
                </p>
                <p className="mt-1 text-sm text-fg-muted">A second sign-in factor for your account.</p>
              </div>
              <AvailabilityBadge status="planned" />
            </div>

            <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="flex items-center gap-2 text-sm font-medium">
                  <LogOut className="h-4 w-4 text-fg-subtle" aria-hidden="true" /> Sessions
                </p>
                <p className="mt-1 text-sm text-fg-muted">Sign out of DeskFlow on every browser and Control installation, including this one.</p>
              </div>
              <Button variant="danger-outline" onClick={() => setConfirmAll(true)}>
                Sign out everywhere
              </Button>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Appearance" description="Stored in this browser only." />
          <CardBody>
            <ThemeSelector />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Notifications" action={<AvailabilityBadge status="planned" />} />
          <CardBody className="space-y-5">
            <Alert tone="neutral">E-mail notification preferences aren’t supported by the DeskFlow service yet. Account e-mails (verification, password reset, invitations) are always sent.</Alert>
            <Switch label="Session started on my computers" description="Not available yet." checked={false} disabled onChange={() => undefined} />
            <Switch label="New computer added to the organization" description="Not available yet." checked={false} disabled onChange={() => undefined} />
          </CardBody>
        </Card>

        {me.user.emailVerifiedAt && <p className="text-center text-xs text-fg-subtle">E-mail verified {formatDateTime(me.user.emailVerifiedAt)}</p>}
      </div>

      <ConfirmDialog
        open={confirmAll}
        onClose={() => !allBusy && setConfirmAll(false)}
        title="Sign out everywhere?"
        description="All your refresh sessions are revoked. You’ll need to sign in again on every device, including this browser."
        confirmLabel="Sign out everywhere"
        busy={allBusy}
        error={allError}
        onConfirm={async () => {
          setAllBusy(true);
          setAllError(null);
          try {
            await logoutEverywhere();
          } catch (err) {
            setAllError(errorMessage(err));
            setAllBusy(false);
          }
        }}
      />
    </>
  );
}
