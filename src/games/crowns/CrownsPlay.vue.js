/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref, shallowRef } from 'vue';
import AppButton from '@/components/AppButton.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import HintPanel from '@/components/HintPanel.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import LoadingOverlay from '@/components/LoadingOverlay.vue';
import PlayBar from '@/components/PlayBar.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import { checkMessage } from '@/core/check';
import { formatDuration } from '@/core/format';
import { diffCells, dropLastStep, pushStep, revertStep } from '@/core/history';
import { t } from '@/core/i18n';
import { showToast } from '@/core/toast';
import { usePuzzleSession } from '@/core/usePuzzleSession';
import CrownsBoard from './CrownsBoard.vue';
import CrownsRules from './CrownsRules.vue';
import { hintText, hintTitle } from './hintText';
import { descriptor, DIFFICULTIES, saveSlot } from './index';
import { createGeometry } from './logic/geometry';
import { applyHint, getHint, isWrongCell, solutionCells, wrongCells, } from './logic/hints';
import { blockedCells, countCrowns, isSolved } from './logic/rules';
import { CROWN, EMPTY, MARK } from './logic/types';
import { crownsPool } from './pool';
import { crownsSettings } from './settings';
const { defineProps, } = {};
const props = defineProps();
const session = usePuzzleSession({
    gameId: 'crowns',
    slot: saveSlot,
    variants: DIFFICULTIES,
    newGame: () => props.newGame,
    seed: () => props.seed,
    seedOf: (save) => save.puzzle.seed,
    version: descriptor.seeded?.version,
    variantOf: (save) => save.puzzle.difficulty,
    create: async (difficulty, seed) => {
        const next = await (seed === undefined ? crownsPool.take(difficulty) : crownsPool.make(difficulty, seed));
        return {
            puzzle: next,
            cells: new Array(next.size * next.size).fill(EMPTY),
            elapsedMs: 0,
            hintsUsed: 0,
            undo: [],
        };
    },
    onShow: () => (hint.value = null),
    onUndo: () => undo(),
});
const { status, game, stopwatch, result, showResult, showRules, saveProgress } = session;
const puzzle = computed(() => game.value?.puzzle ?? null);
const geo = computed(() => (puzzle.value ? createGeometry(puzzle.value.size, puzzle.value.regions) : null));
/** Instant mistakes: every wrong cell is shown at once (and counted when it is made). */
const instant = computed(() => crownsSettings.value.instantConflicts);
/** Cells shown as wrong: all of them in instant mode, else those found by the last "Check". */
const wrong = computed(() => {
    const g = game.value;
    if (g && instant.value)
        return new Set(wrongCells(g.puzzle, g.cells));
    if (!g?.checked?.length)
        return null;
    const solution = solutionCells(g.puzzle);
    return new Set(g.checked.filter((cell) => isWrongCell(solution, g.cells, cell)));
});
const blocked = computed(() => game.value && geo.value && crownsSettings.value.autoMark
    ? blockedCells(geo.value, game.value.cells)
    : null);
const crownsPlaced = computed(() => (game.value ? countCrowns(game.value.cells) : 0));
const title = computed(() => puzzle.value
    ? `${t('crowns.name')} · ${t(`difficulty.${puzzle.value.difficulty}`)}`
    : t('crowns.name'));
