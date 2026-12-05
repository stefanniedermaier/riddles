/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import AppButton from '@/components/AppButton.vue';
import AppIcon from '@/components/AppIcon.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import LoadingOverlay from '@/components/LoadingOverlay.vue';
import PlayBar from '@/components/PlayBar.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import SegmentedControl from '@/components/SegmentedControl.vue';
import { checkMessage } from '@/core/check';
import { formatDuration } from '@/core/format';
import { diffCells, dropLastStep, pushStep, revertStep } from '@/core/history';
import { t } from '@/core/i18n';
import { showToast } from '@/core/toast';
import { usePuzzleSession } from '@/core/usePuzzleSession';
import { descriptor, DIFFICULTIES, saveSlot } from './index';
import { applyHint, getHint } from './logic/hints';
import { applyStroke, beginStroke, isSolved, isWrong, lineSatisfied, moveStroke, newMistakes, progressPercent, wrongCells, } from './logic/rules';
import { UNKNOWN } from './logic/types';
import NonogramBoard from './NonogramBoard.vue';
import NonogramRules from './NonogramRules.vue';
import { nonogramPool } from './pool';
import { nonogramSettings } from './settings';
const { defineProps, } = {};
const tool = ref('fill');
const toolOptions = computed(() => [
    { value: 'fill', label: t('nonogram.play.fill') },
    { value: 'cross', label: t('nonogram.play.cross') },
]);
const stroke = shallowRef(null);
const focusCell = ref(null);
const hint = shallowRef(null);
const props = defineProps();
const session = usePuzzleSession({
    gameId: 'nonogram',
    slot: saveSlot,
    variants: DIFFICULTIES,
    newGame: () => props.newGame,
    seed: () => props.seed,
    seedOf: (save) => save.puzzle.seed,
    version: descriptor.seeded?.version,
    variantOf: (save) => save.puzzle.difficulty,
    create: async (difficulty, seed) => {
        const next = await (seed === undefined ? nonogramPool.take(difficulty) : nonogramPool.make(difficulty, seed));
        return {
            puzzle: next,
            cells: new Array(next.width * next.height).fill(UNKNOWN),
            elapsedMs: 0,
            hintsUsed: 0,
            mistakes: 0,
            undo: [],
        };
    },
    onShow: () => {
        hint.value = null;
        stroke.value = null;
        focusCell.value = null;
    },
    onUndo: () => undo(),
});
const { status, game, stopwatch, result, showResult, showRules, saveProgress } = session;
const puzzle = computed(() => game.value?.puzzle ?? null);
/** Marks shown on the board (live while a stroke is in progress). */
const shownCells = computed(() => {
    if (!game.value)
        return [];
    if (stroke.value)
        return applyStroke(game.value.cells, stroke.value, game.value.puzzle.width);
    return game.value.cells;
});
/**
 * Cells shown as mistakes: every wrong mark in instant mode, otherwise the marks found by
 * the last "Check" that are still wrong.
 */
const wrong = computed(() => {
    const p = puzzle.value;
    if (!p || !game.value)
        return null;
    if (nonogramSettings.value.instantMistakes)
        return new Set(wrongCells(p, shownCells.value));
    const checked = game.value.checked ?? [];
    return checked.length ? new Set(checked.filter((cell) => isWrong(p, shownCells.value, cell))) : null;
});
const rowsDone = computed(() => puzzle.value
    ? puzzle.value.rowClues.map((_, index) => lineSatisfied(puzzle.value, shownCells.value, { kind: 'row', index }))
    : []);
const colsDone = computed(() => puzzle.value
    ? puzzle.value.colClues.map((_, index) => lineSatisfied(puzzle.value, shownCells.value, { kind: 'col', index }))
    : []);
const progress = computed(() => (puzzle.value ? progressPercent(puzzle.value, shownCells.value) : 0));
// The difficulty is shown in the HUD; "Nonogram · Experte" would not fit next to the timer.
const title = computed(() => t('nonogram.name'));
const levelLabel = computed(() => puzzle.value
    ? `${t(`difficulty.${puzzle.value.difficulty}`)} · ${t('nonogram.sizeLabel', { width: puzzle.value.width, height: puzzle.value.height })}`
    : '');
