import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { MailCheck } from 'lucide-react';
import { errorMessage } from '@/lib/api/client';
import { authApi } from '@/lib/api/endpoints';
import { validateEmail, validateNewPassword, validateRequired } from '@/lib/validation';
import { usePageMeta } from '@/hooks/usePageMeta';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Feedback';
import { Checkbox, Field, Input, PasswordInput, PasswordStrengthMeter } from '@/components/ui/Form';
import { AuthCard } from './shared';

interface Values {
  name: string;
  email: string;
  organizationName: string;
  password: string;
  confirm: string;
  terms: boolean;
}
type Errors = Partial<Record<keyof Values, string | null>>;

export default function Register() {
  usePageMeta({ title: 'Create your account', noindex: true });
  const [v, setV] = useState<Values>({ name: '', email: '', organizationName: '', password: '', confirm: '', terms: false });
  const [errors, setErrors] = useState<Errors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sentMessage, setSentMessage] = useState<string | null>(null);

  const set = <K extends keyof Values>(k: K, value: Values[K]) => {
    setV((s) => ({ ...s, [k]: value }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: null }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found: Errors = {
      name: validateRequired(v.name, 'your name'),
      email: validateEmail(v.email),
      organizationName: v.organizationName.length > 120 ? 'Use at most 120 characters.' : null,
      password: validateNewPassword(v.password, v.email),
      confirm: v.confirm !== v.password ? 'Passwords don’t match.' : null,
      terms: v.terms ? null : 'Accept the terms to continue.',
    };
    setErrors(found);
    setFailure(null);
    if (Object.values(found).some(Boolean)) return;
    setBusy(true);
    try {
      const res = await authApi.register({
        name: v.name.trim(),
        email: v.email.trim(),
        password: v.password,
        ...(v.organizationName.trim() ? { organizationName: v.organizationName.trim() } : {}),
      });
      setSentMessage(res.message);
      setV((s) => ({ ...s, password: '', confirm: '' }));
    } catch (err) {
      setFailure(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (sentMessage) {
    return (
      <AuthCard title="Check your inbox" description={sentMessage}>
        <div className="flex items-start gap-3 rounded-lg border border-line bg-surface-2 p-4 text-sm text-fg-muted">
          <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent-ink" aria-hidden="true" />
          <p>
            We sent the link to <strong className="text-fg">{v.email.trim()}</strong>. It is valid for 24 hours. After verifying, sign in to open the portal.
          </p>
        </div>
        <Link to="/login" className="mt-6 block text-center text-sm font-medium text-accent-ink hover:underline">
          Go to sign in
        </Link>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Create your account"
      description="Your organization starts on the Free plan."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-accent-ink hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={submit} noValidate className="space-y-4">
        {failure && (
          <Alert tone="danger" title="We couldn’t create your account">
            {failure}
          </Alert>
        )}
        <Field label="Full name" error={errors.name}>
          {({ id, describedBy, invalid }) => <Input id={id} autoComplete="name" autoFocus value={v.name} onChange={(e) => set('name', e.target.value)} aria-describedby={describedBy} invalid={invalid} maxLength={120} />}
        </Field>
        <Field label="Work e-mail" error={errors.email}>
          {({ id, describedBy, invalid }) => <Input id={id} type="email" autoComplete="email" inputMode="email" value={v.email} onChange={(e) => set('email', e.target.value)} aria-describedby={describedBy} invalid={invalid} />}
        </Field>
        <Field label="Organization name" optional error={errors.organizationName} hint="Defaults to your name. You can rename it later.">
          {({ id, describedBy, invalid }) => <Input id={id} autoComplete="organization" value={v.organizationName} onChange={(e) => set('organizationName', e.target.value)} aria-describedby={describedBy} invalid={invalid} maxLength={120} />}
        </Field>
        <Field label="Password" error={errors.password} hint="At least 12 characters. A long passphrase works well.">
          {({ id, describedBy, invalid }) => <PasswordInput id={id} autoComplete="new-password" value={v.password} onChange={(e) => set('password', e.target.value)} aria-describedby={describedBy} invalid={invalid} maxLength={128} />}
        </Field>
        <PasswordStrengthMeter password={v.password} />
        <Field label="Confirm password" error={errors.confirm}>
          {({ id, describedBy, invalid }) => <PasswordInput id={id} autoComplete="new-password" value={v.confirm} onChange={(e) => set('confirm', e.target.value)} aria-describedby={describedBy} invalid={invalid} maxLength={128} />}
        </Field>
        <div>
          <Checkbox
            checked={v.terms}
            onChange={(e) => set('terms', e.target.checked)}
            label={
              <>
                I agree to the{' '}
                <Link to="/terms" className="text-accent-ink hover:underline" target="_blank">
                  Terms of Service
                </Link>{' '}
                and{' '}
                <Link to="/privacy" className="text-accent-ink hover:underline" target="_blank">
                  Privacy Policy
                </Link>
              </>
            }
            aria-invalid={Boolean(errors.terms) || undefined}
          />
          {errors.terms && <p className="mt-1.5 text-xs font-medium text-danger">{errors.terms}</p>}
        </div>
        <Button type="submit" size="lg" className="w-full" loading={busy}>
          Create account
        </Button>
      </form>
    </AuthCard>
  );
}
