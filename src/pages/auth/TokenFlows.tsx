import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';
import { CheckCircle2, MailCheck, XCircle } from 'lucide-react';
import { ApiError, errorMessage } from '@/lib/api/client';
import { authApi } from '@/lib/api/endpoints';
import { validateEmail, validateNewPassword } from '@/lib/validation';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Alert, Spinner } from '@/components/ui/Feedback';
import { Field, Input, PasswordInput, PasswordStrengthMeter } from '@/components/ui/Form';
import { AuthCard, useUrlToken } from './shared';

/* ------------------------------------------------------------------ Verify e-mail */

export function VerifyEmail() {
  usePageMeta({ title: 'Verify your e-mail', noindex: true });
  const token = useUrlToken();
  const [state, setState] = useState<'verifying' | 'done' | 'failed'>(token ? 'verifying' : 'failed');
  const [message, setMessage] = useState<string>(token ? '' : 'This verification link is incomplete. Open the link from your e-mail again.');
  const started = useRef(false);

  useEffect(() => {
    // The token is single use: guard against React StrictMode running effects twice in development.
    if (!token || started.current) return;
    started.current = true;
    authApi
      .verifyEmail(token)
      .then(() => setState('done'))
      .catch((err: unknown) => {
        setState('failed');
        setMessage(err instanceof ApiError && err.code === 'INVALID_TOKEN' ? 'This link has expired or was already used. If your account is verified, just sign in.' : errorMessage(err));
      });
  }, [token]);

  if (state === 'verifying') {
    return (
      <AuthCard title="Verifying your e-mail">
        <div className="flex items-center gap-3 text-sm text-fg-muted" role="status">
          <Spinner /> One moment…
        </div>
      </AuthCard>
    );
  }
  if (state === 'done') {
    return (
      <AuthCard title="E-mail verified" description="Your account is active.">
        <CheckCircle2 className="mb-4 h-8 w-8 text-accent-ink" aria-hidden="true" />
        <ButtonLink to="/login?verified=1" size="lg" className="w-full">
          Sign in
        </ButtonLink>
      </AuthCard>
    );
  }
  return (
    <AuthCard title="We couldn’t verify your e-mail" description={message}>
      <XCircle className="mb-4 h-8 w-8 text-danger" aria-hidden="true" />
      <div className="grid gap-2">
        <ButtonLink to="/login" size="lg">
          Go to sign in
        </ButtonLink>
        <ButtonLink to="/contact?subject=support" variant="secondary" size="lg">
          Contact support
        </ButtonLink>
      </div>
    </AuthCard>
  );
}

/* ------------------------------------------------------------------ Forgot password */

export function ForgotPassword() {
  usePageMeta({ title: 'Reset your password', noindex: true });
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email);
    setError(err);
    setFailure(null);
    if (err) return;
    setBusy(true);
    try {
      const res = await authApi.forgotPassword(email.trim());
      setSent(res.message);
    } catch (e2) {
      setFailure(errorMessage(e2));
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <AuthCard title="Check your inbox" description={sent}>
        <div className="flex items-start gap-3 rounded-lg border border-line bg-surface-2 p-4 text-sm text-fg-muted">
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent-ink" aria-hidden="true" />
          <p>The link is valid for 30 minutes and can be used once. Resetting your password signs you out everywhere.</p>
        </div>
        <Link to="/login" className="mt-6 block text-center text-sm font-medium text-accent-ink hover:underline">
          Back to sign in
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Forgot your password?"
      description="Enter your account’s e-mail and we’ll send you a reset link."
      footer={
        <Link to="/login" className="font-medium text-accent-ink hover:underline">
          Back to sign in
        </Link>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {failure && (
          <Alert tone="danger" title="Request failed">
            {failure}
          </Alert>
        )}
        <Field label="E-mail" error={error}>
          {({ id, describedBy, invalid }) => <Input id={id} type="email" autoComplete="email" inputMode="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} aria-describedby={describedBy} invalid={invalid} />}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          Send reset link
        </Button>
      </form>
    </AuthCard>
  );
}

/* ------------------------------------------------------------------ Reset password (also completes invitations) */

export function ResetPassword() {
  const [params] = useSearchParams();
  const invite = params.get('invite') === '1';
  usePageMeta({ title: invite ? 'Join your team' : 'Choose a new password', noindex: true });
  const token = useUrlToken();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<{ password?: string | null; confirm?: string | null }>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);

  if (!token) {
    return (
      <AuthCard title="This link is incomplete" description="Open the link from your e-mail again, or request a new one.">
        <ButtonLink to="/forgot-password" size="lg" className="w-full">
          Request a new link
        </ButtonLink>
      </AuthCard>
    );
  }

  if (done) {
    return (
      <AuthCard title={invite ? 'You’re all set' : 'Password updated'} description={invite ? 'Your password is set. Sign in to join your team.' : 'For your security, all your other sessions were signed out.'}>
        <ButtonLink to="/login?reset=1" size="lg" className="w-full">
          Sign in
        </ButtonLink>
      </AuthCard>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = { password: validateNewPassword(password), confirm: confirm !== password ? 'Passwords don’t match.' : null };
    setErrors(found);
    setFailure(null);
    if (found.password || found.confirm) return;
    setBusy(true);
    try {
      await authApi.resetPassword(token, password);
      setDone(true);
    } catch (err) {
      setFailure(err instanceof ApiError && err.code === 'INVALID_TOKEN' ? 'This link has expired or was already used. Request a new one.' : errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthCard title={invite ? 'Join your team on DeskFlow' : 'Choose a new password'} description={invite ? 'Set a password to activate your account.' : 'Pick a password you don’t use anywhere else.'}>
      <form onSubmit={submit} noValidate className="space-y-4">
        {failure && (
          <Alert tone="danger" title="We couldn’t update your password" action={<Link to="/forgot-password" className="text-sm font-medium text-accent-ink hover:underline">New link</Link>}>
            {failure}
          </Alert>
        )}
        <Field label="New password" error={errors.password} hint="At least 12 characters.">
          {({ id, describedBy, invalid }) => <PasswordInput id={id} autoComplete="new-password" autoFocus value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby={describedBy} invalid={invalid} maxLength={128} />}
        </Field>
        <PasswordStrengthMeter password={password} />
        <Field label="Confirm password" error={errors.confirm}>
          {({ id, describedBy, invalid }) => <PasswordInput id={id} autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} aria-describedby={describedBy} invalid={invalid} maxLength={128} />}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          {invite ? 'Set password and continue' : 'Update password'}
        </Button>
      </form>
    </AuthCard>
  );
}
