/** Modes (statistics variants: endless and the dark flight) and speeds of Cave Flyer. */
export const VARIANTS = ['endless', 'dark'];
export const isVariant = (value) => VARIANTS.includes(value);
/** Speeds: how fast the grotto scrolls (calm also widens it). */
export const SPEEDS = ['calm', 'normal', 'fast'];
export const isSpeed = (value) => SPEEDS.includes(value);
