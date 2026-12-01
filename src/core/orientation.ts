/**
 * Screen orientation – locked only where the orientation is essential (WCAG 1.3.4).
 *
 * The app as a whole follows the device's rotation. Tilt Maze is the exception: the ball rolls
 * with the device's tilt, so its play view asks for portrait while it is open (`lockPortrait`)
 * and lifts the lock again when it closes. Where locking is not allowed (most browser tabs,
 * iOS, some installed apps) the request is silently refused; Tilt Maze then turns its board
 * with the screen instead.
 */
interface Lockable {
  lock?: (orientation: string) => Promise<void>
  unlock?: () => void
}

function orientation(): Lockable | undefined {
  return typeof screen === 'undefined' ? undefined : (screen.orientation as unknown as Lockable | undefined)
}

/** Asks for portrait (best effort); returns the function that lifts the lock again. */
export function lockPortrait(): () => void {
  try {
    orientation()
      ?.lock?.('portrait')
      .catch(() => {})
  } catch {
    // Not supported here.
  }
  return () => {
    try {
      orientation()?.unlock?.()
    } catch {
      // Not supported here.
    }
  }
}
