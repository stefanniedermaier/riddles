/**
 * Input helpers of the real-time and swipe games: arrow keys / WASD as directions, a filter
 * for keys typed into form fields, and swipe detection on a board.
 */
import { onScopeDispose } from 'vue'

import { createTouchGuard } from './touchGuard'

export type Direction = 'up' | 'down' | 'left' | 'right'

const KEY_DIRECTIONS: Readonly<Record<string, Direction>> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
}

/** The direction of an arrow key or W/A/S/D (either case), or `null` for any other key. */
export function directionFromKey(key: string): Direction | null {
  return KEY_DIRECTIONS[key.length === 1 ? key.toLowerCase() : key] ?? null
}

/** Whether a key event belongs to a text field or select (games must not react to it). */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || (target as HTMLElement).isContentEditable === true
}

/**
 * The direction of a movement by `dx` / `dy` px: `null` when it is shorter than `threshold`
 * on its longer axis, or – with `ratio` above 1 – when neither axis dominates by that ratio.
 */
export function swipeDirection(dx: number, dy: number, threshold: number, ratio = 1): Direction | null {
  const [ax, ay] = [Math.abs(dx), Math.abs(dy)]
  if (Math.max(ax, ay) < threshold) return null
  if (ax >= ay * ratio) return dx > 0 ? 'right' : 'left'
  if (ay >= ax * ratio) return dy > 0 ? 'down' : 'up'
  return null
}

export interface SwipeOptions {
  /** Minimum swipe distance in px (on the dominant axis). */
  threshold: number
  /**
   * Turn while the finger moves, as soon as the swipe is long enough and one axis dominates
   * by this ratio; the next swipe is measured from there (one long swipe can turn twice).
   * Without it, a swipe is judged on release only.
   */
  dominance?: number
  onSwipe: (direction: Direction) => void
  /** A touch that ended without any swipe. */
  onTap?: () => void
  /** A second finger came down (pinch to zoom): the gesture is cancelled. */
  onMultitouch?: () => void
}

/**
 * Swipe detection for one board: bind the returned `onPointerDown` to the board's
 * `pointerdown`; moves and the release are followed on `window`. Only one finger plays – a
 * second one cancels the gesture. Listeners are removed when the calling scope ends.
 */
export function useSwipe(options: SwipeOptions) {
  const touches = createTouchGuard()
  let start: { id: number; x: number; y: number; turned: boolean } | null = null

  function stop(): void {
    start = null
    window.removeEventListener('pointermove', onPointerMove)
    window.removeEventListener('pointerup', onPointerUp)
    window.removeEventListener('pointercancel', onPointerCancel)
  }

  function onPointerDown(event: PointerEvent): void {
    if (!touches.down(event)) {
      stop()
      options.onMultitouch?.()
      return
    }
    if (event.pointerType === 'mouse' && event.button !== 0) return
    start = { id: event.pointerId, x: event.clientX, y: event.clientY, turned: false }
    if (options.dominance !== undefined) window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    window.addEventListener('pointercancel', onPointerCancel)
  }

  function onPointerMove(event: PointerEvent): void {
    if (!start || event.pointerId !== start.id || touches.multi) return
    const direction = swipeDirection(event.clientX - start.x, event.clientY - start.y, options.threshold, options.dominance)
    if (!direction) return
    options.onSwipe(direction)
    start = { ...start, x: event.clientX, y: event.clientY, turned: true }
  }

  function onPointerUp(event: PointerEvent): void {
    touches.up(event)
    if (!start || event.pointerId !== start.id) return
    const { x, y, turned } = start
    const multi = touches.multi
    stop()
    if (multi) return
    // A quick flick may end before a move event crossed the threshold: judge it on release.
    const direction = swipeDirection(event.clientX - x, event.clientY - y, options.threshold)
    if (direction) options.onSwipe(direction)
    else if (!turned) options.onTap?.()
  }

  function onPointerCancel(event: PointerEvent): void {
    touches.up(event)
    stop()
  }

  onScopeDispose(stop)

  return { onPointerDown }
}