// --- Tool keys -------------------------------------------------------------------------
/** F / X pick the tool (Ctrl/⌘+Z is handled by the session). */
function onKeydown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey)
        return;
    const key = event.key.toLowerCase();
    if (key === 'f')
        tool.value = 'fill';
    else if (key === 'x')
        tool.value = 'cross';
}
onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
// --- Marking -----------------------------------------------------------------------------
/** Stores `next` as the new board, as one undo step, counting new mistakes. */
function commit(next, countMistakes = true) {
    if (!game.value)
        return;
    const before = game.value.cells;
    const step = diffCells(before, next);
    if (step.length === 0)
        return;
    if (countMistakes && nonogramSettings.value.instantMistakes) {
        game.value.mistakes += newMistakes(game.value.puzzle, before, next);
    }
    game.value.undo = pushStep(game.value.undo, step);
    game.value.cells = next;
    hint.value = null;
    saveProgress();
    checkWin();
}
function onStart(cell) {
    if (!game.value || status.value !== 'playing')
        return;
    hint.value = null;
    focusCell.value = cell;
    stroke.value = beginStroke(game.value.cells, cell, tool.value);
}
function onMove(cell) {
    if (!game.value || !stroke.value)
        return;
    focusCell.value = cell;
    stroke.value = moveStroke(stroke.value, cell, game.value.puzzle.width);
}
function onEnd() {
    const current = stroke.value;
    stroke.value = null;
    if (!game.value || !current)
        return;
    commit(applyStroke(game.value.cells, current, game.value.puzzle.width));
}
const canUndo = computed(() => status.value === 'playing' && (game.value?.undo.length ?? 0) > 0);
function undo() {
    if (!game.value || !canUndo.value)
        return;
    const step = game.value.undo[game.value.undo.length - 1];
    game.value.cells = revertStep(game.value.cells, step);
    game.value.undo = dropLastStep(game.value.undo);
    hint.value = null;
    saveProgress();
}
const confirmRestart = ref(false);
function restart() {
    confirmRestart.value = false;
    if (!game.value)
        return;
    commit(game.value.cells.map(() => UNKNOWN), false);
}
// --- Check -----------------------------------------------------------------------------
/**
 * Highlights the wrong marks and counts the ones an earlier check has not counted yet
 * (checking twice without changes does not count a mistake twice).
 */
