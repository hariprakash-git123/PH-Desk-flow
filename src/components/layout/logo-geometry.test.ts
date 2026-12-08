import { describe, expect, it } from 'vitest';
import favicon from '../../../public/favicon.svg?raw';
import {
  MARK_BEZEL, MARK_BUTTONS, MARK_CABLE_IN, MARK_LINE, MARK_MONITOR, MARK_MOUSE, MARK_OFFSET, MARK_STAND, MARK_STROKE, MARK_TILE, MARK_WHEEL,
} from './logo-geometry';

const rect = (r: { x: number; y: number; width: number; height: number; rx: number }) =>
  `<rect x="${r.x}" y="${r.y}" width="${r.width}" height="${r.height}" rx="${r.rx}" fill="${MARK_TILE}"/>`;

/** The favicon is a static file, so this keeps it identical to the canonical mark that LogoMark renders. */
describe('favicon matches the canonical DeskFlow mark', () => {
  it('uses the same geometry', () => {
    for (const d of [MARK_MONITOR, MARK_BEZEL, MARK_STAND, MARK_BUTTONS, MARK_CABLE_IN]) expect(favicon).toContain(`d="${d}"`);
    expect(favicon).toContain(`transform="${MARK_OFFSET}"`);
    expect(favicon).toContain(rect(MARK_MOUSE));
    expect(favicon).toContain(rect(MARK_WHEEL));
  });

  it('uses the same colours and stroke', () => {
    expect(favicon).toContain(`fill="${MARK_TILE}"`);
    expect(favicon).toContain(`stroke="${MARK_LINE}"`);
    expect(favicon).toContain(`stroke-width="${MARK_STROKE}"`);
  });
});
