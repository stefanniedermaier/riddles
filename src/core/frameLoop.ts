/**
 * The `requestAnimationFrame` loop under the real-time games (Snake, Cave Flyer, the Bubbles
 * clock): while it runs, `tick` gets the time since the previous frame. A long frame (tab in
 * the background, debugger) counts as `MAX_FRAME_MS` at most, so a game never jumps ahead.
 * The loop stops when the calling scope ends.
 */
import { onScopeDispose, readonly, ref } from 'vue'

/** A frame never counts as longer than this (ms). */
export const MAX_FRAME_MS = 250

export interface FrameLoopOptions {
  /**
   * Called every frame with the ms since the previous one (0 on the first frame after a
   * start); returning `false` stops the loop.
   */
  tick: (ms: number) => boolean | void
  /** Injectable for tests. */
  frame?: (callback: FrameRequestCallback) => number
  cancelFrame?: (handle: number) => void
}

/** A frame loop with `start` / `stop`; `running` is the only reactive state. */
export function useFrameLoop(options: FrameLoopOptions) {
  const frame = options.frame ?? ((callback) => requestAnimationFrame(callback))
  const cancelFrame = options.cancelFrame ?? ((handle) => cancelAnimationFrame(handle))

  const running = ref(false)
  let handle = 0
  let last: number | null = null

  function loop(now: number): void {
    if (!running.value) return
    const ms = last === null ? 0 : Math.min(MAX_FRAME_MS, Math.max(0, now - last))
    last = now
    if (options.tick(ms) === false) {
      running.value = false
      return
    }
    if (running.value) handle = frame(loop)
  }

  function start(): void {
    if (running.value) return
    running.value = true
    last = null
    handle = frame(loop)
  }

  function stop(): void {
    if (!running.value) return
    running.value = false
    cancelFrame(handle)
  }

  onScopeDispose(stop)

  return { running: readonly(running), start, stop }
}
