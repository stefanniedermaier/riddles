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
import { onBeforeUnmount, onMounted, ref, toRaw, watch } from 'vue';
import { useRouter } from 'vue-router';
import { recordDaily } from './daily';
import { returnTo } from './navigation';
import { decodeSeed, originOf } from './seeded';
import { recordFinish, recordStart } from './stats';
import { motionEnabled } from './theme';
import { useStopwatch } from './timer';
const AUTOSAVE_MS = 5000;
export function usePuzzleSession(options) {
    const { gameId, variants, newGame, variantOf, create, onShow, onUndo } = options;
    const slotOption = options.slot;
    const slot = () => (typeof slotOption === 'function' ? slotOption() : slotOption);
    const statsVariantOf = options.statsVariantOf ?? variantOf;
    const savedWhile = options.savedWhile ?? ['playing'];
    const router = useRouter();
    const playRoute = () => ({ name: `${gameId}-play`, query: options.playQuery?.() ?? {} });
    const lobbyRoute = { name: gameId };
    const status = ref('loading');
    const game = ref(null);
    const stopwatch = useStopwatch(0);
    const result = ref(null);
    const showResult = ref(false);
    const showRules = ref(false);
    // --- Timers that belong to this view ---------------------------------------------------
    const timers = new Set();
    /** Runs `fn` after `ms` unless the view is gone by then. */
    function later(fn, ms) {
        const id = setTimeout(() => {
            timers.delete(id);
            fn();
        }, ms);
        timers.add(id);
    }
    // --- Started & saving -----------------------------------------------------------------
    let started = false;
    /** Play time of the last save (-1: none since the game came on screen). */
    let savedElapsedMs = -1;
    /** The first action of a game: it now counts as started and gets saved. */
    function markStarted() {
        if (started || !game.value)
            return;
        started = true;
        recordStart(gameId, statsVariantOf(game.value));
    }
    function persist() {
        const g = game.value;
        if (!g || !started || !savedWhile.includes(status.value))
            return;
        const elapsedMs = Math.round(stopwatch.elapsedMs.value);
        slot().save({ ...toRaw(g), elapsedMs });
        savedElapsedMs = elapsedMs;
    }
    /**
     * The 5 s autosave keeps the play time up to date. Moves are saved as they happen
     * (`saveProgress`), so a game whose time stood still (paused, a dialog open, the app in
     * the background) is not written again.
     */
    function autosave() {
        if (Math.round(stopwatch.elapsedMs.value) !== savedElapsedMs)
            persist();
    }
    /** After a player action: count the game as started and save it. */
    function saveProgress() {
        markStarted();
        persist();
    }
    // --- Showing a game ---------------------------------------------------------------------
    /** Bumped by every start and on leaving: a late generation result is dropped. */
    let startToken = 0;
    function show(save, reason) {
        game.value = save;
        started = reason === 'resume';
        savedElapsedMs = -1;
        result.value = null;
        showResult.value = false;
        status.value = 'playing';
        stopwatch.reset(reason === 'resume' ? save.elapsedMs : 0);
        stopwatch.start();
        onShow?.(save, reason);
    }
    async function startNew(variant, seed) {
        const token = ++startToken;
        status.value = 'loading';
        result.value = null;
        showResult.value = false;
        stopwatch.reset(0);
        // The player chose a new game: the old save is gone. Drop ?new= before any await, so
        // the view never navigates after one (that could cancel a "back" tapped meanwhile).
        slot().clear();
        void router.replace(playRoute());
        const next = await create(variant, seed);
        if (token !== startToken)
            return;
        show(next, 'new');
    }
    /** Starts `fresh` (e.g. the same puzzle again) in place of the current game. */
    function restart(fresh) {
        startToken++;
        slot().clear();
        show(fresh, 'restart');
    }
    /** Shows the saved game; `false` if there is none. */
    function resume() {
        const saved = slot().load();
        if (!saved)
            return false;
        startToken++;
        show(saved, 'resume');
        return true;
    }
    // --- The end ------------------------------------------------------------------------------
    /** Solved: records the time, clears the save and opens the result dialog shortly after. */
    function win() {
        const g = game.value;
        if (!g)
            return null;
        stopwatch.pause();
        status.value = 'won';
        markStarted();
        const timeMs = Math.round(stopwatch.elapsedMs.value);
        const { newBestTime } = recordFinish(gameId, statsVariantOf(g), { timeMs });
        const seed = options.seedOf?.(g);
        const origin = originOf(gameId, seed);
        if (origin?.daily) {
            recordDaily(gameId, origin.daily, { value: timeMs, kind: 'time', version: options.version ?? 1, seed, variant: origin.variant });
        }
        slot().clear();
        result.value = { timeMs, newBest: newBestTime };
        openResultSoon();
        return result.value;
    }
    /** Opens the result dialog after the end animation (right away without motion). */
    function openResultSoon() {
        later(() => (showResult.value = true), motionEnabled.value ? (options.resultDelayMs ?? 900) : 0);
    }
    function playAgain() {
        showResult.value = false;
        const g = game.value;
        void startNew(g ? variantOf(g) : variants[0]);
    }
    function goToMenu() {
        showResult.value = false;
        void returnTo(router, lobbyRoute);
    }
    function goHome() {
        showResult.value = false;
        void returnTo(router, { name: 'home' });
    }
    // --- Life cycle ---------------------------------------------------------------------------
    function onVisibilityChange() {
        if (document.hidden)
            persist();
    }
    function onKeydown(event) {
        if (!onUndo)
            return;
        if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 'z') {
            event.preventDefault();
            onUndo();
        }
    }
    let autosaveTimer;
    onMounted(() => {
        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('pagehide', persist);
        window.addEventListener('keydown', onKeydown);
        autosaveTimer = setInterval(autosave, AUTOSAVE_MS);
    });
    onBeforeUnmount(() => {
        startToken++;
        persist();
        clearInterval(autosaveTimer);
        for (const id of timers)
            clearTimeout(id);
        timers.clear();
        document.removeEventListener('visibilitychange', onVisibilityChange);
        window.removeEventListener('pagehide', persist);
        window.removeEventListener('keydown', onKeydown);
    });
    /** Reads `newGame` (also when it changes while the view is open) or resumes. */
    function init() {
        watch(newGame, (value) => {
            if (value !== undefined && variants.includes(value)) {
                void startNew(value, decodeSeed(options.seed?.()));
            }
        }, { immediate: true });
        if (newGame() === undefined && !resume())
            void router.replace(lobbyRoute);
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
    };
}