// --- Moves & undo ---------------------------------------------------------------------
/** Records the change from `before` to the current board as one undo step. */
function commit(before) {
    const g = game.value;
    if (!g)
        return;
    g.undo = pushStep(g.undo ?? [], diffCells(before, g.cells));
    if (instant.value) {
        // A mistake counts when it is made: cells changed in this step that are now wrong.
        const solution = solutionCells(g.puzzle);
        const made = g.cells.filter((state, cell) => state !== before[cell] && isWrongCell(solution, g.cells, cell)).length;
        g.mistakes = (g.mistakes ?? 0) + made;
    }
}
function afterMove() {
    hint.value = null;
    saveProgress();
    checkWin();
}
function onTap(cell) {
    if (!game.value || status.value !== 'playing')
        return;
    const before = game.value.cells.slice();
    const current = game.value.cells[cell];
    game.value.cells[cell] = current === EMPTY ? MARK : current === MARK ? CROWN : EMPTY;
    commit(before);
    afterMove();
}
/** Board before the current drag stroke (a whole stroke is one undo step). */
let strokeBefore = null;
function onPaint(cell, value) {
    if (!game.value || status.value !== 'playing')
        return;
    strokeBefore ??= game.value.cells.slice();
    game.value.cells[cell] = value;
    hint.value = null;
}
function onStrokeEnd() {
    if (strokeBefore)
        commit(strokeBefore);
    strokeBefore = null;
    afterMove();
}
const canUndo = computed(() => status.value === 'playing' && (game.value?.undo?.length ?? 0) > 0);
function undo() {
    if (!game.value || !canUndo.value)
        return;
    const history = game.value.undo ?? [];
    const step = history[history.length - 1];
    game.value.cells = revertStep(game.value.cells, step);
    game.value.undo = dropLastStep(history);
    hint.value = null;
    saveProgress();
}
const confirmClear = ref(false);
function clearBoard() {
    confirmClear.value = false;
    if (!game.value)
        return;
    const before = game.value.cells.slice();
    game.value.cells = game.value.cells.map(() => EMPTY);
    commit(before);
    afterMove();
}
// --- Win ------------------------------------------------------------------------------
function checkWin() {
    if (!game.value || !geo.value || !isSolved(geo.value, game.value.cells))
        return;
    // The stars celebrate before the dialog covers the board.
    session.win();
}
const resultRows = computed(() => {
    if (!game.value || !result.value)
        return [];
    const p = game.value.puzzle;
    return [
        { label: t('common.difficulty'), value: t(`difficulty.${p.difficulty}`) },
        { label: t('common.size'), value: t('crowns.sizeLabel', { size: p.size }) },
        { label: t('common.time'), value: formatDuration(result.value.timeMs), highlight: result.value.newBest },
        { label: t('common.mistakes'), value: String(game.value.mistakes ?? 0) },
        { label: t('common.hints'), value: String(game.value.hintsUsed) },
    ];
});
// --- Check ------------------------------------------------------------------------------
/**
 * Highlights wrong crowns and marks and counts the ones an earlier check has not counted
 * yet (checking twice without changes does not count a mistake twice).
 */
