/**
 * Records and settings shared by the arcade games (Snake, Cave Flyer, Bubbles, Shapes …):
 * level progress, the speed a mode's best score was reached with, and the speed setting of
 * new runs. The storage formats are those the games used before, so existing data loads.
 */
import { computed, type Ref } from 'vue'

import { isInt } from './guards'
import { t } from './i18n'
import { usePersistentRef } from './storage'

export interface LevelProgress {
  /** The level that is played next (all levels below it are completed). */
  level: number
}

/**
 * Level progress stored under `key` as `{ level }` (other fields of older saves are dropped).
 * `recordWin(n)` makes level `n + 1` the current one (never going back).
 */
export function useLevelProgress(key: string) {
  const progress = usePersistentRef<LevelProgress>(
    key,
    { level: 1 },
    {
      parse: (raw) => {
        if (typeof raw !== 'object' || raw === null) return undefined
        const { level } = raw as Partial<LevelProgress>
        return { level: isInt(level) && level >= 1 ? level : 1 }
      },
    },
  )

  function recordWin(level: number): void {
    progress.value = { level: Math.max(progress.value.level, level + 1) }
  }

  return { progress, recordWin }
}

/**
 * The speed each mode's best score was reached with (the score itself is in the statistics),
 * stored under `key` as `{ [variant]: speed | null }`.
 */
export function defineBestSpeeds<V extends string, S extends string>(
  key: string,
  variants: readonly V[],
  isSpeed: (value: unknown) => value is S,
) {
  const empty = (): Record<V, S | null> => Object.fromEntries(variants.map((variant) => [variant, null])) as Record<V, S | null>
  const bestSpeeds = usePersistentRef<Record<V, S | null>>(key, empty(), {
    parse: (raw) => {
      if (typeof raw !== 'object' || raw === null) return undefined
      const result = empty()
      for (const variant of variants) {
        const value = (raw as Partial<Record<V, unknown>>)[variant]
        if (isSpeed(value)) result[variant] = value
      }
      return result
    },
  })

  function recordBestSpeed(variant: V, speed: S): void {
    bestSpeeds.value = { ...bestSpeeds.value, [variant]: speed }
  }

  return { bestSpeeds, recordBestSpeed }
}

/**
 * The speed of new runs kept in a game's settings (`speed`): the options for a
 * `SegmentedControl` (labels from `<game>.speeds.<speed>`) and the chosen speed as a typed
 * model (an unknown stored value reads as `fallback`).
 */
export function defineSpeedSetting<S extends string, T extends { speed: string }>(
  settings: Ref<T>,
  game: string,
  speeds: readonly S[],
  isSpeed: (value: unknown) => value is S,
  fallback: S,
) {
  const speedOptions = computed(() =>
    speeds.map((value) => ({ value, label: t(`${game}.speeds.${value}` as 'snake.speeds.normal') })),
  )
  const chosenSpeed = computed<S>({
    get: () => (isSpeed(settings.value.speed) ? settings.value.speed : fallback),
    set: (speed) => {
      settings.value = { ...settings.value, speed }
    },
  })
  return { speedOptions, chosenSpeed }
}
