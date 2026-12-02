/**
 * Pointer input of the grid boards (Mines, Pipes, Arrows, Stars, Links, Nonogram).
 *
 * - `cellFromPoint`: the cell under the pointer (browser hit testing, geometric fallback);
 * - `useGridPress`: tap, long press and right click on one cell (Mines, Pipes, Arrows);
 * - `useGridStroke`: press and drag across cells (Stars, Links, Nonogram).
 *
 * Both composables ignore a second finger (pinch to zoom, `touchGuard.ts`) and return the
 * handlers to bind on the board element.
 */
import { onBeforeUnmount, ref, type Ref } from 'vue'

import { createTouchGuard } from './touchGuard'

/** How long a press must be held for the long-press action (ms). */
export const LONG_PRESS_MS = 350

/** The board element and its size in cells. */
interface GridPointerTarget {
  board: Ref<HTMLElement | null>
  columns: () => number
  rows: () => number
  /** No input while true (the board is frozen). */
  disabled?: () => boolean
}

/**
 * Cell under the pointer. Uses the browser's hit testing (the element rendered at that point
 * with a `data-cell` attribute), so it is always consistent with what the user sees. Falls
 * back to the geometry of the board's content box (without border and padding) where hit
 * testing is unavailable or hits no cell. -1 outside the cells.
 */
export function cellFromPoint(
  board: HTMLElement | null,
  point: { clientX: number; clientY: number },
  columns: number,
  rows: number,
): number {
  if (!board) return -1
  const hit =
    typeof document.elementFromPoint === 'function' ? document.elementFromPoint(point.clientX, point.clientY) : null
  const cellEl = hit?.closest<HTMLElement>('[data-cell]')
  if (cellEl && board.contains(cellEl)) return Number(cellEl.dataset.cell)

  const rect = board.getBoundingClientRect()
  // The content box: without border and padding (a tap on a board's margin hits no cell).
  const style = getComputedStyle(board)
  const pad = (side: 'Left' | 'Right' | 'Top' | 'Bottom') => parseFloat(style[`padding${side}`]) || 0
  const width = (board.clientWidth || rect.width) - pad('Left') - pad('Right')
  const height = (board.clientHeight || rect.height) - pad('Top') - pad('Bottom')
  const x = point.clientX - rect.left - board.clientLeft - pad('Left')
  const y = point.clientY - rect.top - board.clientTop - pad('Top')
  if (x < 0 || y < 0 || x >= width || y >= height) return -1
  return Math.floor((y / height) * rows) * columns + Math.floor((x / width) * columns)
}

/** Pointer handlers to bind on the board element. */
export interface GridPointerHandlers {
  onPointerDown: (event: PointerEvent) => void
  onPointerMove: (event: PointerEvent) => void
  onPointerUp: (event: PointerEvent) => void
  onPointerCancel: (event: PointerEvent) => void
}

export interface GridPressOptions extends GridPointerTarget {
  /** A press started on `cell` (e.g. move the keyboard cursor there). */
  onPress?: (cell: number) => void
  /** Press and release on the same cell (see `sameTarget`). */
  onTap: (cell: number) => void
  /** Right click or long press; without it, neither is recognised. */
  onAlt?: (cell: number) => void
  /** Whether a long press on `cell` triggers `onAlt` (default: never). */
  longPress?: (cell: number) => boolean
  /** Whether a release on `cell` still taps `start` (default: the same cell). */
  sameTarget?: (start: number, cell: number) => boolean
}

/**
 * Tap, long press and right click on single cells. Moving to another cell before the
 * release cancels the press (the player is probably scrolling or aiming); `pressing` is the
 * cell whose long press is running (-1 if none), for a visual countdown.
 */
