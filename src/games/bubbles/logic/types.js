/** Modes (statistics variants), speeds and the cell codes of Bubbles. */
export const VARIANTS = ['endless', 'levels', 'time'];
/** Speeds of the time mode: how fast the ceiling comes down. */
export const SPEEDS = ['slow', 'normal', 'fast'];
export const isSpeed = (value) => SPEEDS.includes(value);
/** Number of bubble colours at most (0 … 5). */
export const COLOR_COUNT = 6;
/**
 * A field cell: `EMPTY`, a colour `0 … 5` or `STONE` (cannot pop, only falls).
 * Shots are a colour, `BOMB` or `RAINBOW`.
 */
export const EMPTY = -1;
export const STONE = 9;
export const BOMB = 10;
export const RAINBOW = 11;
export const isColor = (value) => Number.isInteger(value) && value >= 0 && value < COLOR_COUNT;
export const isShot = (value) => typeof value === 'number' && (isColor(value) || value === BOMB || value === RAINBOW);