function check() {
    const g = game.value;
    if (!g || status.value !== 'playing')
        return;
    hint.value = null;
    const found = wrongCells(g.puzzle, g.cells);
    const counted = new Set(wrong.value ?? []);
    g.mistakes = (g.mistakes ?? 0) + found.filter((cell) => !counted.has(cell)).length;
    g.checked = found;
    saveProgress();
    showToast(checkMessage(found.length));
}
// --- Hints ------------------------------------------------------------------------------
const hint = shallowRef(null);
function requestHint() {
    if (!game.value || status.value !== 'playing')
        return;
    const next = getHint(game.value.puzzle, game.value.cells);
    hint.value = next;
    if (next.kind === 'step' || next.kind === 'wrongCrown' || next.kind === 'wrongMark') {
        game.value.hintsUsed += 1;
        saveProgress();
    }
}
function applyCurrentHint() {
    if (!game.value || !hint.value)
        return;
    const before = game.value.cells.slice();
    game.value.cells = applyHint(game.value.cells, hint.value);
    commit(before);
    afterMove();
}
const canApply = computed(() => hint.value !== null && ['step', 'wrongCrown', 'wrongMark'].includes(hint.value.kind));
const highlight = computed(() => {
    const h = hint.value;
    if (!h || !geo.value)
        return null;
    if (h.kind === 'wrongCrown' || h.kind === 'wrongMark') {
        return { tint: new Set(), focus: new Set([h.cell]), ghost: new Map() };
    }
    if (h.kind !== 'step')
        return null;
    const { step } = h;
    const size = geo.value.size;
    const tint = new Set();
    for (const unit of step.units) {
        const offset = unit.kind === 'row' ? 0 : unit.kind === 'col' ? size : 2 * size;
        for (const cell of geo.value.unitCells[offset + unit.index])
            tint.add(cell);
    }
    const focus = step.technique === 'lastCell' || step.technique === 'forced' ? new Set(step.focusCells) : new Set();
    const ghost = new Map();
    for (const cell of step.eliminations)
        ghost.set(cell, 'mark');
    for (const cell of step.placements)
        ghost.set(cell, 'crown');
    return { tint, focus, ghost };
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
const __VLS_dotValueBindings = () => ({
    status: {},
    stopwatch: {},
    game: {},
    hint: {},
    canApply: {},
    canUndo: {},
    instant: {},
    confirmClear: {},
    session: {},
    result: {},
});
const __VLS_template = () => {
    const { status, stopwatch, game, hint, canApply, canUndo, instant, confirmClear, session, result } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
    const __VLS_0 = PlayBar || PlayBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(title, {})[0]),
        // @ts-ignore
        backTo: ({ name: 'crowns' }),
        // @ts-ignore
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        // @ts-ignore
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        // @ts-ignore
        rulesTitle: (__VLS_unwrap(t, {})[0]('crowns.rules.title')),
        // @ts-ignore
        tutorial: ({ name: 'crowns-tutorial' }),
    }));
    const __VLS_2 = __VLS_1({
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        title: (__VLS_unwrap(title, {})[0]),
        backTo: ({ name: 'crowns' }),
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        rulesTitle: (__VLS_unwrap(t, {})[0]('crowns.rules.title')),
        tutorial: ({ name: 'crowns-tutorial' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    const __VLS_6 = CrownsRules;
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
        game: "crowns",
    }));
    const __VLS_13 = __VLS_12({
        game: "crowns",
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
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "progress tabular" },
        });
        /** @type {__VLS_StyleScopedClasses['progress']} */ ;
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        (__VLS_unwrap(t, {})[0]('crowns.play.crownsPlaced', { placed: __VLS_unwrap(crownsPlaced, {})[0], total: game.value.puzzle.size }));
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "board-wrap" },
        });
        /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
        const __VLS_21 = CrownsBoard;
        // @ts-ignore
        const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new {}({
            // @ts-ignore
            ...{ 'onTap': {} },
            // @ts-ignore
            ...{ 'onPaint': {} },
            // @ts-ignore
            ...{ 'onStrokeEnd': {} },
            // @ts-ignore
            size: (game.value.puzzle.size),
            // @ts-ignore
            regions: (game.value.puzzle.regions),
            // @ts-ignore
            cells: (game.value.cells),
            // @ts-ignore
            wrong: (__VLS_unwrap(wrong, {})[0]),
            // @ts-ignore
            blocked: (__VLS_unwrap(blocked, {})[0]),
            // @ts-ignore
            highlight: (__VLS_unwrap(highlight, {})[0]),
            // @ts-ignore
            disabled: (status.value !== 'playing'),
            // @ts-ignore
            solved: (status.value === 'won'),
        }));
        const __VLS_23 = __VLS_22({
            ...{ 'onTap': {} },
            ...{ 'onPaint': {} },
            ...{ 'onStrokeEnd': {} },
            size: (game.value.puzzle.size),
            regions: (game.value.puzzle.regions),
            cells: (game.value.cells),
            wrong: (__VLS_unwrap(wrong, {})[0]),
            blocked: (__VLS_unwrap(blocked, {})[0]),
            highlight: (__VLS_unwrap(highlight, {})[0]),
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
            /** @type {typeof __VLS_26.paint} */
            onPaint: (onPaint),
        };
        void __VLS_28;
        const __VLS_29 = {
            /** @type {typeof __VLS_26.strokeEnd} */
            onStrokeEnd: (onStrokeEnd),
        };
        void __VLS_29;
        var __VLS_24;
        var __VLS_25;
        if (hint.value) {
            const __VLS_30 = HintPanel || HintPanel;
            // @ts-ignore
            const __VLS_31 = __VLS_asFunctionalComponent1(__VLS_30, new {}({
                // @ts-ignore
                ...{ 'onApply': {} },
                // @ts-ignore
                ...{ 'onClose': {} },
                // @ts-ignore
                title: (__VLS_unwrap(hintTitle, {})[0](hint.value)),
                // @ts-ignore
                actionLabel: (canApply.value ? (hint.value.kind === 'step' ? __VLS_unwrap(t, {})[0]('common.apply') : __VLS_unwrap(t, {})[0]('crowns.hint.fix')) : undefined),
            }));
            const __VLS_32 = __VLS_31({
                ...{ 'onApply': {} },
                ...{ 'onClose': {} },
                title: (__VLS_unwrap(hintTitle, {})[0](hint.value)),
                actionLabel: (canApply.value ? (hint.value.kind === 'step' ? __VLS_unwrap(t, {})[0]('common.apply') : __VLS_unwrap(t, {})[0]('crowns.hint.fix')) : undefined),
            }, ...__VLS_functionalComponentArgsRest(__VLS_31));
            let __VLS_35;
            const __VLS_36 = {
                /** @type {typeof __VLS_35.apply} */
                onApply: (applyCurrentHint),
            };
            void __VLS_36;
            const __VLS_37 = {
                /** @type {typeof __VLS_35.close} */
                onClose: (...[$event]) => {
                    void $event;
                    if (!!(status.value === 'loading' || !game.value))
                        throw 0;
                    if (!(hint.value))
                        throw 0;
                    return (hint.value = null);
                    // @ts-ignore
                    [status, status, status, t, t, t, t, game, game, game, game, game, crownsPlaced, wrong, blocked, highlight, hint, hint, hint, hint, hintTitle, canApply,];
                },
            };
            void __VLS_37;
            var __VLS_33;
            var __VLS_34;
            const { default: __VLS_38 } = __VLS_nonNull(__VLS_33.slots);
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
            (__VLS_unwrap(hintText, {})[0](hint.value));
            // @ts-ignore
            [hint, hintText,];
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "toolbar" },
            });
            /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
            const __VLS_39 = AppButton;
            // @ts-ignore
            const __VLS_40 = __VLS_asFunctionalComponent1(__VLS_39, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                ...{ class: "toolbar__undo" },
                // @ts-ignore
                icon: "undo",
                // @ts-ignore
                disabled: (!canUndo.value),
                // @ts-ignore
                label: (__VLS_unwrap(t, {})[0]('crowns.play.undo')),
            }));
            const __VLS_41 = __VLS_40({
                ...{ 'onClick': {} },
                ...{ class: "toolbar__undo" },
                icon: "undo",
                disabled: (!canUndo.value),
                label: (__VLS_unwrap(t, {})[0]('crowns.play.undo')),
            }, ...__VLS_functionalComponentArgsRest(__VLS_40));
            let __VLS_44;
            const __VLS_45 = {
                /** @type {typeof __VLS_44.click} */
                onClick: (undo),
            };
            void __VLS_45;
            /** @type {__VLS_StyleScopedClasses['toolbar__undo']} */ ;
            var __VLS_42;
            var __VLS_43;
            if (!instant.value) {
                const __VLS_46 = AppButton;
                // @ts-ignore
                const __VLS_47 = __VLS_asFunctionalComponent1(__VLS_46, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    ...{ class: "toolbar__undo" },
                    // @ts-ignore
                    icon: "inspect",
                    // @ts-ignore
                    disabled: (status.value !== 'playing'),
                    // @ts-ignore
                    label: (__VLS_unwrap(t, {})[0]('common.check')),
                }));
                const __VLS_48 = __VLS_47({
                    ...{ 'onClick': {} },
                    ...{ class: "toolbar__undo" },
                    icon: "inspect",
                    disabled: (status.value !== 'playing'),
                    label: (__VLS_unwrap(t, {})[0]('common.check')),
                }, ...__VLS_functionalComponentArgsRest(__VLS_47));
                let __VLS_51;
                const __VLS_52 = {
                    /** @type {typeof __VLS_51.click} */
                    onClick: (check),
                };
                void __VLS_52;
                /** @type {__VLS_StyleScopedClasses['toolbar__undo']} */ ;
                var __VLS_49;
                var __VLS_50;
            }
            const __VLS_53 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_54 = __VLS_asFunctionalComponent1(__VLS_53, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                icon: "hint",
                // @ts-ignore
                disabled: (status.value !== 'playing'),
            }));
            const __VLS_55 = __VLS_54({
                ...{ 'onClick': {} },
                icon: "hint",
                disabled: (status.value !== 'playing'),
            }, ...__VLS_functionalComponentArgsRest(__VLS_54));
            let __VLS_58;
            const __VLS_59 = {
                /** @type {typeof __VLS_58.click} */
                onClick: (requestHint),
            };
            void __VLS_59;
            var __VLS_56;
            var __VLS_57;
            const { default: __VLS_60 } = __VLS_nonNull(__VLS_56.slots);
            (__VLS_unwrap(t, {})[0]('common.hint'));
            // @ts-ignore
            [status, status, t, t, t, canUndo, instant,];
            const __VLS_61 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_62 = __VLS_asFunctionalComponent1(__VLS_61, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                icon: "eraser",
                // @ts-ignore
                disabled: (status.value !== 'playing'),
            }));
            const __VLS_63 = __VLS_62({
                ...{ 'onClick': {} },
                icon: "eraser",
                disabled: (status.value !== 'playing'),
            }, ...__VLS_functionalComponentArgsRest(__VLS_62));
            let __VLS_66;
            const __VLS_67 = {
                /** @type {typeof __VLS_66.click} */
                onClick: (...[$event]) => {
                    void $event;
                    if (!!(status.value === 'loading' || !game.value))
                        throw 0;
                    if (!!(hint.value))
                        throw 0;
                    return (confirmClear.value = true);
                    // @ts-ignore
                    [status, confirmClear,];
                },
            };
            void __VLS_67;
            var __VLS_64;
            var __VLS_65;
            const { default: __VLS_68 } = __VLS_nonNull(__VLS_64.slots);
            (__VLS_unwrap(t, {})[0]('crowns.play.clear'));
            // @ts-ignore
            [t,];
        }
    }
    const __VLS_69 = ConfirmDialog;
    // @ts-ignore
    const __VLS_70 = __VLS_asFunctionalComponent1(__VLS_69, new {}({
        // @ts-ignore
        ...{ 'onConfirm': {} },
        // @ts-ignore
        ...{ 'onCancel': {} },
        // @ts-ignore
        open: (confirmClear.value),
        // @ts-ignore
        message: (__VLS_unwrap(t, {})[0]('crowns.play.clearConfirm')),
        // @ts-ignore
        confirmLabel: (__VLS_unwrap(t, {})[0]('crowns.play.clear')),
        // @ts-ignore
        danger: true,
    }));
    const __VLS_71 = __VLS_70({
        ...{ 'onConfirm': {} },
        ...{ 'onCancel': {} },
        open: (confirmClear.value),
        message: (__VLS_unwrap(t, {})[0]('crowns.play.clearConfirm')),
        confirmLabel: (__VLS_unwrap(t, {})[0]('crowns.play.clear')),
        danger: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_70));
    let __VLS_74;
    const __VLS_75 = {
        /** @type {typeof __VLS_74.confirm} */
        onConfirm: (clearBoard),
    };
    void __VLS_75;
    const __VLS_76 = {
        /** @type {typeof __VLS_74.cancel} */
        onCancel: (...[$event]) => {
            void $event;
            return (confirmClear.value = false);
            // @ts-ignore
            [t, t, confirmClear, confirmClear,];
        },
    };
    void __VLS_76;
    var __VLS_72;
    var __VLS_73;
    const __VLS_77 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_78 = __VLS_asFunctionalComponent1(__VLS_77, new {}({
        // @ts-ignore
        onMenu: (session.value.goToMenu),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('crowns.play.toMenu')),
        // @ts-ignore
        onHome: (session.value.goHome),
        // @ts-ignore
        open: (__VLS_unwrap(showResult, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.solved')),
        // @ts-ignore
        share: (result.value && game.value ? { game: 'crowns', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
        // @ts-ignore
        subtitle: (__VLS_unwrap(t, {})[0]('crowns.play.solvedText')),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }));
    const __VLS_79 = __VLS_78({
        onMenu: (session.value.goToMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('crowns.play.toMenu')),
        onHome: (session.value.goHome),
        open: (__VLS_unwrap(showResult, {})[0]),
        title: (__VLS_unwrap(t, {})[0]('common.solved')),
        share: (result.value && game.value ? { game: 'crowns', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
        subtitle: (__VLS_unwrap(t, {})[0]('crowns.play.solvedText')),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }, ...__VLS_functionalComponentArgsRest(__VLS_78));
    var __VLS_80;
    const { default: __VLS_82 } = __VLS_nonNull(__VLS_80.slots);
    {
        const { actions: __VLS_83 } = __VLS_nonNull(__VLS_80.slots);
        const __VLS_84 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_85 = __VLS_asFunctionalComponent1(__VLS_84, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            block: true,
        }));
        const __VLS_86 = __VLS_85({
            ...{ 'onClick': {} },
            variant: "primary",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_85));
        let __VLS_89;
        const __VLS_90 = {
            /** @type {typeof __VLS_89.click} */
            onClick: (session.value.playAgain),
        };
        void __VLS_90;
        var __VLS_87;
        var __VLS_88;
        const { default: __VLS_91 } = __VLS_nonNull(__VLS_87.slots);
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
