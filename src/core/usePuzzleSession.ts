/**
 * The life cycle of a puzzle game's play view, shared by the puzzle games:
 *
 * - start a new game (`?new=<variant>` in the route, given to the view as the `newGame` prop),
 *   resume the saved one, or go back to
 *   the lobby when there is neither;
 * - generation may be asynchronous (worker pools): a start that finishes after the player
 *   left or started something else is dropped;
 * - a game counts as started (statistics) and is saved only after the first action
 *   (`markStarted` / `saveProgress`); saved again on leaving, when hidden and every 5 s
 *   while its time runs on (the autosave skips a game whose time stood still);
 * - the stopwatch (pauses while the app is hidden);
 * - win → statistics, save cleared, result dialog after a short delay;
 * - Ctrl/⌘+Z → `onUndo`; timers started with `later` are cleared when leaving;
 * - shared puzzles and the daily (plan 19): `?new=<variant>&seed=<base 36>` starts that very
 *   puzzle; a win of the daily puzzle is recorded for its day (`core/daily.ts`).
 */
import { onBeforeUnmount, onMounted, ref, toRaw, watch, type Ref } from 'vue'
import { useRouter } from 'vue-router'

import type { GameId } from '@/games/types'
import { recordDaily } from './daily'
import { returnTo } from './navigation'
import type { SaveSlot } from './saveSlot'
import { decodeSeed, originOf } from './seeded'
import { recordFinish, recordStart } from './stats'
import { motionEnabled } from './theme'
import { useStopwatch } from './timer'

export type SessionStatus = 'loading' | 'playing' | 'won' | 'lost'

/** How a game came on screen. */
export type ShowReason = 'new' | 'restart' | 'resume'

export interface SessionResult {
  timeMs: number
  newBest: boolean
}

export interface PuzzleSessionOptions<S extends { elapsedMs: number }, V extends string> {
  gameId: GameId
  /**
   * Where the running game is stored. A function for games with several slots (Sudoku's
   * classic and mini grids): read at every load, save and clear.
   */
  slot: SaveSlot<S> | (() => SaveSlot<S>)
  variants: readonly V[]
  /** The view's `newGame` prop (`?new=<variant>`), read reactively. */
  newGame: () => string | undefined
  /** Variant of a game (its difficulty): `?new=` value and "play again". */
  variantOf: (save: S) => V
  /** Statistics variant of a game, if it differs from `variantOf` (e.g. `mini-easy`). */
  statsVariantOf?: (save: S) => string
  /** Extra query of the play route (e.g. Sudoku's `?mode=mini`), kept when `?new=` is dropped. */
  playQuery?: () => Record<string, string>
  /** A fresh game for a variant – of the given seed if there is one; may wait for a worker. */
  create: (variant: V, seed?: number) => S | Promise<S>
  /** The view's `seed` prop (`?seed=`, with `?new=`): that very puzzle (plan 19). */
  seed?: () => string | undefined
  /** The seed of a game's puzzle (to recognise a shared or daily puzzle). */
  seedOf?: (save: S) => number
  /** Generator version of the game (stored with a daily result). */
  version?: number
  /** Called whenever a game comes on screen – reset view state here. May change `status`. */
  onShow?: (save: S, reason: ShowReason) => void
  /** Ctrl/⌘+Z. */
  onUndo?: () => void
  /** Statuses in which the game is saved (default: only while playing). */
  savedWhile?: readonly SessionStatus[]
  /** Delay before the result dialog opens (with motion). */
  resultDelayMs?: number
}

const AUTOSAVE_MS = 5000

