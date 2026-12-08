import { describe, expect, it } from 'vitest';
import { passwordStrength, PASSWORD_MAX, PASSWORD_MIN, validateEmail, validateNewPassword, validateRequired } from '../validation';

describe('validateEmail', () => {
  it('accepts normal addresses and trims', () => {
    expect(validateEmail('  asha@example.com ')).toBeNull();
  });
  it('rejects empty, malformed and over-long addresses', () => {
    expect(validateEmail('')).toMatch(/Enter your e-mail/);
    expect(validateEmail('not-an-email')).toMatch(/valid/);
    expect(validateEmail(`${'a'.repeat(250)}@example.com`)).toMatch(/valid/);
  });
});

describe('validateNewPassword (mirrors PH-Backend auth.schemas.ts)', () => {
  it(`enforces ${PASSWORD_MIN}–${PASSWORD_MAX} characters`, () => {
    expect(validateNewPassword('short')).toMatch(/at least 12/);
    expect(validateNewPassword('x'.repeat(PASSWORD_MAX + 1))).toMatch(/at most 128/);
    expect(validateNewPassword('correct horse battery')).toBeNull();
  });
  it('refuses a password equal to the e-mail address', () => {
    expect(validateNewPassword('asha@example.com', 'Asha@Example.com')).toMatch(/differ/);
  });
});

describe('validateRequired', () => {
  it('requires non-blank input within the limit', () => {
    expect(validateRequired('   ', 'your name')).toBe('Enter your name.');
    expect(validateRequired('a'.repeat(121), 'your name')).toMatch(/at most 120/);
    expect(validateRequired('Asha', 'your name')).toBeNull();
  });
});

describe('passwordStrength', () => {
  it('never rates a too-short password above weak', () => {
    expect(passwordStrength('Ab1!Ab1!').score).toBeLessThanOrEqual(1);
  });
  it('rates long, varied passphrases highest', () => {
    expect(passwordStrength('Correct-Horse-Battery-9-Staple').score).toBe(4);
  });
  it('flags repeated sequences', () => {
    expect(passwordStrength('aaaaaaaaaaaaaaaa').hints.join(' ')).toMatch(/repeated|common/i);
  });
});