function check() {
    const g = game.value;
    if (!g || status.value !== 'playing')
        return;
    hint.value = null;
    const found = wrongCells(g.puzzle, g.cells);
    const counted = new Set((g.checked ?? []).filter((cell) => isWrong(g.puzzle, g.cells, cell)));
    g.mistakes += found.filter((cell) => !counted.has(cell)).length;
    g.checked = found;
    saveProgress();
    showToast(checkMessage(found.length));
}
// --- Hints -----------------------------------------------------------------------------
function lineName(line) {
    return line.kind === 'row'
        ? t('nonogram.unit.row', { n: line.index + 1 })
        : t('nonogram.unit.col', { n: line.index + 1 });
}
const hintTitle = computed(() => {
    const h = hint.value;
    if (!h)
        return '';
    if (h.kind === 'wrong')
        return t('nonogram.hint.wrongTitle');
    if (h.kind === 'step')
        return t('nonogram.hint.stepTitle', { line: lineName(h.line) });
    return '';
});
const hintText = computed(() => {
    const h = hint.value;
    if (!h || !puzzle.value)
        return '';
    if (h.kind === 'wrong')
        return t('nonogram.hint.wrong');
    if (h.kind !== 'step')
        return '';
    const clue = h.line.kind === 'row' ? puzzle.value.rowClues[h.line.index] : puzzle.value.colClues[h.line.index];
    const parts = [
        h.fills.length ? t('nonogram.hint.fills', { count: h.fills.length }) : '',
        h.crosses.length ? t('nonogram.hint.crosses', { count: h.crosses.length }) : '',
    ].filter(Boolean);
    const what = parts.length === 2 ? t('nonogram.hint.and', { a: parts[0], b: parts[1] }) : parts[0];
    return t('nonogram.hint.step', { clue: clue.length ? clue.join(' ') : t('nonogram.play.clueEmpty'), what });
});
const hintCells = computed(() => {
    const h = hint.value;
    if (!h)
        return null;
    if (h.kind === 'wrong')
        return new Set(h.cells);
    if (h.kind === 'step')
        return new Set([...h.fills, ...h.crosses]);
    return null;
});
const hintLine = computed(() => (hint.value?.kind === 'step' ? hint.value.line : null));
function requestHint() {
    if (!game.value || status.value !== 'playing')
        return;
    const next = getHint(game.value.puzzle, game.value.cells);
    if (next.kind === 'none') {
        showToast(t('nonogram.play.noHint'));
        return;
    }
    hint.value = next;
    game.value.hintsUsed += 1;
    saveProgress();
}
function applyCurrentHint() {
    const h = hint.value;
    if (!game.value || !h)
        return;
    commit(applyHint(game.value.cells, h), false);
    hint.value = null;
}
// --- Win -------------------------------------------------------------------------------
function checkWin() {
    if (!game.value || !isSolved(game.value.puzzle, game.value.cells))
        return;
    hint.value = null;
    focusCell.value = null;
    // Show the finished picture before the dialog covers it.
    session.win();
}
const resultRows = computed(() => {
    if (!game.value || !result.value)
        return [];
    const p = game.value.puzzle;
    return [
        { label: t('common.difficulty'), value: t(`difficulty.${p.difficulty}`) },
        { label: t('common.size'), value: t('nonogram.sizeLabel', { width: p.width, height: p.height }) },
        { label: t('common.time'), value: formatDuration(result.value.timeMs), highlight: result.value.newBest },
        { label: t('nonogram.result.mistakes'), value: String(game.value.mistakes) },
        { label: t('common.hints'), value: String(game.value.hintsUsed) },
    ];
});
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
    nonogramSettings: {},
    canUndo: {},
    confirmRestart: {},
    session: {},
    result: {},
});
const __VLS_template = () => {
    const { status, stopwatch, game, hint, nonogramSettings, canUndo, confirmRestart, session, result } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
    const __VLS_0 = PlayBar || PlayBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(title, {})[0]),
        // @ts-ignore
        backTo: "/nonogram",
        // @ts-ignore
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        // @ts-ignore
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        // @ts-ignore
        rulesTitle: (__VLS_unwrap(t, {})[0]('nonogram.rules.title')),
        // @ts-ignore
        tutorial: ({ name: 'nonogram-tutorial' }),
    }));
    const __VLS_2 = __VLS_1({
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        title: (__VLS_unwrap(title, {})[0]),
        backTo: "/nonogram",
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        rulesTitle: (__VLS_unwrap(t, {})[0]('nonogram.rules.title')),
        tutorial: ({ name: 'nonogram-tutorial' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    const __VLS_6 = NonogramRules;
    // @ts-ignore
    const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new {}({}));
    const __VLS_8 = __VLS_7({}, ...__VLS_functionalComponentArgsRest(__VLS_7));
    // @ts-ignore
    [showRules, title, status, stopwatch, t, t,];
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "puzzle-play" },
    });
    /** @type {__VLS_StyleScopedClasses['puzzle-play']} */ ;
    const __VLS_11 = GameBackdrop;
    // @ts-ignore
    const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new {}({
        // @ts-ignore
        game: "nonogram",
    }));
    const __VLS_13 = __VLS_12({
        game: "nonogram",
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
            __VLS_asFunctionalElement1(__VLS_intrinsics.dl, __VLS_intrinsics.dl)({
                ...{ class: "hud tabular" },
            });
            /** @type {__VLS_StyleScopedClasses['hud']} */ ;
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
            __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({
                ...{ class: "visually-hidden" },
            });
            /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
            (__VLS_unwrap(t, {})[0]('common.difficulty'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({
                ...{ class: "hud__level" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__level']} */ ;
            (__VLS_unwrap(levelLabel, {})[0]);
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
            __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({});
            (__VLS_unwrap(t, {})[0]('nonogram.play.mistakes'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({});
            (game.value.mistakes);
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
            __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({});
            (__VLS_unwrap(t, {})[0]('nonogram.play.progress'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({});
            (__VLS_unwrap(progress, {})[0]);
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "board-area" },
        });
        /** @type {__VLS_StyleScopedClasses['board-area']} */ ;
        const __VLS_21 = NonogramBoard;
        // @ts-ignore
        const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new {}({
            // @ts-ignore
            ...{ 'onStart': {} },
            // @ts-ignore
            ...{ 'onMove': {} },
            // @ts-ignore
            ...{ 'onEnd': {} },
            // @ts-ignore
            width: (game.value.puzzle.width),
            // @ts-ignore
            height: (game.value.puzzle.height),
            // @ts-ignore
            rowClues: (game.value.puzzle.rowClues),
            // @ts-ignore
            colClues: (game.value.puzzle.colClues),
            // @ts-ignore
            cells: (__VLS_unwrap(shownCells, {})[0]),
            // @ts-ignore
            wrong: (__VLS_unwrap(wrong, {})[0]),
            // @ts-ignore
            rowsDone: (__VLS_unwrap(rowsDone, {})[0]),
            // @ts-ignore
            colsDone: (__VLS_unwrap(colsDone, {})[0]),
            // @ts-ignore
            hintLine: (__VLS_unwrap(hintLine, {})[0]),
            // @ts-ignore
            hintCells: (__VLS_unwrap(hintCells, {})[0]),
            // @ts-ignore
            focusCell: (nonogramSettings.value.highlightLines ? __VLS_unwrap(focusCell, {})[0] : null),
            // @ts-ignore
            disabled: (status.value !== 'playing'),
            // @ts-ignore
            solved: (status.value === 'won'),
        }));
        const __VLS_23 = __VLS_22({
            ...{ 'onStart': {} },
            ...{ 'onMove': {} },
            ...{ 'onEnd': {} },
            width: (game.value.puzzle.width),
            height: (game.value.puzzle.height),
            rowClues: (game.value.puzzle.rowClues),
            colClues: (game.value.puzzle.colClues),
            cells: (__VLS_unwrap(shownCells, {})[0]),
            wrong: (__VLS_unwrap(wrong, {})[0]),
            rowsDone: (__VLS_unwrap(rowsDone, {})[0]),
            colsDone: (__VLS_unwrap(colsDone, {})[0]),
            hintLine: (__VLS_unwrap(hintLine, {})[0]),
            hintCells: (__VLS_unwrap(hintCells, {})[0]),
            focusCell: (nonogramSettings.value.highlightLines ? __VLS_unwrap(focusCell, {})[0] : null),
            disabled: (status.value !== 'playing'),
            solved: (status.value === 'won'),
        }, ...__VLS_functionalComponentArgsRest(__VLS_22));
        let __VLS_26;
        const __VLS_27 = {
            /** @type {typeof __VLS_26.start} */
            onStart: (onStart),
        };
        void __VLS_27;
        const __VLS_28 = {
            /** @type {typeof __VLS_26.move} */
            onMove: (onMove),
        };
        void __VLS_28;
        const __VLS_29 = {
            /** @type {typeof __VLS_26.end} */
            onEnd: (onEnd),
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
                    [status, status, status, t, t, t, t, t, game, game, game, game, game, game, hint, hint, hint, hint, hint, hintTitle, hintText, levelLabel, progress, shownCells, wrong, rowsDone, colsDone, hintLine, hintCells, nonogramSettings, focusCell,];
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
            (hint.value.kind === 'wrong' ? __VLS_unwrap(t, {})[0]('nonogram.hint.fixWrong') : __VLS_unwrap(t, {})[0]('common.apply'));
            // @ts-ignore
            [t, t, hint,];
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "toolbar" },
            });
            /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
            const __VLS_45 = AppButton;
            // @ts-ignore
            const __VLS_46 = __VLS_asFunctionalComponent1(__VLS_45, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                ...{ class: "toolbar__icon" },
                // @ts-ignore
                icon: "undo",
                // @ts-ignore
                disabled: (!canUndo.value),
                // @ts-ignore
                label: (__VLS_unwrap(t, {})[0]('nonogram.play.undo')),
            }));
            const __VLS_47 = __VLS_46({
                ...{ 'onClick': {} },
                ...{ class: "toolbar__icon" },
                icon: "undo",
                disabled: (!canUndo.value),
                label: (__VLS_unwrap(t, {})[0]('nonogram.play.undo')),
            }, ...__VLS_functionalComponentArgsRest(__VLS_46));
            let __VLS_50;
            const __VLS_51 = {
                /** @type {typeof __VLS_50.click} */
                onClick: (undo),
            };
            void __VLS_51;
            /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
            var __VLS_48;
            var __VLS_49;
            const __VLS_52 = SegmentedControl || SegmentedControl;
            // @ts-ignore
            const __VLS_53 = __VLS_asFunctionalComponent1(__VLS_52, new {}({
                // @ts-ignore
                modelValue: (__VLS_unwrap(tool, {})[0]),
                // @ts-ignore
                options: (__VLS_unwrap(toolOptions, {})[0]),
                // @ts-ignore
                label: (__VLS_unwrap(t, {})[0]('nonogram.play.tool')),
            }));
            const __VLS_54 = __VLS_53({
                modelValue: (__VLS_unwrap(tool, {})[0]),
                options: (__VLS_unwrap(toolOptions, {})[0]),
                label: (__VLS_unwrap(t, {})[0]('nonogram.play.tool')),
            }, ...__VLS_functionalComponentArgsRest(__VLS_53));
            var __VLS_55;
            const { default: __VLS_57 } = __VLS_nonNull(__VLS_55.slots);
            {
                const { icon: __VLS_58 } = __VLS_nonNull(__VLS_55.slots);
                const [{ value }] = __VLS_vSlot(__VLS_nonNull(__VLS_58));
                if (value === 'fill') {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                        ...{ class: "tool__swatch tool__swatch--fill" },
                        'aria-hidden': "true",
                    });
                    /** @type {__VLS_StyleScopedClasses['tool__swatch']} */ ;
                    /** @type {__VLS_StyleScopedClasses['tool__swatch--fill']} */ ;
                }
                else {
                    const __VLS_59 = AppIcon;
                    // @ts-ignore
                    const __VLS_60 = __VLS_asFunctionalComponent1(__VLS_59, new {}({
                        // @ts-ignore
                        name: "close",
                        // @ts-ignore
                        size: (16),
                    }));
                    const __VLS_61 = __VLS_60({
                        name: "close",
                        size: (16),
                    }, ...__VLS_functionalComponentArgsRest(__VLS_60));
                }
                // @ts-ignore
                [t, t, canUndo, tool, toolOptions,];
            }
            // @ts-ignore
            [];
            if (!nonogramSettings.value.instantMistakes) {
                const __VLS_64 = AppButton;
                // @ts-ignore
                const __VLS_65 = __VLS_asFunctionalComponent1(__VLS_64, new {}({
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
                const __VLS_66 = __VLS_65({
                    ...{ 'onClick': {} },
                    ...{ class: "toolbar__icon" },
                    icon: "inspect",
                    disabled: (status.value !== 'playing'),
                    label: (__VLS_unwrap(t, {})[0]('common.check')),
                }, ...__VLS_functionalComponentArgsRest(__VLS_65));
                let __VLS_69;
                const __VLS_70 = {
                    /** @type {typeof __VLS_69.click} */
                    onClick: (check),
                };
                void __VLS_70;
                /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
                var __VLS_67;
                var __VLS_68;
            }
            const __VLS_71 = AppButton;
            // @ts-ignore
            const __VLS_72 = __VLS_asFunctionalComponent1(__VLS_71, new {}({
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
            const __VLS_73 = __VLS_72({
                ...{ 'onClick': {} },
                ...{ class: "toolbar__icon" },
                icon: "hint",
                disabled: (status.value !== 'playing'),
                label: (__VLS_unwrap(t, {})[0]('common.hint')),
            }, ...__VLS_functionalComponentArgsRest(__VLS_72));
            let __VLS_76;
            const __VLS_77 = {
                /** @type {typeof __VLS_76.click} */
                onClick: (requestHint),
            };
            void __VLS_77;
            /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
            var __VLS_74;
            var __VLS_75;
            const __VLS_78 = AppButton;
            // @ts-ignore
            const __VLS_79 = __VLS_asFunctionalComponent1(__VLS_78, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                ...{ class: "toolbar__icon" },
                // @ts-ignore
                icon: "restart",
                // @ts-ignore
                disabled: (status.value !== 'playing'),
                // @ts-ignore
                label: (__VLS_unwrap(t, {})[0]('nonogram.play.restart')),
            }));
            const __VLS_80 = __VLS_79({
                ...{ 'onClick': {} },
                ...{ class: "toolbar__icon" },
                icon: "restart",
                disabled: (status.value !== 'playing'),
                label: (__VLS_unwrap(t, {})[0]('nonogram.play.restart')),
            }, ...__VLS_functionalComponentArgsRest(__VLS_79));
            let __VLS_83;
            const __VLS_84 = {
                /** @type {typeof __VLS_83.click} */
                onClick: (...[$event]) => {
                    void $event;
                    if (!!(status.value === 'loading' || !game.value))
                        throw 0;
                    if (!!(hint.value && hint.value.kind !== 'none'))
                        throw 0;
                    return (confirmRestart.value = true);
                    // @ts-ignore
                    [status, status, status, t, t, t, nonogramSettings, confirmRestart,];
                },
            };
            void __VLS_84;
            /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
            var __VLS_81;
            var __VLS_82;
        }
    }
    const __VLS_85 = ConfirmDialog;
    // @ts-ignore
    const __VLS_86 = __VLS_asFunctionalComponent1(__VLS_85, new {}({
        // @ts-ignore
        ...{ 'onConfirm': {} },
        // @ts-ignore
        ...{ 'onCancel': {} },
        // @ts-ignore
        open: (confirmRestart.value),
        // @ts-ignore
        message: (__VLS_unwrap(t, {})[0]('nonogram.play.restartConfirm')),
        // @ts-ignore
        confirmLabel: (__VLS_unwrap(t, {})[0]('nonogram.play.restart')),
        // @ts-ignore
        danger: true,
    }));
    const __VLS_87 = __VLS_86({
        ...{ 'onConfirm': {} },
        ...{ 'onCancel': {} },
        open: (confirmRestart.value),
        message: (__VLS_unwrap(t, {})[0]('nonogram.play.restartConfirm')),
        confirmLabel: (__VLS_unwrap(t, {})[0]('nonogram.play.restart')),
        danger: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_86));
    let __VLS_90;
    const __VLS_91 = {
        /** @type {typeof __VLS_90.confirm} */
        onConfirm: (restart),
    };
    void __VLS_91;
    const __VLS_92 = {
        /** @type {typeof __VLS_90.cancel} */
        onCancel: (...[$event]) => {
            void $event;
            return (confirmRestart.value = false);
            // @ts-ignore
            [t, t, confirmRestart, confirmRestart,];
        },
    };
    void __VLS_92;
    var __VLS_88;
    var __VLS_89;
    const __VLS_93 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_94 = __VLS_asFunctionalComponent1(__VLS_93, new {}({
        // @ts-ignore
        onMenu: (session.value.goToMenu),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('nonogram.play.toMenu')),
        // @ts-ignore
        onHome: (session.value.goHome),
        // @ts-ignore
        open: (__VLS_unwrap(showResult, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.solved')),
        // @ts-ignore
        share: (result.value && game.value ? { game: 'nonogram', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
        // @ts-ignore
        subtitle: (__VLS_unwrap(t, {})[0]('nonogram.result.solvedText')),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }));
    const __VLS_95 = __VLS_94({
        onMenu: (session.value.goToMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('nonogram.play.toMenu')),
        onHome: (session.value.goHome),
        open: (__VLS_unwrap(showResult, {})[0]),
        title: (__VLS_unwrap(t, {})[0]('common.solved')),
        share: (result.value && game.value ? { game: 'nonogram', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
        subtitle: (__VLS_unwrap(t, {})[0]('nonogram.result.solvedText')),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }, ...__VLS_functionalComponentArgsRest(__VLS_94));
    var __VLS_96;
    const { default: __VLS_98 } = __VLS_nonNull(__VLS_96.slots);
    {
        const { actions: __VLS_99 } = __VLS_nonNull(__VLS_96.slots);
        const __VLS_100 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_101 = __VLS_asFunctionalComponent1(__VLS_100, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            block: true,
        }));
        const __VLS_102 = __VLS_101({
            ...{ 'onClick': {} },
            variant: "primary",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_101));
        let __VLS_105;
        const __VLS_106 = {
            /** @type {typeof __VLS_105.click} */
            onClick: (session.value.playAgain),
        };
        void __VLS_106;
        var __VLS_103;
        var __VLS_104;
        const { default: __VLS_107 } = __VLS_nonNull(__VLS_103.slots);
        (__VLS_unwrap(t, {})[0]('common.newGame'));
        // @ts-ignore
        [t, t, t, t, t, game, game, game, session, session, session, showResult, result, result, result, result, formatDuration, resultRows,];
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
