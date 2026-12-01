import { useGameSettings } from '@/core/settings'

export const CONTROLS = ['auto', 'tilt', 'touch'] as const
export type Control = (typeof CONTROLS)[number]

export const SENSITIVITIES = ['low', 'normal', 'high'] as const
export type Sensitivity = (typeof SENSITIVITIES)[number]

/** Full tilt (degrees) per sensitivity. */
export const RANGE: Record<Sensitivity, number> = { low: 35, normal: 25, high: 16 }

/** Tilt Maze settings, persisted under `riddles:tiltmaze:settings`. */
export const mazeSettings = useGameSettings<{ control: string; sensitivity: string; vibration: boolean }>('tiltmaze', {
  /** `auto`: tilt where the device has the sensor, else touch; `tilt`; `touch` (no motion). */
  control: 'auto',
  sensitivity: 'normal',
  /** A short vibration on hard wall hits, falls and the goal (where the device can). */
  vibration: true,
})

export const controlOf = (value: string): Control => ((CONTROLS as readonly string[]).includes(value) ? (value as Control) : 'auto')
export const sensitivityOf = (value: string): Sensitivity =>
  (SENSITIVITIES as readonly string[]).includes(value) ? (value as Sensitivity) : 'normal'
