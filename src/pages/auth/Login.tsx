import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '@/auth/AuthProvider';
import { ApiError, errorMessage } from '@/lib/api/client';
import { validateEmail } from '@/lib/validation';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Feedback';
import { Checkbox, Field, Input, PasswordInput } from '@/components/ui/Form';
import { AuthCard, safeNext } from './shared';

function loginError(err: unknown): { title: string; body: string } {
  if (err instanceof ApiError) {
    switch (err.code) {
      case 'INVALID_CREDENTIALS':
        return { title: 'Incorrect e-mail or password', body: 'Check your details and try again.' };
      case 'EMAIL_NOT_VERIFIED':
        return { title: 'Verify your e-mail first', body: 'Open the verification link we sent when you registered, then sign in.' };
      case 'ACCOUNT_DISABLED':
        return { title: 'This account is disabled', body: err.message };
      case 'RATE_LIMITED':
        return { title: 'Too many attempts', body: err.message || 'Wait a few minutes and try again.' };
    }
  }
  return { title: 'We couldn’t sign you in', body: errorMessage(err) };
}

export default function Login() {
  usePageMeta({ title: 'Sign in', noindex: true });
  const { login } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const reason = params.get('reason');

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [errors, setErrors] = useState<{ email?: string | null; password?: string | null }>({});
  const [failure, setFailure] = useState<{ title: string; body: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = { email: validateEmail(email), password: password ? null : 'Enter your password.' };
    setErrors(found);
    setFailure(null);
    if (found.email || found.password) return;
    setBusy(true);
    try {
      await login(email, password, remember);
      navigate(next, { replace: true });
    } catch (err) {
      setFailure(loginError(err));
      setPassword('');
      setBusy(false);
    }
  };

  return (
    <AuthCard
      title="Sign in to DeskFlow"
      description="Manage your computers, people and sessions."
      footer={
        <>
          New to DeskFlow?{' '}
          <Link to="/register" className="font-medium text-accent-ink hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {reason === 'expired' && !failure && (
          <Alert tone="info" title="Your session ended">
            Sign in again to continue.
          </Alert>
        )}
        {params.get('verified') === '1' && !failure && <Alert tone="success" title="E-mail verified. You can sign in now." />}
        {params.get('reset') === '1' && !failure && <Alert tone="success" title="Password updated. Sign in with your new password." />}
        {failure && (
          <Alert tone="danger" title={failure.title}>
            {failure.body}
          </Alert>
        )}
        <Field label="E-mail" error={errors.email}>
          {({ id, describedBy, invalid }) => (
            <Input id={id} type="email" autoComplete="username" inputMode="email" autoFocus value={email} onChange={(e) => setEmail(e.target.value)} aria-describedby={describedBy} invalid={invalid} />
          )}
        </Field>
        <Field
          label="Password"
          error={errors.password}
          aside={
            <Link to="/forgot-password" className="text-xs font-medium text-accent-ink hover:underline">
              Forgot password?
            </Link>
          }
        >
          {({ id, describedBy, invalid }) => <PasswordInput id={id} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} aria-describedby={describedBy} invalid={invalid} maxLength={128} />}
        </Field>
        <Checkbox label="Remember me" description="Stay signed in after closing the browser." checked={remember} onChange={(e) => setRemember(e.target.checked)} />
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          Sign in
        </Button>
      </form>
    </AuthCard>
  );
}
