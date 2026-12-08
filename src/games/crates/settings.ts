import { computed } from 'vue'

import { useGameSettings } from '@/core/settings'
import type { Difficulty } from './logic/types'

/** Crates settings, persisted under `riddles:crates:settings`. */
export const cratesSettings = useGameSettings('crates', {
  /** Stuck crates look wedged: `auto` = on Easy and Medium, `on`, `off` (plan 29, decision 3). */
  showStuck: 'auto',
  /** Arrow buttons below the room, for players who find swiping hard. */
  pad: false,
  /** Walking speed of the animation: `normal` or `fast`. */
  walk: 'normal',
  /** The kind of room chosen last in the lobby: `platforms` or `exit` (*Way out*). */
  lastMode: 'platforms',
})

export const STUCK_OPTIONS = ['auto', 'on', 'off'] as const
export const WALK_OPTIONS = ['normal', 'fast'] as const

/** Whether stuck crates are shown for a difficulty (platform rooms only). */
export function showsStuck(difficulty: Difficulty): boolean {
  const value = cratesSettings.value.showStuck
  return value === 'on' || (value === 'auto' && (difficulty === 'easy' || difficulty === 'medium'))
}

/** Milliseconds per step of the walking animation. */
export const stepMs = computed(() => (cratesSettings.value.walk === 'fast' ? 45 : 85))
