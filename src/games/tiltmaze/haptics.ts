/**
 * Short vibrations (Android; iOS browsers have no vibration API). Switchable in the game's
 * settings. Wall hits are rate-limited, so rattling along a wall does not buzz constantly.
 */
import { mazeSettings } from './settings'

const BUMP_GAP_MS = 120
let lastBump = 0

function vibrate(pattern: number | number[]): void {
  if (!mazeSettings.value.vibration) return
  try {
    globalThis.navigator?.vibrate?.(pattern)
  } catch {
    // Not allowed here (e.g. before the first tap).
  }
}

/** A wall hit; `speed` in cells/s. */
export function bumpVibration(speed: number): void {
  const now = performance.now()
  if (now - lastBump < BUMP_GAP_MS) return
  lastBump = now
  vibrate(Math.round(Math.min(30, 6 + speed * 3)))
}

export const fallVibration = (): void => vibrate([40, 50, 70])
export const goalVibration = (): void => vibrate([25, 40, 25, 40, 90])
