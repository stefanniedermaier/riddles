import { useGameSettings } from '@/core/settings'

/** How far the aim line reaches. */
export const AIM_LINES = ['short', 'target', 'full'] as const
export type AimLine = (typeof AIM_LINES)[number]
export const isAimLine = (value: unknown): value is AimLine => AIM_LINES.includes(value as AimLine)

/**
 * How to aim on a touch screen: `below` – like a slingshot, press and pull down (the shot goes
 * the opposite way); `above` – touch the field above the turret where the shot should go.
 */
export const CONTROLS = ['below', 'above'] as const
export type Controls = (typeof CONTROLS)[number]
export const isControls = (value: unknown): value is Controls => CONTROLS.includes(value as Controls)

/** Bubbles settings, persisted under `riddles:bubbles:settings`. */
export const bubblesSettings = useGameSettings('bubbles', {
  /** `short`: first stretch only, `target`: up to the first bubble, `full`: plus the landing cell. */
  aimLine: 'target',
  /** Aiming by touch: pull down below the press point (`below`) or point above (`above`). */
  controls: 'below',
  /** A symbol on every bubble, so colours are told apart without colour vision. */
  symbols: true,
  /** Speed of new time runs (`slow`, `normal`, `fast`); a run keeps its speed. */
  speed: 'normal',
})