export function useGridPress(options: GridPressOptions): GridPointerHandlers & { pressing: Ref<number> } {
  const pressing = ref(-1)
  const same = options.sameTarget ?? ((start: number, cell: number) => start === cell)
  const touches = createTouchGuard()
  let downCell = -1
  let downId: number | null = null
  let pressTimer: ReturnType<typeof setTimeout> | undefined
  /** The long press already fired or the pointer left the cell – the release must not tap. */
  let consumed = false

  const cellAt = (event: PointerEvent) =>
    cellFromPoint(options.board.value, event, options.columns(), options.rows())

  function cancelPress(): void {
    clearTimeout(pressTimer)
    pressTimer = undefined
    pressing.value = -1
  }

  function reset(): void {
    downId = null
    downCell = -1
    cancelPress()
  }

  function onPointerDown(event: PointerEvent): void {
    if (!touches.down(event)) {
      // A second finger: neither the first one's tap nor its long press counts.
      reset()
      return
    }
    if (options.disabled?.()) return
    const cell = cellAt(event)
    if (cell < 0) return
    if (event.pointerType === 'mouse' && event.button === 2) {
      if (options.onAlt) {
        options.onPress?.(cell)
        options.onAlt(cell)
      }
      return
    }
    if (event.pointerType === 'mouse' && event.button !== 0) return
    options.onPress?.(cell)
    downCell = cell
    downId = event.pointerId
    consumed = false
    cancelPress()
    const onAlt = options.onAlt
    if (onAlt && options.longPress?.(cell)) {
      pressing.value = cell
      pressTimer = setTimeout(() => {
        pressTimer = undefined
        pressing.value = -1
        consumed = true
        onAlt(cell)
      }, LONG_PRESS_MS)
    }
  }

  function onPointerMove(event: PointerEvent): void {
    if (downId === null || event.pointerId !== downId) return
    if (!same(downCell, cellAt(event))) {
      cancelPress()
      consumed = true
    }
  }

  function onPointerUp(event: PointerEvent): void {
    touches.up(event)
    if (downId === null || event.pointerId !== downId) return
    const cell = cellAt(event)
    const start = downCell
    const wasConsumed = consumed
    reset()
    if (!wasConsumed && cell >= 0 && same(start, cell)) options.onTap(start)
  }

  function onPointerCancel(event: PointerEvent): void {
    touches.up(event)
    reset()
  }

  onBeforeUnmount(cancelPress)

  return { pressing, onPointerDown, onPointerMove, onPointerUp, onPointerCancel }
}

/** How a stroke ended. */
interface StrokeEnd {
  /** The cell the stroke started on. */
  start: number
  /** The pointer entered at least one other cell. */
  moved: boolean
  /** Cancelled (a second finger, pointercancel, lost capture) rather than released. */
  cancelled: boolean
}

export interface GridStrokeOptions extends GridPointerTarget {
  /** A stroke starts on `cell`; return `false` to ignore the rest of this gesture. */
  onStart: (cell: number) => boolean | void
  /** The pointer entered another cell of the board. */
  onMove: (cell: number) => void
  /** The stroke ended (released or cancelled). */
  onEnd: (end: StrokeEnd) => void
}

/**
 * Press and drag across cells: `onStart` on the first cell, `onMove` for every further cell
 * entered, `onEnd` once. The pointer is captured, so a drag that leaves the board still ends
 * properly. Bind `onPointerCancel` to `lostpointercapture` as well.
 */
export function useGridStroke(options: GridStrokeOptions): GridPointerHandlers {
  const touches = createTouchGuard()
  let stroke: { pointerId: number; start: number; last: number; moved: boolean } | null = null

  const cellAt = (event: PointerEvent) =>
    cellFromPoint(options.board.value, event, options.columns(), options.rows())

  function end(cancelled: boolean): void {
    const finished = stroke
    stroke = null
    if (finished) options.onEnd({ start: finished.start, moved: finished.moved, cancelled })
  }

  function onPointerDown(event: PointerEvent): void {
    if (!touches.down(event)) {
      // A second finger: end the first one's stroke.
      end(true)
      return
    }
    if (options.disabled?.() || (event.pointerType === 'mouse' && event.button !== 0)) return
    const cell = cellAt(event)
    if (cell < 0) return
    if (options.onStart(cell) === false) return
    try {
      options.board.value?.setPointerCapture(event.pointerId)
    } catch {
      // Not supported (e.g. synthetic events) – dragging still works within the board.
    }
    stroke = { pointerId: event.pointerId, start: cell, last: cell, moved: false }
  }

  function onPointerMove(event: PointerEvent): void {
    if (!stroke || event.pointerId !== stroke.pointerId) return
    const cell = cellAt(event)
    if (cell < 0 || cell === stroke.last) return
    stroke.last = cell
    stroke.moved = true
    options.onMove(cell)
  }

  function onPointerUp(event: PointerEvent): void {
    touches.up(event)
    if (stroke && event.pointerId === stroke.pointerId) end(false)
  }

  function onPointerCancel(event: PointerEvent): void {
    touches.up(event)
    if (stroke && event.pointerId === stroke.pointerId) end(true)
  }

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel }
}
