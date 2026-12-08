import { describe, expect, it } from 'vitest';
import { safeNext } from '../redirect';

const ORIGIN = 'https://www.example.test';

describe('safeNext (post-login redirect guard)', () => {
  it('keeps same-site paths with query and hash', () => {
    expect(safeNext(encodeURIComponent('/app/devices?x=1#top'), '/app', ORIGIN)).toBe('/app/devices?x=1#top');
  });
  it('falls back for missing, external and protocol-relative targets', () => {
    expect(safeNext(null, '/app', ORIGIN)).toBe('/app');
    expect(safeNext('https://evil.example/x', '/app', ORIGIN)).toBe('/app');
    expect(safeNext(encodeURIComponent('//evil.example/x'), '/app', ORIGIN)).toBe('/app');
    // Browsers treat "/\host" like "//host" (protocol-relative), so a leading slash-backslash must be refused.
    expect(safeNext('/\\evil.example', '/app', ORIGIN)).toBe('/app');
    expect(safeNext(encodeURIComponent('/\\evil.example'), '/app', ORIGIN)).toBe('/app');
  });
});
