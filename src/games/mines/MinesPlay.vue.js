/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref, shallowRef } from 'vue';
import AppButton from '@/components/AppButton.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import LoadingOverlay from '@/components/LoadingOverlay.vue';
import PlayBar from '@/components/PlayBar.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import SegmentedControl from '@/components/SegmentedControl.vue';
import { checkMessage } from '@/core/check';
import { formatDuration } from '@/core/format';
import { t } from '@/core/i18n';
import { motionEnabled } from '@/core/theme';
import { showToast } from '@/core/toast';
import { usePuzzleSession } from '@/core/usePuzzleSession';
import { descriptor, DIFFICULTIES, saveSlot } from './index';
import { puzzleInfo } from './logic/board';
import { applyHint, getHint } from './logic/hints';
import { chord, flagAllMines, initialCells, isMineCell, isSolved, minesLeft, reveal, toggleFlag, wrongFlags, } from './logic/rules';
import { FLAGGED, REVEALED } from './logic/types';
import MinesBoard from './MinesBoard.vue';
import MinesRules from './MinesRules.vue';
import { minesPool } from './pool';
import { minesSettings } from './settings';
const { defineProps, } = {};
const tool = ref('reveal');
const toolOptions = computed(() => [
    { value: 'reveal', label: t('mines.play.reveal') },
    { value: 'flag', label: t('mines.play.flag') },
]);
const hint = shallowRef(null);
const showHit = ref(false);
function freshAttempt(next) {
    return { puzzle: next, cells: initialCells(next), actions: 0, elapsedMs: 0, hintsUsed: 0, mistakes: 0 };
}
const props = defineProps();
const session = usePuzzleSession({
    gameId: 'mines',
    slot: saveSlot,
    variants: DIFFICULTIES,
    newGame: () => props.newGame,
    seed: () => props.seed,
    seedOf: (save) => save.puzzle.seed,
    version: descriptor.seeded?.version,
    variantOf: (save) => save.puzzle.difficulty,
    create: async (difficulty, seed) => freshAttempt(await (seed === undefined ? minesPool.take(difficulty) : minesPool.make(difficulty, seed))),
    onShow: (save, reason) => {
        hint.value = null;
        showHit.value = false;
        tool.value = 'reveal';
        // A saved attempt that ended on a mine comes back with the "mine hit" dialog.
        if (reason === 'resume' && save.hit !== undefined) {
            status.value = 'lost';
            stopwatch.pause();
            showHit.value = true;
        }
    },
    // The attempt stays saved after a hit (it can still be undone).
    savedWhile: ['playing', 'lost'],
});
const { status, game, stopwatch, result, showResult, showRules, later, markStarted, persist } = session;
const puzzle = computed(() => game.value?.puzzle ?? null);
const counts = computed(() => (puzzle.value ? puzzleInfo(puzzle.value).counts : new Int8Array()));
const left = computed(() => (game.value ? minesLeft(game.value.puzzle, game.value.cells) : 0));
/** "Easy · 8×10" – shown in the HUD (the app bar is too narrow for it on phones). */
const levelLabel = computed(() => puzzle.value
    ? t('common.variantLabel', {
        difficulty: t(`difficulty.${puzzle.value.difficulty}`),
        size: t('mines.boardLabel', { width: puzzle.value.width, height: puzzle.value.height }),
    })
    : '');
