/** Modes (statistics variants: endless and the dark flight) and speeds of Cave Flyer. */
export const VARIANTS = ['endless', 'dark'] as const
export type Variant = (typeof VARIANTS)[number]

export const isVariant = (value: unknown): value is Variant => VARIANTS.includes(value as Variant)

/** Speeds: how fast the grotto scrolls (calm also widens it). */
export const SPEEDS = ['calm', 'normal', 'fast'] as const
export type Speed = (typeof SPEEDS)[number]

export const isSpeed = (value: unknown): value is Speed => SPEEDS.includes(value as Speed)

/** A point in world units: x along the grotto, y down from the top of the field. */
export interface Point {
  x: number
  y: number
}
