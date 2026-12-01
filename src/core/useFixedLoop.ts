/**
 * The real-time loop of the action games (Cave Flyer, Tilt Maze): one `requestAnimationFrame`
 * loop with a fixed physics step (`dt`, usually 60 Hz). Time accumulates frame by frame and
 * `step` runs once per whole step – several times on a slow frame, at most `MAX_FRAME_MS`
 * worth – so the game is the same at any frame rate. After the steps `draw` gets how far the time is between the last step and
 * the next (0 … 1), for smooth drawing on 90/120 Hz screens.
 *
 * Drawing goes straight to a canvas; nothing in here is reactive except `running`.
 */
import { onScopeDispose, readonly, ref } from 'vue'

/** A long frame (tab in the background, debugger) counts as this at most. */
const MAX_FRAME_MS = 250

export interface FixedLoopOptions {
  /** Length of one step (seconds). */
  dt: number
  /** One physics step; return `false` when the game is over (the loop stops). */
  step: () => boolean
  /** Draws a frame; `alpha` is the time between the last step and the next (0 … 1). */
  draw: (alpha: number) => void
  /** Injectable for tests. */
  frame?: (callback: FrameRequestCallback) => number
  cancelFrame?: (handle: number) => void
}

export function useFixedLoop(options: FixedLoopOptions) {
  const frame = options.frame ?? ((callback) => requestAnimationFrame(callback))
  const cancelFrame = options.cancelFrame ?? ((handle) => cancelAnimationFrame(handle))
  const stepMs = options.dt * 1000

  const running = ref(false)
  let handle = 0
  let last: number | null = null
  let acc = 0

  function tick(now: number): void {
    if (!running.value) return
    const elapsed = last === null ? 0 : Math.min(MAX_FRAME_MS, Math.max(0, now - last))
    last = now
    acc += elapsed
    while (acc >= stepMs) {
      acc -= stepMs
      if (!options.step()) {
        running.value = false
        acc = 0
        options.draw(1)
        return
      }
    }
    options.draw(acc / stepMs)
    handle = frame(tick)
  }

  function start(): void {
    if (running.value) return
    running.value = true
    last = null
    acc = 0
    handle = frame(tick)
  }

  function pause(): void {
    if (!running.value) return
    running.value = false
    cancelFrame(handle)
  }

  onScopeDispose(pause)

  return { running: readonly(running), start, pause }
}