/** All mines after a hit. */
const shownMines = computed(() => status.value === 'lost' && puzzle.value ? new Set(puzzle.value.mines) : null);
/** Wrong flags shown: all of them in instant mode or after a hit, else those found by "Check". */
const wrong = computed(() => {
    const g = game.value;
    if (!g)
        return null;
    if (minesSettings.value.instantMistakes || status.value === 'lost')
        return new Set(wrongFlags(g.puzzle, g.cells));
    const checked = (g.checked ?? []).filter((cell) => g.cells[cell] === FLAGGED && !isMineCell(g.puzzle, cell));
    return checked.length ? new Set(checked) : null;
});
// --- Playing -----------------------------------------------------------------------
/** Counts the move; the first move of an attempt starts the statistics entry. */
function countAction(g) {
    markStarted();
    g.actions += 1;
}
function applyResult(g, outcome) {
    if (outcome.kind === 'none')
        return;
    countAction(g);
    hint.value = null;
    if (outcome.kind === 'hit') {
        g.before = g.cells;
        g.cells = outcome.cells;
        g.hit = outcome.mine;
        stopwatch.pause();
        status.value = 'lost';
        persist();
        later(() => (showHit.value = true), motionEnabled.value ? 700 : 0);
        return;
    }
    g.cells = outcome.cells;
    if (isSolved(g.puzzle, g.cells))
        win();
    else
        persist();
}
function act(cell, action) {
    const g = game.value;
    if (!g || status.value !== 'playing')
        return;
    const state = g.cells[cell];
    if (state === REVEALED) {
        if (minesSettings.value.chord)
            applyResult(g, chord(g.puzzle, g.cells, cell));
        return;
    }
    if (action === 'reveal') {
        applyResult(g, reveal(g.puzzle, g.cells, cell));
        return;
    }
    const next = toggleFlag(g.cells, cell);
    if (!next)
        return;
    countAction(g);
    hint.value = null;
    if (next[cell] === FLAGGED && minesSettings.value.instantMistakes && !isMineCell(g.puzzle, cell)) {
        g.mistakes += 1;
    }
    g.cells = next;
    persist();
}
const other = (action) => (action === 'reveal' ? 'flag' : 'reveal');
function onTap(cell) {
    act(cell, tool.value);
}
function onAlt(cell) {
    act(cell, other(tool.value));
}
function onFlag(cell) {
    act(cell, 'flag');
}
// --- Mine hit ----------------------------------------------------------------------
/** Back to the board before the fatal move – counts as a mistake. */
function undoHit() {
    const g = game.value;
    if (!g || g.hit === undefined || !g.before)
        return;
    showHit.value = false;
    g.cells = g.before;
    delete g.hit;
    delete g.before;
    g.mistakes += 1;
    status.value = 'playing';
    stopwatch.start();
    persist();
}
function tryAgain() {
    showHit.value = false;
    restartAttempt();
}
// --- Check -----------------------------------------------------------------------------
/**
 * Highlights the wrong flags and counts the ones an earlier check has not counted yet
 * (checking twice without changes does not count a mistake twice).
 */
