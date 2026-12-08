/**
 * Canonical DeskFlow mark: the single source of truth for the logo's geometry and colours.
 * LogoMark (Brand.tsx) renders it; public/favicon.svg contains the same values (enforced by logo-geometry.test.ts).
 *
 * Traced from the approved reference image: the monitor's top edge runs flat from the left, then sweeps up in a
 * smooth S-curve into a wide rounded arc at the upper right that drops straight down, as the cable, into the top
 * centre of a tall mouse overlapping the monitor's lower right. The cable continues inside the mouse to an outlined
 * scroll wheel; the mouse has a button-divider line. The monitor has a bottom bezel line above its base edge and a
 * flared stand on a wide base. Drawn on the slate app-icon tile, 32 × 32 units. The stroke is slightly heavier
 * than the reference so the mark still reads at 16 px.
 */

export const MARK_TILE = '#4B5159';
export const MARK_LINE = '#F2F3F5';
export const MARK_STROKE = 1.3;
/** The artwork below is drawn from (0, 0) and centred on the tile by this offset. */
export const MARK_OFFSET = 'translate(4.66 5.37)';

/** Monitor outline: base edge (runs in under the mouse), left side, flat top, S-curve, round arc, cable down to the mouse. */
export const MARK_MONITOR =
  'M13.2 17.12H1.38a1.06 1.06 0 0 1-1.06-1.06V4.4a1.06 1.06 0 0 1 1.06-1.06h7.1C10.07 3.34 10.6 0.32 13.52 0.32a3.97 3.97 0 0 1 3.97 3.97v1.06';
/** Bottom bezel (the line above the base edge). */
export const MARK_BEZEL = 'M0.32 14.63H13.2';
/** Stand: flared neck and wide base. */
export const MARK_STAND = 'M8.06 17.12 7.53 20.94M11.24 17.12 11.77 20.94M5.46 20.94H14.68';
/** Mouse body; filled with the tile colour so it sits in front of the monitor lines. */
export const MARK_MOUSE = { x: 12.61, y: 5.35, width: 9.76, height: 14, rx: 4.88 } as const;
/** Button divider across the mouse (square ends so it meets the outline cleanly). */
export const MARK_BUTTONS = 'M12.61 11.29H22.37';
/** The cable continuing inside the mouse, from its top to the scroll wheel. */
export const MARK_CABLE_IN = 'M17.49 5.35v2.49';
/** Scroll wheel: an outlined capsule, filled with the tile colour so it sits over the divider line. */
export const MARK_WHEEL = { x: 16.39, y: 7.84, width: 2.2, height: 5, rx: 1.1 } as const;
