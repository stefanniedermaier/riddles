/**
 * State and actions of a running Sudoku game (used by SudokuPlay.vue).
 * Works for the classic 9×9 grid and the 6×6 mini grid (`mode`, from the route).
 *
 * Start, resume, saving, statistics and the win are the shared puzzle session
 * (`core/usePuzzleSession.ts`); each mode has its own save slot.
 */
import { computed, shallowRef, ref } from 'vue';
import { dropLastStep, pushStep } from '@/core/history';
import { randomSeed } from '@/core/rng';
import { usePuzzleSession } from '@/core/usePuzzleSession';
import { poolOf } from './generate';
import { descriptor, saveSlotOf } from './index';
import { geometryOfCells } from './logic/board';
import { findMistakes, getHint } from './logic/hints';
import { DIFFICULTIES, sizeOfMode, statVariant, } from './logic/types';
import { sudokuSettings } from './settings';
/** A fresh game of `difficulty` (that very puzzle with `seed`); may wait for a worker. */
async function createGame(mode, difficulty, seed) {
    let puzzle;
    try {
        puzzle = await (seed === undefined ? poolOf(mode).take(difficulty) : poolOf(mode).make(difficulty, seed));
    }
    catch {
        // Last resort: generate on the main thread.
        const { generatePuzzle } = await import('./logic/generator');
        puzzle = generatePuzzle(difficulty, seed ?? randomSeed(), { size: sizeOfMode(mode) });
    }
    return {
        puzzle,
        values: puzzle.givens.slice(),
        notes: new Array(puzzle.givens.length).fill(0),
        elapsedMs: 0,
        hintsUsed: 0,
        selected: null,
        history: [],
    };
}
/** Game state and actions of the Sudoku play view (see `SudokuGameOptions`). */
export function useSudokuGame(options) {
    const notesMode = ref(false);
    const hint = shallowRef(null);
    const session = usePuzzleSession({
        gameId: 'sudoku',
        slot: () => saveSlotOf(options.mode()),
        variants: DIFFICULTIES,
        newGame: options.newGame ?? (() => undefined),
        seed: options.seed,
        seedOf: (save) => save.puzzle.seed,
        version: descriptor.seeded?.version,
        variantOf: (save) => save.puzzle.difficulty,
        statsVariantOf: (save) => statVariant(options.mode(), save.puzzle.difficulty),
        playQuery: () => (options.mode() === 'mini' ? { mode: 'mini' } : {}),
        create: (difficulty, seed) => createGame(options.mode(), difficulty, seed),
        onShow: (save) => {
            save.history ??= [];
            hint.value = null;
            notesMode.value = false;
        },
    });
    const { game, status, stopwatch, saveProgress } = session;
    const mode = computed(() => options.mode());
    const geo = computed(() => geometryOfCells(game.value?.values.length ?? 81));
    /** The result of a win: time and record from the session, hints and mistakes of the game. */
    const result = computed(() => {
        const won = session.result.value;
        const g = game.value;
        if (!won || !g)
            return null;
        return { ...won, hintsUsed: g.hintsUsed, mistakes: g.mistakes ?? 0 };
    });
    function checkWin() {
        const g = game.value;
        if (!g || !g.values.every((digit, cell) => digit === g.puzzle.solution[cell]))
            return;
        hint.value = null;
        session.win();
    }
    // --- undo ----------------------------------------------------------------
    /**
     * Runs a board mutation and records it as one undo step (only the cells that changed).
     * Returns `true` if anything changed.
     */
    function mutate(action) {
        const g = game.value;
        if (!g)
            return false;
        const values = g.values.slice();
        const notes = g.notes.slice();
        const selected = g.selected;
        action(g);
        const changes = [];
        for (let cell = 0; cell < values.length; cell++) {
            if (g.values[cell] !== values[cell] || g.notes[cell] !== notes[cell]) {
                changes.push([cell, values[cell], notes[cell]]);
            }
        }
        if (changes.length === 0)
            return false;
        g.history = pushStep(g.history ?? [], { changes, selected });
        return true;
    }
    const canUndo = computed(() => status.value === 'playing' && (game.value?.history?.length ?? 0) > 0);
    /** Reverts the last board change (entries, notes, erasing, hints, clearing). */
    function undo() {
        const g = game.value;
        if (!g || status.value !== 'playing')
            return;
        const step = g.history?.at(-1);
        if (!step)
            return;
        g.history = dropLastStep(g.history);
        for (const [cell, value, notes] of step.changes) {
            g.values[cell] = value;
            g.notes[cell] = notes;
        }
        g.selected = step.selected;
        hint.value = null;
        saveProgress();
    }
    // --- input ---------------------------------------------------------------
    const isGiven = (cell) => (game.value?.puzzle.givens[cell] ?? 0) !== 0;
    function select(cell) {
        if (!game.value || status.value !== 'playing')
            return;
        game.value.selected = cell;
    }
    function writeDigit(g, cell, digit) {
        if (g.values[cell] === digit) {
            g.values[cell] = 0;
            return;
        }
        g.values[cell] = digit;
        g.notes[cell] = 0;
        if (sudokuSettings.value.autoCleanNotes) {
            for (const peer of geo.value.peers[cell])
                g.notes[peer] &= ~(1 << digit);
        }
    }
    function setDigit(cell, digit) {
        const g = game.value;
        if (!g || isGiven(cell))
            return;
        mutate((state) => writeDigit(state, cell, digit));
        // Instant mistakes: a wrong digit counts when it is written.
        if (sudokuSettings.value.instantMistakes && g.values[cell] !== 0 && g.values[cell] !== g.puzzle.solution[cell]) {
            g.mistakes = (g.mistakes ?? 0) + 1;
        }
        saveProgress();
        checkWin();
    }
    function toggleNote(cell, digit) {
        const g = game.value;
        if (!g || isGiven(cell) || g.values[cell] !== 0)
            return;
        mutate((state) => {
            state.notes[cell] ^= 1 << digit;
        });
        saveProgress();
    }
    /** Number pad / keyboard input for the selected cell. */
    function input(digit) {
        const g = game.value;
        if (!g || status.value !== 'playing' || g.selected === null)
            return;
        if (digit < 1 || digit > geo.value.size)
            return;
        hint.value = null;
        if (notesMode.value)
            toggleNote(g.selected, digit);
        else
            setDigit(g.selected, digit);
    }
    function erase() {
        const g = game.value;
        if (!g || status.value !== 'playing' || g.selected === null || isGiven(g.selected))
            return;
        hint.value = null;
        const cell = g.selected;
        mutate((state) => {
            state.values[cell] = 0;
            state.notes[cell] = 0;
        });
        saveProgress();
    }
    function moveSelection(dRow, dCol) {
        const g = game.value;
        if (!g)
            return;
        const n = geo.value.size;
        const current = g.selected ?? Math.floor(geo.value.cellCount / 2);
        const row = (Math.floor(current / n) + dRow + n) % n;
        const col = ((current % n) + dCol + n) % n;
        select(row * n + col);
    }
    /** Clears all entries and notes (one undoable step). */
    function restart() {
        const g = game.value;
        if (!g)
            return;
        mutate((state) => {
            state.values = state.puzzle.givens.slice();
            state.notes = new Array(state.puzzle.givens.length).fill(0);
        });
        hint.value = null;
        saveProgress();
    }
    // --- hints ---------------------------------------------------------------
    function requestHint() {
        const g = game.value;
        if (!g || status.value !== 'playing')
            return;
        const next = getHint(g.values, g.puzzle.solution);
        if (next.kind !== 'solved')
            g.hintsUsed++;
        hint.value = next;
        saveProgress();
    }
    /** Executes the hint's action: fill in the deduced digit or erase wrong entries. */
    function applyHint() {
        const g = game.value;
        const current = hint.value;
        if (!g || !current)
            return;
        hint.value = null;
        if (current.kind === 'mistake') {
            mutate((state) => {
                for (const cell of current.cells) {
                    state.values[cell] = 0;
                    state.notes[cell] = 0;
                }
            });
            g.selected = current.cells[0] ?? g.selected;
            saveProgress();
        }
        else if (current.kind === 'step' || current.kind === 'reveal') {
            const { cell, digit } = current.placement;
            g.selected = cell;
            if (g.values[cell] !== digit)
                setDigit(cell, digit);
        }
    }
    function closeHint() {
        hint.value = null;
    }
    // --- check ---------------------------------------------------------------
    /**
     * Wrong cells shown in red: every wrong digit with instant mistakes, otherwise the cells
     * found by the last "Check" that are still wrong.
     */
    const checkedWrong = computed(() => {
        const g = game.value;
        if (g && sudokuSettings.value.instantMistakes)
            return findMistakes(g.values, g.puzzle.solution);
        if (!g?.checked?.length)
            return [];
        return g.checked.filter((cell) => g.values[cell] !== 0 && g.values[cell] !== g.puzzle.solution[cell]);
    });
    /**
     * Highlights wrong entries and counts the ones an earlier check has not counted yet.
     * Returns the number of wrong entries on the board.
     */
    function check() {
        const g = game.value;
        if (!g || status.value !== 'playing')
            return 0;
        hint.value = null;
        const found = findMistakes(g.values, g.puzzle.solution);
        const counted = new Set(checkedWrong.value);
        g.mistakes = (g.mistakes ?? 0) + found.filter((cell) => !counted.has(cell)).length;
        g.checked = found;
        saveProgress();
        return found.length;
    }
    // --- derived ------------------------------------------------------------
    /** How often every digit (index 1–size) is on the board. */
    const digitCounts = computed(() => {
        const counts = new Array(10).fill(0);
        for (const digit of game.value?.values ?? [])
            counts[digit]++;
        return counts;
    });
    return {
        game,
        status,
        mode,
        geo,
        notesMode,
        hint,
        result,
        /** Open the result dialog (shortly after the win, see `usePuzzleSession`). */
        showResult: session.showResult,
        stopwatch,
        digitCounts,
        canUndo,
        checkedWrong,
        check,
        /** A new game of the view's grid; with `seed`, that very puzzle. */
        startNew: (difficulty, seed) => session.startNew(difficulty, seed),
        /** Resumes the stored game of the view's grid; `false` if there is none. */
        resume: session.resume,
        /** Starts or resumes as the route says (call once from the view's setup). */
        init: session.init,
        goToMenu: session.goToMenu,
        goHome: session.goHome,
        select,
        input,
        erase,
        undo,
        moveSelection,
        restart,
        requestHint,
        applyHint,
        closeHint,
    };
}
