/** Client-side checks that mirror the backend's zod schemas (PH-Backend/src/modules/auth/auth.schemas.ts). */

export const PASSWORD_MIN = 12;
export const PASSWORD_MAX = 128;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(value: string): string | null {
  const v = value.trim();
  if (!v) return 'Enter your e-mail address.';
  if (v.length > 254 || !EMAIL_RE.test(v)) return 'Enter a valid e-mail address.';
  return null;
}

export function validateRequired(value: string, label: string, max = 120): string | null {
  const v = value.trim();
  if (!v) return `Enter ${label}.`;
  if (v.length > max) return `Use at most ${max} characters.`;
  return null;
}

export function validateNewPassword(password: string, email?: string): string | null {
  if (password.length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters.`;
  if (password.length > PASSWORD_MAX) return `Use at most ${PASSWORD_MAX} characters.`;
  if (email && password.toLowerCase() === email.trim().toLowerCase()) return 'Your password must differ from your e-mail address.';
  return null;
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: string;
  hints: string[];
}

/**
 * Advisory strength meter. Length dominates (NIST SP 800-63B, as the backend notes); variety and the absence of
 * obvious patterns add a little. The backend is the authority: it enforces 12–128 characters.
 */
export function passwordStrength(password: string): PasswordStrength {
  if (!password) return { score: 0, label: 'Enter a password', hints: [] };
  const hints: string[] = [];
  let points = 0;
  const len = password.length;
  if (len >= PASSWORD_MIN) points += 1;
  else hints.push(`At least ${PASSWORD_MIN} characters`);
  if (len >= 16) points += 1;
  else if (len >= PASSWORD_MIN) hints.push('16+ characters is stronger');
  const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length;
  if (classes >= 3) points += 1;
  else hints.push('Mix letters, numbers and symbols');
  const repetitive = /(.)\1{3,}/.test(password) || /^(?:1234|abcd|qwer|pass|admin)/i.test(password);
  if (!repetitive && len >= 20) points += 1;
  if (repetitive) hints.push('Avoid repeated or common sequences');
  if (len < PASSWORD_MIN) points = Math.min(points, 1);
  const score = Math.max(0, Math.min(4, points)) as PasswordStrength['score'];
  const label = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'][score] ?? 'Weak';
  return { score, label, hints };
}
