/**
 * The clock of the time mode: a frame loop (`core/frameLoop.ts`) that reports the time
 * passed, frame by frame, while it runs. A long frame (tab in the background, debugger)
 * counts as `MAX_FRAME_MS` at most, so the ceiling never jumps several rows at once. The play
 * view pauses it whenever the game must not go on (hidden page, dialog, second finger, a shot
 * in flight does not pause it).
 */
import { useFrameLoop } from '@/core/frameLoop'

export interface CeilingClockOptions {
  /** Called every frame with the ms since the previous frame. */
  tick: (ms: number) => void
  /** Injectable for tests. */
  frame?: (callback: FrameRequestCallback) => number
  cancelFrame?: (handle: number) => void
}

export function useCeilingClock(options: CeilingClockOptions) {
  const loop = useFrameLoop({
    frame: options.frame,
    cancelFrame: options.cancelFrame,
    // The first frame after a start only sets the clock.
    tick: (ms) => {
      if (ms > 0) options.tick(ms)
    },
  })
  return { running: loop.running, start: loop.start, pause: loop.stop }
}
