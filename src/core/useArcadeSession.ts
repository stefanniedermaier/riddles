/**
 * The life cycle of an arcade game's play view (Snake, Merge, Cave Flyer, Bubbles, Blocks,
 * Shapes) – the counterpart of `usePuzzleSession` for games played in endless runs:
 *
 * - a new run (`?new=1`, given to the view as the `newGame` prop) or the saved run of the
 *   mode; without either the view goes back to the lobby. `?new=1` is dropped right away,
 *   so a reload resumes the run instead of starting another one;
 * - a run is saved only once it has its first move (`hasMoves`; an untouched run clears the
 *   slot, so merely opening a mode leaves no "Continue" behind) and counts as started
 *   (statistics) with that move (`countStart`); it is saved again when the page is hidden,
 *   on `pagehide` and when leaving;
 * - the app in the background or the window losing focus calls `pause`;
 * - the pause menu, rules and confirm dialogs, the result and timers that end with the view;
 * - a new game while a run is going on records the run being replaced (`abandon`).
 */
import { computed, onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { useRouter } from 'vue-router'

import type { GameId } from '@/games/types'
import { dialogOpen } from './dialogs'
import { isTypingTarget } from './input'
import { returnTo } from './navigation'
import type { SaveSlot } from './saveSlot'
import { getVariantStats, recordFinish, recordStart } from './stats'

export interface ArcadeSessionOptions<R> {
  gameId: GameId
  /** The mode (statistics variant). The view is created afresh for every mode. */
  variant: string
  /** Where the running run of this mode is stored. */
  slot: SaveSlot<R>
  /** The view's `newGame` prop: `'1'` starts a new run. */
  newGame: string | undefined
  /** Route params of the play view (the mode), to drop `?new=1`. */
  params?: Record<string, string>
  /** A fresh run of this mode. */
  create: () => R
  /** The run as it should be saved now, or `null` when there is nothing to save (none, over). */
  snapshot: () => R | null
  /** Whether a run had its first move (only those are saved and count as started). */
  hasMoves: (run: R) => boolean
  /** Puts a fresh run on screen (reset the view state; dialogs are closed already). */
  restart: (run: R) => void
  /** Records the run that a new game replaces (it had moves and is not over). */
  abandon?: () => void
  /** Whether "New game" asks first (default: while a run with moves is going on). */
  confirmNew?: () => boolean
  /** The page was hidden or the window lost focus. */
  pause?: () => void
  /** Keys pressed while no dialog is open and no text field has focus (no Ctrl/⌘/Alt). */
  onKeydown?: (event: KeyboardEvent) => void
  onKeyup?: (event: KeyboardEvent) => void
}

/** What `finish` recorded. */
export interface ArcadeFinish {
  /** A new best score (not for the first finished run). */
  newBest: boolean
  /** The score is the mode's best so far (also the very first one). */
  improved: boolean
  /** The best score now. */
  best: number
}

export function useArcadeSession<R, Res = unknown>(options: ArcadeSessionOptions<R>) {
  const { gameId, variant, slot } = options
  const router = useRouter()

  const isNew = options.newGame === '1'
  /** The run the view starts with: a new one, the saved one, or `null` (back to the lobby). */
  const initial: R | null = isNew ? options.create() : slot.load()
  // Drop `?new=1` right away so a reload resumes this run instead of starting another one.
  if (isNew) void router.replace({ name: `${gameId}-play`, params: options.params ?? {} })

  const menuOpen = ref(false)
  const showRules = ref(false)
  const confirmNew = ref(false)
  const result = ref(null) as Ref<Res | null>

  // --- Saving and statistics --------------------------------------------------------------

  /** Saves the run – or clears the slot while it has no move yet. */
  function persist(): void {
    const run = options.snapshot()
    if (!run) return
    if (options.hasMoves(run)) slot.save(run)
    else slot.clear()
  }

  /** Call before the move is applied: the first move of a run counts it as started. */
  function countStart(run: R): void {
    if (!options.hasMoves(run)) recordStart(gameId, variant)
  }

  /** Records a finished (or abandoned) run's score. */
  function finish(score: number): ArcadeFinish {
    const before = getVariantStats(gameId, variant).bestScore
    const { newBestScore } = recordFinish(gameId, variant, { score })
    return { newBest: newBestScore, improved: before === undefined || score > before, best: Math.max(before ?? 0, score) }
  }

  /** The best score of the mode, including the running score. */
  function best(score: () => number) {
    return computed(() => Math.max(getVariantStats(gameId, variant).bestScore ?? 0, score()))
  }

  // --- Timers that end with the view or the run --------------------------------------------

  const timers = new Set<ReturnType<typeof setTimeout>>()

  /** Runs `fn` after `ms`, unless the view is gone or a new run started by then. */
  function later(fn: () => void, ms: number): void {
    const id = setTimeout(() => {
      timers.delete(id)
      fn()
    }, ms)
    timers.add(id)
  }

  function clearTimers(): void {
    for (const id of timers) clearTimeout(id)
    timers.clear()
  }

  // --- New game and leaving ----------------------------------------------------------------

  function inProgress(): boolean {
    const run = options.snapshot()
    return run !== null && options.hasMoves(run)
  }

  /** Replaces the run on screen with `run` (no recording): dialogs close, timers end. */
  function replace(run: R): void {
    clearTimers()
    menuOpen.value = false
    confirmNew.value = false
    result.value = null
    options.restart(run)
    persist()
  }

  /** A new run; a run going on is recorded first. */
  function startNew(): void {
    if (inProgress()) options.abandon?.()
    replace(options.create())
  }

  /** "New game" in the pause menu: asks first while a run is going on. */
  function requestNew(): void {
    if (options.confirmNew ? options.confirmNew() : inProgress()) {
      menuOpen.value = false
      confirmNew.value = true
    } else {
      startNew()
    }
  }

  function toMenu(): void {
    menuOpen.value = false
    void returnTo(router, { name: gameId })
  }

  function toHome(): void {
    void returnTo(router, { name: 'home' })
  }

  // --- Life cycle --------------------------------------------------------------------------

  function onVisibilityChange(): void {
    if (!document.hidden) return
    options.pause?.()
    persist()
  }

  function onBlur(): void {
    options.pause?.()
  }

  function onKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey || dialogOpen.value || isTypingTarget(event.target)) return
    options.onKeydown?.(event)
  }

  function onKeyup(event: KeyboardEvent): void {
    options.onKeyup?.(event)
  }

  let listening = false

  onMounted(() => {
    if (!initial) {
      // Nothing to resume – back to the lobby.
      void router.replace({ name: gameId })
      return
    }
    if (isNew) persist() // drops an older, replaced save of this mode
    listening = true
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pagehide', persist)
    window.addEventListener('blur', onBlur)
    window.addEventListener('keydown', onKeydown)
    window.addEventListener('keyup', onKeyup)
  })

  onBeforeUnmount(() => {
    clearTimers()
    if (!listening) return
    persist()
    document.removeEventListener('visibilitychange', onVisibilityChange)
    window.removeEventListener('pagehide', persist)
    window.removeEventListener('blur', onBlur)
    window.removeEventListener('keydown', onKeydown)
    window.removeEventListener('keyup', onKeyup)
  })

  return {
    initial,
    isNew,
    menuOpen,
    showRules,
    confirmNew,
    result,
    persist,
    countStart,
    finish,
    best,
    later,
    clearTimers,
    replace,
    startNew,
    requestNew,
    toMenu,
    toHome,
  }
}
