import { describe, expect, it } from 'vitest';
import { actionLabel, formatDuration, initials, isOpenSession } from '../format';

describe('formatDuration', () => {
  it('formats seconds, minutes and hours', () => {
    expect(formatDuration('2026-01-01T00:00:00Z', '2026-01-01T00:00:42Z')).toBe('42s');
    expect(formatDuration('2026-01-01T00:00:00Z', '2026-01-01T00:13:05Z')).toBe('13m 5s');
    expect(formatDuration('2026-01-01T00:00:00Z', '2026-01-01T02:07:00Z')).toBe('2h 7m');
  });
  it('shows a dash when the session never started', () => {
    expect(formatDuration(null, null)).toBe('—');
  });
});

describe('labels', () => {
  it('maps known audit actions and humanizes unknown ones', () => {
    expect(actionLabel('session.terminate')).toBe('Ended a remote session');
    expect(actionLabel('device.revoke')).toBe('Device revoke');
  });
  it('builds initials', () => {
    expect(initials('Asha Rao')).toBe('AR');
    expect(initials('  ')).toBe('?');
  });
  it('treats connecting and active as open sessions', () => {
    expect(isOpenSession('connecting')).toBe(true);
    expect(isOpenSession('active')).toBe(true);
    expect(isOpenSession('ended')).toBe(false);
  });
});
