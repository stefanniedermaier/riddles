/**
 * Keeps the screen on while a game is played without touching it (Tilt Maze, plan 27): the
 * Screen Wake Lock API. The browser drops the lock whenever the page is hidden, so it is asked
 * for again when the page comes back while it is wanted. Unsupported or refused → nothing
 * happens (the screen dims as usual).
 */
interface Sentinel {
  release(): Promise<void>
  addEventListener?(type: 'release', listener: () => void): void
}

type WakeLockApi = { request(type: 'screen'): Promise<Sentinel> }

export interface WakeLock {
  acquire(): void
  release(): void
  /** Stops listening (on unmount). */
  dispose(): void
}

export function createWakeLock(nav: { wakeLock?: WakeLockApi } | undefined = globalThis.navigator): WakeLock {
  let wanted = false
  let sentinel: Sentinel | null = null
  let pending = false

  async function request(): Promise<void> {
    const api = nav?.wakeLock
    if (!api || sentinel || pending || typeof document === 'undefined' || document.hidden) return
    pending = true
    try {
      const lock = await api.request('screen')
      if (!wanted) {
        void lock.release().catch(() => {})
        return
      }
      sentinel = lock
      lock.addEventListener?.('release', () => {
        if (sentinel === lock) sentinel = null
      })
    } catch {
      // Refused (battery saver, not visible …): the screen simply dims as usual.
    } finally {
      pending = false
    }
  }

  function onVisibility(): void {
    if (!document.hidden && wanted) void request()
  }

  if (typeof document !== 'undefined') document.addEventListener('visibilitychange', onVisibility)

  return {
    acquire() {
      wanted = true
      void request()
    },
    release() {
      wanted = false
      const lock = sentinel
      sentinel = null
      void lock?.release().catch(() => {})
    },
    dispose() {
      this.release()
      if (typeof document !== 'undefined') document.removeEventListener('visibilitychange', onVisibility)
    },
  }
}
