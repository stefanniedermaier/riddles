/**
 * Screen orientation – locked only where the orientation is essential (WCAG 1.3.4).
 *
 * The app as a whole follows the device's rotation. Two games are the exception:
 *
 * - Tilt Maze: the ball rolls with the device's tilt, so its play view asks for portrait while
 *   it is open (`lockPortrait`) and lifts the lock again when it closes. Where locking is not
 *   allowed (most browser tabs, iOS, some installed apps) the request is silently refused;
 *   Tilt Maze then turns its board with the screen instead.
 * - Cave Flyer: on a phone on its side the field is a thin strip under the browser's bars –
 *   too low to see the cave coming. Its views ask for portrait in the same way and, where that
 *   is refused, cover the screen with a note to turn the phone (`usePortraitOnly`). Tablets
 *   and computers are not affected.
 */
import { onBeforeUnmount, onMounted, readonly, ref, type Ref } from 'vue'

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

/** A phone on its side: a low landscape screen with a touch screen (tablets are taller). */
const PHONE_SIDEWAYS = '(orientation: landscape) and (pointer: coarse) and (max-height: 540px)'

/**
 * For a view that only works upright on a phone: asks for portrait while the view is mounted
 * (best effort) and tells whether the phone is held sideways all the same.
 */
export function usePortraitOnly(): Readonly<Ref<boolean>> {
  const sideways = ref(false)
  let unlock: () => void = () => {}
  let query: MediaQueryList | null = null
  const update = () => {
    sideways.value = query?.matches ?? false
  }
  onMounted(() => {
    unlock = lockPortrait()
    if (typeof matchMedia !== 'function') return
    query = matchMedia(PHONE_SIDEWAYS)
    update()
    query.addEventListener?.('change', update)
  })
  onBeforeUnmount(() => {
    unlock()
    query?.removeEventListener?.('change', update)
  })
  return readonly(sideways)
}