export function usePuzzleSession<S extends { elapsedMs: number }, V extends string>(
  options: PuzzleSessionOptions<S, V>,
) {
  const { gameId, variants, newGame, variantOf, create, onShow, onUndo } = options
  const slotOption = options.slot
  const slot = (): SaveSlot<S> => (typeof slotOption === 'function' ? slotOption() : slotOption)
  const statsVariantOf = options.statsVariantOf ?? variantOf
  const savedWhile = options.savedWhile ?? ['playing']
  const router = useRouter()
  const playRoute = () => ({ name: `${gameId}-play`, query: options.playQuery?.() ?? {} })
  const lobbyRoute = { name: gameId }

  const status = ref<SessionStatus>('loading')
  const game = ref(null) as Ref<S | null>
  const stopwatch = useStopwatch(0)
  const result = ref<SessionResult | null>(null)
  const showResult = ref(false)
  const showRules = ref(false)

  // --- Timers that belong to this view ---------------------------------------------------

  const timers = new Set<ReturnType<typeof setTimeout>>()

  /** Runs `fn` after `ms` unless the view is gone by then. */
  function later(fn: () => void, ms: number): void {
    const id = setTimeout(() => {
      timers.delete(id)
      fn()
    }, ms)
    timers.add(id)
  }

  // --- Started & saving -----------------------------------------------------------------

  let started = false
  /** Play time of the last save (-1: none since the game came on screen). */
  let savedElapsedMs = -1

  /** The first action of a game: it now counts as started and gets saved. */
  function markStarted(): void {
    if (started || !game.value) return
    started = true
    recordStart(gameId, statsVariantOf(game.value))
  }

  function persist(): void {
    const g = game.value
    if (!g || !started || !savedWhile.includes(status.value)) return
    const elapsedMs = Math.round(stopwatch.elapsedMs.value)
    slot().save({ ...toRaw(g), elapsedMs })
    savedElapsedMs = elapsedMs
  }

  /**
   * The 5 s autosave keeps the play time up to date. Moves are saved as they happen
   * (`saveProgress`), so a game whose time stood still (paused, a dialog open, the app in
   * the background) is not written again.
   */
  function autosave(): void {
    if (Math.round(stopwatch.elapsedMs.value) !== savedElapsedMs) persist()
  }

  /** After a player action: count the game as started and save it. */
  function saveProgress(): void {
    markStarted()
    persist()
  }

  // --- Showing a game ---------------------------------------------------------------------

  /** Bumped by every start and on leaving: a late generation result is dropped. */
  let startToken = 0

  function show(save: S, reason: ShowReason): void {
    game.value = save
    started = reason === 'resume'
    savedElapsedMs = -1
    result.value = null
    showResult.value = false
    status.value = 'playing'
    stopwatch.reset(reason === 'resume' ? save.elapsedMs : 0)
    stopwatch.start()
    onShow?.(save, reason)
  }

  async function startNew(variant: V, seed?: number): Promise<void> {
    const token = ++startToken
    status.value = 'loading'
    result.value = null
    showResult.value = false
    stopwatch.reset(0)
    // The player chose a new game: the old save is gone. Drop ?new= before any await, so
    // the view never navigates after one (that could cancel a "back" tapped meanwhile).
    slot().clear()
    void router.replace(playRoute())
    const next = await create(variant, seed)
    if (token !== startToken) return
    show(next, 'new')
  }

  /** Starts `fresh` (e.g. the same puzzle again) in place of the current game. */
  function restart(fresh: S): void {
    startToken++
    slot().clear()
    show(fresh, 'restart')
  }

  /** Shows the saved game; `false` if there is none. */
  function resume(): boolean {
    const saved = slot().load()
    if (!saved) return false
    startToken++
    show(saved, 'resume')
    return true
  }

  // --- The end ------------------------------------------------------------------------------

  /** Solved: records the time, clears the save and opens the result dialog shortly after. */
  function win(): SessionResult | null {
    const g = game.value
    if (!g) return null
    stopwatch.pause()
    status.value = 'won'
    markStarted()
    const timeMs = Math.round(stopwatch.elapsedMs.value)
    const { newBestTime } = recordFinish(gameId, statsVariantOf(g), { timeMs })
    const seed = options.seedOf?.(g)
    const origin = originOf(gameId, seed)
    if (origin?.daily) {
      recordDaily(gameId, origin.daily, { value: timeMs, kind: 'time', version: options.version ?? 1, seed, variant: origin.variant })
    }
    slot().clear()
    result.value = { timeMs, newBest: newBestTime }
    openResultSoon()
    return result.value
  }

  /** Opens the result dialog after the end animation (right away without motion). */
  function openResultSoon(): void {
    later(() => (showResult.value = true), motionEnabled.value ? (options.resultDelayMs ?? 900) : 0)
  }

  function playAgain(): void {
    showResult.value = false
    const g = game.value
    void startNew(g ? variantOf(g) : variants[0]!)
  }

  function goToMenu(): void {
    showResult.value = false
    void returnTo(router, lobbyRoute)
  }

  function goHome(): void {
    showResult.value = false
    void returnTo(router, { name: 'home' })
  }

  // --- Life cycle ---------------------------------------------------------------------------

  function onVisibilityChange(): void {
    if (document.hidden) persist()
  }

  function onKeydown(event: KeyboardEvent): void {
    if (!onUndo) return
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'z') {
      event.preventDefault()
      onUndo()
    }
  }

  let autosaveTimer: ReturnType<typeof setInterval> | undefined

  onMounted(() => {
    document.addEventListener('visibilitychange', onVisibilityChange)
    window.addEventListener('pagehide', persist)
    window.addEventListener('keydown', onKeydown)
    autosaveTimer = setInterval(autosave, AUTOSAVE_MS)
  })

  onBeforeUnmount(() => {
    startToken++
    persist()
    clearInterval(autosaveTimer)
    for (const id of timers) clearTimeout(id)
    timers.clear()
    document.removeEventListener('visibilitychange', onVisibilityChange)
    window.removeEventListener('pagehide', persist)
    window.removeEventListener('keydown', onKeydown)
  })

  /** Reads `newGame` (also when it changes while the view is open) or resumes. */
  function init(): void {
    watch(
      newGame,
      (value) => {
        if (value !== undefined && (variants as readonly string[]).includes(value)) {
          void startNew(value as V, decodeSeed(options.seed?.()))
        }
      },
      { immediate: true },
    )
    if (newGame() === undefined && !resume()) void router.replace(lobbyRoute)
  }

  return {
    status,
    game,
    stopwatch,
    result,
    showResult,
    showRules,
    later,
    markStarted,
    saveProgress,
    persist,
    startNew,
    restart,
    resume,
    win,
    openResultSoon,
    playAgain,
    goToMenu,
    goHome,
    init,
  }
}