function check() {
    const g = game.value;
    if (!g || status.value !== 'playing')
        return;
    hint.value = null;
    const found = wrongFlags(g.puzzle, g.cells);
    const counted = new Set(g.checked ?? []);
    g.mistakes += found.filter((cell) => !counted.has(cell)).length;
    g.checked = found;
    persist();
    showToast(checkMessage(found.length));
}
// --- Hints -----------------------------------------------------------------------------
function position(cell) {
    const width = puzzle.value?.width ?? 1;
    return { row: Math.floor(cell / width) + 1, col: (cell % width) + 1 };
}
const hintTitle = computed(() => hint.value?.kind === 'wrong' ? t('mines.hint.wrongTitle') : t('mines.hint.title'));
const hintText = computed(() => {
    const h = hint.value;
    const g = game.value;
    if (!h || !g)
        return '';
    if (h.kind === 'wrong')
        return t('mines.hint.wrong');
    if (h.kind !== 'step')
        return '';
    const { step } = h;
    const what = step.safe.length && step.mines.length
        ? t('mines.hint.both')
        : step.safe.length
            ? t('mines.hint.safe')
            : t('mines.hint.mines');
    const number = (cell) => counts.value[cell];
    switch (step.technique) {
        case 1: {
            const source = step.sources[0];
            const params = { number: number(source), ...position(source), count: step.mines.length };
            return step.safe.length ? t('mines.hint.singleSafe', params) : t('mines.hint.singleMines', params);
        }
        case 2: {
            const [a, b] = step.sources;
            const pa = position(a);
            const pb = position(b);
            return t('mines.hint.pair', { a: number(a), r1: pa.row, c1: pa.col, b: number(b), r2: pb.row, c2: pb.col, what });
        }
        case 3:
            return t('mines.hint.group', { what });
        default:
            return t('mines.hint.count', { left: left.value, what });
    }
});
const hintSources = computed(() => (hint.value?.kind === 'step' ? new Set(hint.value.step.sources) : null));
const hintSafe = computed(() => (hint.value?.kind === 'step' ? new Set(hint.value.step.safe) : null));
const hintMines = computed(() => {
    const h = hint.value;
    if (h?.kind === 'step')
        return new Set(h.step.mines);
    if (h?.kind === 'wrong')
        return new Set(h.cells);
    return null;
});
function requestHint() {
    const g = game.value;
    if (!g || status.value !== 'playing')
        return;
    const next = getHint(g.puzzle, g.cells);
    if (next.kind === 'none') {
        showToast(t('mines.play.noHint'));
        return;
    }
    hint.value = next;
    g.hintsUsed += 1;
    persist();
}
function applyCurrentHint() {
    const g = game.value;
    const h = hint.value;
    if (!g || !h)
        return;
    hint.value = null;
    const next = applyHint(g.puzzle, g.cells, h);
    countAction(g);
    g.cells = next;
    if (isSolved(g.puzzle, g.cells))
        win();
    else
        persist();
}
// --- Restart -------------------------------------------------------------------------
const confirmRestart = ref(false);
/** Starts the same board again (after a mine hit or via Restart). */
function restartAttempt() {
    if (game.value)
        session.restart(freshAttempt(game.value.puzzle));
}
function confirmedRestart() {
    confirmRestart.value = false;
    restartAttempt();
}
// --- Win -------------------------------------------------------------------------------
function win() {
    const g = game.value;
    if (!g)
        return;
    hint.value = null;
    g.cells = flagAllMines(g.puzzle, g.cells);
    // Shows the finished board before the dialog covers it.
    session.win();
}
const resultRows = computed(() => {
    const g = game.value;
    if (!g || !result.value)
        return [];
    const p = g.puzzle;
    return [
        { label: t('common.difficulty'), value: t(`difficulty.${p.difficulty}`) },
        { label: t('common.size'), value: t('mines.sizeLabel', { width: p.width, height: p.height, mines: p.mines.length }) },
        { label: t('common.time'), value: formatDuration(result.value.timeMs), highlight: result.value.newBest },
        { label: t('mines.result.mistakes'), value: String(g.mistakes) },
        { label: t('common.hints'), value: String(g.hintsUsed) },
    ];
});
const hitRows = computed(() => {
    const g = game.value;
    if (!g)
        return [];
    return [
        { label: t('common.time'), value: formatDuration(stopwatch.elapsedMs.value) },
        { label: t('mines.result.mistakes'), value: String(g.mistakes) },
    ];
});
function newPuzzle() {
    showHit.value = false;
    session.playAgain();
}
function goHome() {
    showHit.value = false;
    session.goHome();
}
function goToMenu() {
    showHit.value = false;
    session.goToMenu();
}
session.init();
const __VLS_ctx = {
    ...{},
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
const __VLS_dotValueBindings = () => ({
    status: {},
    stopwatch: {},
    game: {},
    hint: {},
    minesSettings: {},
    confirmRestart: {},
    session: {},
    result: {},
});
const __VLS_template = () => {
    const { status, stopwatch, game, hint, minesSettings, confirmRestart, session, result } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
    const __VLS_0 = PlayBar || PlayBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('mines.name')),
        // @ts-ignore
        backTo: "/mines",
        // @ts-ignore
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        // @ts-ignore
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        // @ts-ignore
        rulesTitle: (__VLS_unwrap(t, {})[0]('mines.rules.title')),
        // @ts-ignore
        tutorial: ({ name: 'mines-tutorial' }),
    }));
    const __VLS_2 = __VLS_1({
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        title: (__VLS_unwrap(t, {})[0]('mines.name')),
        backTo: "/mines",
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        rulesTitle: (__VLS_unwrap(t, {})[0]('mines.rules.title')),
        tutorial: ({ name: 'mines-tutorial' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    const __VLS_6 = MinesRules;
    // @ts-ignore
    const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new {}({}));
    const __VLS_8 = __VLS_7({}, ...__VLS_functionalComponentArgsRest(__VLS_7));
    // @ts-ignore
    [showRules, t, t, t, status, stopwatch,];
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "puzzle-play" },
    });
    /** @type {__VLS_StyleScopedClasses['puzzle-play']} */ ;
    const __VLS_11 = GameBackdrop;
    // @ts-ignore
    const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new {}({
        // @ts-ignore
        game: "mines",
    }));
    const __VLS_13 = __VLS_12({
        game: "mines",
    }, ...__VLS_functionalComponentArgsRest(__VLS_12));
    if (status.value === 'loading' || !game.value) {
        const __VLS_16 = LoadingOverlay;
        // @ts-ignore
        const __VLS_17 = __VLS_asFunctionalComponent1(__VLS_16, new {}({
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0]('common.generating')),
        }));
        const __VLS_18 = __VLS_17({
            label: (__VLS_unwrap(t, {})[0]('common.generating')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_17));
    }
    else {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "info" },
            'aria-live': "polite",
        });
        /** @type {__VLS_StyleScopedClasses['info']} */ ;
        if (hint.value && hint.value.kind !== 'none') {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "info__hint" },
            });
            /** @type {__VLS_StyleScopedClasses['info__hint']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
            (__VLS_unwrap(hintTitle, {})[0]);
            (__VLS_unwrap(hintText, {})[0]);
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "hud tabular" },
            });
            /** @type {__VLS_StyleScopedClasses['hud']} */ ;
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "hud__item" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "hud__label" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
            (__VLS_unwrap(t, {})[0]('common.difficulty'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "hud__value hud__value--level" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
            /** @type {__VLS_StyleScopedClasses['hud__value--level']} */ ;
            (__VLS_unwrap(levelLabel, {})[0]);
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "hud__item" },
                'aria-label': (__VLS_unwrap(t, {})[0]('mines.play.minesLeftValue', { count: __VLS_unwrap(left, {})[0] })),
            });
            /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "hud__label" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
            (__VLS_unwrap(t, {})[0]('mines.play.minesLeft'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "hud__value" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
            (__VLS_unwrap(left, {})[0]);
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "hud__item" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "hud__label" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
            (__VLS_unwrap(t, {})[0]('mines.play.mistakes'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "hud__value" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
            (game.value.mistakes);
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "board-wrap" },
            ...{ style: ({ '--ratio': game.value.puzzle.width / game.value.puzzle.height, '--cols': game.value.puzzle.width }) },
        });
        /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
        const __VLS_21 = MinesBoard;
        // @ts-ignore
        const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new {}({
            // @ts-ignore
            ...{ 'onTap': {} },
            // @ts-ignore
            ...{ 'onAlt': {} },
            // @ts-ignore
            ...{ 'onFlag': {} },
            // @ts-ignore
            width: (game.value.puzzle.width),
            // @ts-ignore
            height: (game.value.puzzle.height),
            // @ts-ignore
            cells: (game.value.cells),
            // @ts-ignore
            counts: (__VLS_unwrap(counts, {})[0]),
            // @ts-ignore
            mines: (__VLS_unwrap(shownMines, {})[0]),
            // @ts-ignore
            hit: (game.value.hit ?? null),
            // @ts-ignore
            wrong: (__VLS_unwrap(wrong, {})[0]),
            // @ts-ignore
            hintSources: (__VLS_unwrap(hintSources, {})[0]),
            // @ts-ignore
            hintSafe: (__VLS_unwrap(hintSafe, {})[0]),
            // @ts-ignore
            hintMines: (__VLS_unwrap(hintMines, {})[0]),
            // @ts-ignore
            longPress: (minesSettings.value.longPress),
            // @ts-ignore
            disabled: (status.value !== 'playing'),
            // @ts-ignore
            solved: (status.value === 'won'),
        }));
        const __VLS_23 = __VLS_22({
            ...{ 'onTap': {} },
            ...{ 'onAlt': {} },
            ...{ 'onFlag': {} },
            width: (game.value.puzzle.width),
            height: (game.value.puzzle.height),
            cells: (game.value.cells),
            counts: (__VLS_unwrap(counts, {})[0]),
            mines: (__VLS_unwrap(shownMines, {})[0]),
            hit: (game.value.hit ?? null),
            wrong: (__VLS_unwrap(wrong, {})[0]),
            hintSources: (__VLS_unwrap(hintSources, {})[0]),
            hintSafe: (__VLS_unwrap(hintSafe, {})[0]),
            hintMines: (__VLS_unwrap(hintMines, {})[0]),
            longPress: (minesSettings.value.longPress),
            disabled: (status.value !== 'playing'),
            solved: (status.value === 'won'),
        }, ...__VLS_functionalComponentArgsRest(__VLS_22));
        let __VLS_26;
        const __VLS_27 = {
            /** @type {typeof __VLS_26.tap} */
            onTap: (onTap),
        };
        void __VLS_27;
        const __VLS_28 = {
            /** @type {typeof __VLS_26.alt} */
            onAlt: (onAlt),
        };
        void __VLS_28;
        const __VLS_29 = {
            /** @type {typeof __VLS_26.flag} */
            onFlag: (onFlag),
        };
        void __VLS_29;
        var __VLS_24;
        var __VLS_25;
        if (hint.value && hint.value.kind !== 'none') {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "toolbar" },
            });
            /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
            const __VLS_30 = AppButton;
            // @ts-ignore
            const __VLS_31 = __VLS_asFunctionalComponent1(__VLS_30, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                ...{ class: "toolbar__icon" },
                // @ts-ignore
                icon: "close",
                // @ts-ignore
                label: (__VLS_unwrap(t, {})[0]('common.close')),
            }));
            const __VLS_32 = __VLS_31({
                ...{ 'onClick': {} },
                ...{ class: "toolbar__icon" },
                icon: "close",
                label: (__VLS_unwrap(t, {})[0]('common.close')),
            }, ...__VLS_functionalComponentArgsRest(__VLS_31));
            let __VLS_35;
            const __VLS_36 = {
                /** @type {typeof __VLS_35.click} */
                onClick: (...[$event]) => {
                    void $event;
                    if (!!(status.value === 'loading' || !game.value))
                        throw 0;
                    if (!(hint.value && hint.value.kind !== 'none'))
                        throw 0;
                    return (hint.value = null);
                    // @ts-ignore
                    [t, t, t, t, t, t, status, status, status, game, game, game, game, game, game, game, game, game, hint, hint, hint, hint, hint, hintTitle, hintText, levelLabel, left, left, counts, shownMines, wrong, hintSources, hintSafe, hintMines, minesSettings,];
                },
            };
            void __VLS_36;
            /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
            var __VLS_33;
            var __VLS_34;
            const __VLS_37 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_38 = __VLS_asFunctionalComponent1(__VLS_37, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                variant: "primary",
            }));
            const __VLS_39 = __VLS_38({
                ...{ 'onClick': {} },
                variant: "primary",
            }, ...__VLS_functionalComponentArgsRest(__VLS_38));
            let __VLS_42;
            const __VLS_43 = {
                /** @type {typeof __VLS_42.click} */
                onClick: (applyCurrentHint),
            };
            void __VLS_43;
            var __VLS_40;
            var __VLS_41;
            const { default: __VLS_44 } = __VLS_nonNull(__VLS_40.slots);
            (hint.value.kind === 'wrong' ? __VLS_unwrap(t, {})[0]('mines.hint.removeWrong') : __VLS_unwrap(t, {})[0]('common.apply'));
            // @ts-ignore
            [t, t, hint,];
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "toolbar" },
            });
            /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
            const __VLS_45 = SegmentedControl || SegmentedControl;
            // @ts-ignore
            const __VLS_46 = __VLS_asFunctionalComponent1(__VLS_45, new {}({
                // @ts-ignore
                modelValue: (__VLS_unwrap(tool, {})[0]),
                // @ts-ignore
                options: (__VLS_unwrap(toolOptions, {})[0]),
                // @ts-ignore
                label: (__VLS_unwrap(t, {})[0]('mines.play.tool')),
            }));
            const __VLS_47 = __VLS_46({
                modelValue: (__VLS_unwrap(tool, {})[0]),
                options: (__VLS_unwrap(toolOptions, {})[0]),
                label: (__VLS_unwrap(t, {})[0]('mines.play.tool')),
            }, ...__VLS_functionalComponentArgsRest(__VLS_46));
            var __VLS_48;
            const { default: __VLS_50 } = __VLS_nonNull(__VLS_48.slots);
            {
                const { icon: __VLS_51 } = __VLS_nonNull(__VLS_48.slots);
                const [{ value }] = __VLS_vSlot(__VLS_nonNull(__VLS_51));
                if (value === 'reveal') {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                        ...{ class: "tool__swatch" },
                        'aria-hidden': "true",
                    });
                    /** @type {__VLS_StyleScopedClasses['tool__swatch']} */ ;
                }
                else {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
                        ...{ class: "tool__flag" },
                        viewBox: "0 0 24 24",
                        'aria-hidden': "true",
                    });
                    /** @type {__VLS_StyleScopedClasses['tool__flag']} */ ;
                    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                        d: "M7 3.5v17M4.5 20.5h7",
                    });
                    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                        ...{ class: "tool__cloth" },
                        d: "M8 4.2l10 4.3-10 4.3z",
                    });
                    /** @type {__VLS_StyleScopedClasses['tool__cloth']} */ ;
                }
                // @ts-ignore
                [t, tool, toolOptions,];
            }
            // @ts-ignore
            [];
            if (!minesSettings.value.instantMistakes) {
                const __VLS_52 = AppButton;
                // @ts-ignore
                const __VLS_53 = __VLS_asFunctionalComponent1(__VLS_52, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    ...{ class: "toolbar__icon" },
                    // @ts-ignore
                    icon: "inspect",
                    // @ts-ignore
                    disabled: (status.value !== 'playing'),
                    // @ts-ignore
                    label: (__VLS_unwrap(t, {})[0]('common.check')),
                }));
                const __VLS_54 = __VLS_53({
                    ...{ 'onClick': {} },
                    ...{ class: "toolbar__icon" },
                    icon: "inspect",
                    disabled: (status.value !== 'playing'),
                    label: (__VLS_unwrap(t, {})[0]('common.check')),
                }, ...__VLS_functionalComponentArgsRest(__VLS_53));
                let __VLS_57;
                const __VLS_58 = {
                    /** @type {typeof __VLS_57.click} */
                    onClick: (check),
                };
                void __VLS_58;
                /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
                var __VLS_55;
                var __VLS_56;
            }
            const __VLS_59 = AppButton;
            // @ts-ignore
            const __VLS_60 = __VLS_asFunctionalComponent1(__VLS_59, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                ...{ class: "toolbar__icon" },
                // @ts-ignore
                icon: "hint",
                // @ts-ignore
                disabled: (status.value !== 'playing'),
                // @ts-ignore
                label: (__VLS_unwrap(t, {})[0]('common.hint')),
            }));
            const __VLS_61 = __VLS_60({
                ...{ 'onClick': {} },
                ...{ class: "toolbar__icon" },
                icon: "hint",
                disabled: (status.value !== 'playing'),
                label: (__VLS_unwrap(t, {})[0]('common.hint')),
            }, ...__VLS_functionalComponentArgsRest(__VLS_60));
            let __VLS_64;
            const __VLS_65 = {
                /** @type {typeof __VLS_64.click} */
                onClick: (requestHint),
            };
            void __VLS_65;
            /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
            var __VLS_62;
            var __VLS_63;
            const __VLS_66 = AppButton;
            // @ts-ignore
            const __VLS_67 = __VLS_asFunctionalComponent1(__VLS_66, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                ...{ class: "toolbar__icon" },
                // @ts-ignore
                icon: "restart",
                // @ts-ignore
                disabled: (status.value !== 'playing'),
                // @ts-ignore
                label: (__VLS_unwrap(t, {})[0]('mines.play.restart')),
            }));
            const __VLS_68 = __VLS_67({
                ...{ 'onClick': {} },
                ...{ class: "toolbar__icon" },
                icon: "restart",
                disabled: (status.value !== 'playing'),
                label: (__VLS_unwrap(t, {})[0]('mines.play.restart')),
            }, ...__VLS_functionalComponentArgsRest(__VLS_67));
            let __VLS_71;
            const __VLS_72 = {
                /** @type {typeof __VLS_71.click} */
                onClick: (...[$event]) => {
                    void $event;
                    if (!!(status.value === 'loading' || !game.value))
                        throw 0;
                    if (!!(hint.value && hint.value.kind !== 'none'))
                        throw 0;
                    return (confirmRestart.value = true);
                    // @ts-ignore
                    [t, t, t, status, status, status, minesSettings, confirmRestart,];
                },
            };
            void __VLS_72;
            /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
            var __VLS_69;
            var __VLS_70;
        }
    }
    const __VLS_73 = ConfirmDialog;
    // @ts-ignore
    const __VLS_74 = __VLS_asFunctionalComponent1(__VLS_73, new {}({
        // @ts-ignore
        ...{ 'onConfirm': {} },
        // @ts-ignore
        ...{ 'onCancel': {} },
        // @ts-ignore
        open: (confirmRestart.value),
        // @ts-ignore
        message: (__VLS_unwrap(t, {})[0]('mines.play.restartConfirm')),
        // @ts-ignore
        confirmLabel: (__VLS_unwrap(t, {})[0]('mines.play.restart')),
        // @ts-ignore
        danger: true,
    }));
    const __VLS_75 = __VLS_74({
        ...{ 'onConfirm': {} },
        ...{ 'onCancel': {} },
        open: (confirmRestart.value),
        message: (__VLS_unwrap(t, {})[0]('mines.play.restartConfirm')),
        confirmLabel: (__VLS_unwrap(t, {})[0]('mines.play.restart')),
        danger: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_74));
    let __VLS_78;
    const __VLS_79 = {
        /** @type {typeof __VLS_78.confirm} */
        onConfirm: (confirmedRestart),
    };
    void __VLS_79;
    const __VLS_80 = {
        /** @type {typeof __VLS_78.cancel} */
        onCancel: (...[$event]) => {
            void $event;
            return (confirmRestart.value = false);
            // @ts-ignore
            [t, t, confirmRestart, confirmRestart,];
        },
    };
    void __VLS_80;
    var __VLS_76;
    var __VLS_77;
    const __VLS_81 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_82 = __VLS_asFunctionalComponent1(__VLS_81, new {}({
        // @ts-ignore
        onMenu: (goToMenu),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('mines.play.toMenu')),
        // @ts-ignore
        onHome: (goHome),
        // @ts-ignore
        open: (__VLS_unwrap(showHit, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('mines.result.hitTitle')),
        // @ts-ignore
        subtitle: (__VLS_unwrap(t, {})[0]('mines.result.hitText')),
        // @ts-ignore
        rows: (__VLS_unwrap(hitRows, {})[0]),
        // @ts-ignore
        icon: "restart",
    }));
    const __VLS_83 = __VLS_82({
        onMenu: (goToMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('mines.play.toMenu')),
        onHome: (goHome),
        open: (__VLS_unwrap(showHit, {})[0]),
        title: (__VLS_unwrap(t, {})[0]('mines.result.hitTitle')),
        subtitle: (__VLS_unwrap(t, {})[0]('mines.result.hitText')),
        rows: (__VLS_unwrap(hitRows, {})[0]),
        icon: "restart",
    }, ...__VLS_functionalComponentArgsRest(__VLS_82));
    var __VLS_84;
    const { default: __VLS_86 } = __VLS_nonNull(__VLS_84.slots);
    {
        const { actions: __VLS_87 } = __VLS_nonNull(__VLS_84.slots);
        const __VLS_88 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_89 = __VLS_asFunctionalComponent1(__VLS_88, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            icon: "undo",
            // @ts-ignore
            block: true,
        }));
        const __VLS_90 = __VLS_89({
            ...{ 'onClick': {} },
            variant: "primary",
            icon: "undo",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_89));
        let __VLS_93;
        const __VLS_94 = {
            /** @type {typeof __VLS_93.click} */
            onClick: (undoHit),
        };
        void __VLS_94;
        var __VLS_91;
        var __VLS_92;
        const { default: __VLS_95 } = __VLS_nonNull(__VLS_91.slots);
        (__VLS_unwrap(t, {})[0]('mines.result.undoMove'));
        // @ts-ignore
        [t, t, t, t, showHit, hitRows,];
        const __VLS_96 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_97 = __VLS_asFunctionalComponent1(__VLS_96, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            block: true,
        }));
        const __VLS_98 = __VLS_97({
            ...{ 'onClick': {} },
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_97));
        let __VLS_101;
        const __VLS_102 = {
            /** @type {typeof __VLS_101.click} */
            onClick: (tryAgain),
        };
        void __VLS_102;
        var __VLS_99;
        var __VLS_100;
        const { default: __VLS_103 } = __VLS_nonNull(__VLS_99.slots);
        (__VLS_unwrap(t, {})[0]('mines.result.tryAgain'));
        // @ts-ignore
        [t,];
        const __VLS_104 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_105 = __VLS_asFunctionalComponent1(__VLS_104, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            block: true,
        }));
        const __VLS_106 = __VLS_105({
            ...{ 'onClick': {} },
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_105));
        let __VLS_109;
        const __VLS_110 = {
            /** @type {typeof __VLS_109.click} */
            onClick: (newPuzzle),
        };
        void __VLS_110;
        var __VLS_107;
        var __VLS_108;
        const { default: __VLS_111 } = __VLS_nonNull(__VLS_107.slots);
        (__VLS_unwrap(t, {})[0]('mines.result.newPuzzle'));
        // @ts-ignore
        [t,];
        // @ts-ignore
        [];
    }
    // @ts-ignore
    [];
    const __VLS_112 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_113 = __VLS_asFunctionalComponent1(__VLS_112, new {}({
        // @ts-ignore
        onMenu: (session.value.goToMenu),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('mines.play.toMenu')),
        // @ts-ignore
        onHome: (goHome),
        // @ts-ignore
        open: (__VLS_unwrap(showResult, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.solved')),
        // @ts-ignore
        share: (result.value && game.value ? { game: 'mines', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
        // @ts-ignore
        subtitle: (__VLS_unwrap(t, {})[0]('mines.result.solvedText')),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }));
    const __VLS_114 = __VLS_113({
        onMenu: (session.value.goToMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('mines.play.toMenu')),
        onHome: (goHome),
        open: (__VLS_unwrap(showResult, {})[0]),
        title: (__VLS_unwrap(t, {})[0]('common.solved')),
        share: (result.value && game.value ? { game: 'mines', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
        subtitle: (__VLS_unwrap(t, {})[0]('mines.result.solvedText')),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }, ...__VLS_functionalComponentArgsRest(__VLS_113));
    var __VLS_115;
    const { default: __VLS_117 } = __VLS_nonNull(__VLS_115.slots);
    {
        const { actions: __VLS_118 } = __VLS_nonNull(__VLS_115.slots);
        const __VLS_119 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_120 = __VLS_asFunctionalComponent1(__VLS_119, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            block: true,
        }));
        const __VLS_121 = __VLS_120({
            ...{ 'onClick': {} },
            variant: "primary",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_120));
        let __VLS_124;
        const __VLS_125 = {
            /** @type {typeof __VLS_124.click} */
            onClick: (newPuzzle),
        };
        void __VLS_125;
        var __VLS_122;
        var __VLS_123;
        const { default: __VLS_126 } = __VLS_nonNull(__VLS_122.slots);
        (__VLS_unwrap(t, {})[0]('common.newGame'));
        // @ts-ignore
        [t, t, t, t, t, game, game, game, session, showResult, result, result, result, result, formatDuration, resultRows,];
        // @ts-ignore
        [];
    }
    // @ts-ignore
    [];
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
