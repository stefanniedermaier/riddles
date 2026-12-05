/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref } from 'vue';
import { dropLastStep, pushStep, rawHistory } from '@/core/history';
import AppButton from '@/components/AppButton.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import LoadingOverlay from '@/components/LoadingOverlay.vue';
import PlayBar from '@/components/PlayBar.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import { formatDuration } from '@/core/format';
import { t } from '@/core/i18n';
import { randomSeed } from '@/core/rng';
import { showToast } from '@/core/toast';
import { usePuzzleSession } from '@/core/usePuzzleSession';
import { descriptor, DIFFICULTIES, saveSlot, sizeLabel } from './index';
import { generatePuzzle } from './logic/generator';
import { colors, getHint, isSolved } from './logic/rules';
import { sourcesOf } from './logic/types';
import PipesBoard from './PipesBoard.vue';
import PipesRules from './PipesRules.vue';
const { defineProps, } = {};
const highlight = ref(null);
function fresh(puzzle) {
    return { puzzle, turns: [...puzzle.scramble], locked: [], moves: 0, elapsedMs: 0, hintsUsed: 0, undo: [] };
}
const props = defineProps();
const session = usePuzzleSession({
    gameId: 'pipes',
    slot: saveSlot,
    variants: DIFFICULTIES,
    newGame: () => props.newGame,
    seed: () => props.seed,
    seedOf: (save) => save.puzzle.seed,
    version: descriptor.seeded?.version,
    variantOf: (save) => save.puzzle.difficulty,
    create: (difficulty, seed) => fresh(generatePuzzle(difficulty, seed ?? randomSeed())),
    onShow: () => (highlight.value = null),
    onUndo: () => undo(),
});
const { status, game, stopwatch, result, showResult, showRules, markStarted, persist, saveProgress } = session;
const water = computed(() => (game.value ? colors(game.value.puzzle, game.value.turns) : []));
const sources = computed(() => (game.value ? sourcesOf(game.value.puzzle) : []));
const lockedSet = computed(() => new Set(game.value?.locked ?? []));
const waterPercent = computed(() => water.value.length ? Math.round((water.value.filter((c) => c >= 0).length / water.value.length) * 100) : 0);
const levelLabel = computed(() => game.value
    ? t('common.variantLabel', {
        difficulty: t(`difficulty.${game.value.puzzle.difficulty}`),
        size: sizeLabel(game.value.puzzle.difficulty),
    })
    : '');
// --- Playing -----------------------------------------------------------------------
function onRotate(cell) {
    const g = game.value;
    if (!g || status.value !== 'playing')
        return;
    if (lockedSet.value.has(cell)) {
        showToast(t('pipes.play.locked'));
        return;
    }
    markStarted();
    highlight.value = null;
    g.turns = g.turns.map((turn, c) => (c === cell ? (turn + 1) % 4 : turn));
    g.undo = pushStep(g.undo, cell, Infinity);
    g.moves += 1;
    afterChange(g);
}
function onLock(cell) {
    const g = game.value;
    if (!g || status.value !== 'playing')
        return;
    g.locked = lockedSet.value.has(cell) ? g.locked.filter((c) => c !== cell) : [...g.locked, cell];
    saveProgress();
}
const canUndo = computed(() => status.value === 'playing' && (game.value?.undo.length ?? 0) > 0);
function undo() {
    const g = game.value;
    if (!g || !canUndo.value)
        return;
    const cell = g.undo[g.undo.length - 1];
    g.undo = dropLastStep(g.undo);
    g.turns = g.turns.map((turn, c) => (c === cell ? (turn + 3) % 4 : turn));
    g.locked = g.locked.filter((c) => c !== cell);
    g.moves = Math.max(0, g.moves - 1);
    highlight.value = null;
    persist();
}
function afterChange(g) {
    if (isSolved(g.puzzle, g.turns)) {
        highlight.value = null;
        session.win();
    }
    else {
        persist();
    }
}
// --- Hints -----------------------------------------------------------------------------
function requestHint() {
    const g = game.value;
    if (!g || status.value !== 'playing')
        return;
    const hint = getHint(g.puzzle, g.turns, g.locked);
    if (hint.kind === 'none') {
        showToast(t('pipes.play.noHint'));
        return;
    }
    markStarted();
    g.hintsUsed += 1;
    highlight.value = hint.cell;
    if (hint.kind === 'unlock') {
        g.locked = g.locked.filter((c) => c !== hint.cell);
        showToast(t('pipes.play.hintUnlock'));
        persist();
        return;
    }
    // Turns of different tiles are independent, so dropping this tile's undo steps keeps the
    // rest of the history valid.
    g.turns = g.turns.map((turn, c) => (c === hint.cell ? 0 : turn));
    g.undo = rawHistory(g.undo.filter((c) => c !== hint.cell));
    g.locked = [...g.locked.filter((c) => c !== hint.cell), hint.cell];
    g.moves += 1;
    showToast(t('pipes.play.hintTurn'));
    afterChange(g);
}
// --- Restart -------------------------------------------------------------------------
const confirmRestart = ref(false);
function confirmedRestart() {
    confirmRestart.value = false;
    if (game.value)
        session.restart(fresh(game.value.puzzle));
}
// --- Result ----------------------------------------------------------------------------
const resultRows = computed(() => {
    const g = game.value;
    if (!g || !result.value)
        return [];
    return [
        { label: t('common.difficulty'), value: t(`difficulty.${g.puzzle.difficulty}`) },
        { label: t('common.size'), value: sizeLabel(g.puzzle.difficulty) },
        { label: t('common.time'), value: formatDuration(result.value.timeMs), highlight: result.value.newBest },
        { label: t('pipes.play.moves'), value: String(g.moves) },
        { label: t('common.hints'), value: String(g.hintsUsed) },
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
const __VLS_dotValueBindings = () => ({
    status: {},
    stopwatch: {},
    game: {},
    canUndo: {},
    confirmRestart: {},
    session: {},
    result: {},
});
const __VLS_template = () => {
    const { status, stopwatch, game, canUndo, confirmRestart, session, result } = __VLS_dotValueBindings();
    void {};
    const __VLS_0 = PlayBar || PlayBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('pipes.name')),
        // @ts-ignore
        backTo: "/pipes",
        // @ts-ignore
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        // @ts-ignore
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        // @ts-ignore
        rulesTitle: (__VLS_unwrap(t, {})[0]('pipes.rules.title')),
        // @ts-ignore
        tutorial: ({ name: 'pipes-tutorial' }),
    }));
    const __VLS_2 = __VLS_1({
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        title: (__VLS_unwrap(t, {})[0]('pipes.name')),
        backTo: "/pipes",
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        rulesTitle: (__VLS_unwrap(t, {})[0]('pipes.rules.title')),
        tutorial: ({ name: 'pipes-tutorial' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    const __VLS_6 = PipesRules;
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
        game: "pipes",
    }));
    const __VLS_13 = __VLS_12({
        game: "pipes",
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
        });
        /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__label" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
        (__VLS_unwrap(t, {})[0]('pipes.play.moves'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__value" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
        (game.value.moves);
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "hud__item" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__label" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
        (__VLS_unwrap(t, {})[0]('pipes.play.connected'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__value" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
        (__VLS_unwrap(waterPercent, {})[0]);
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "board-wrap" },
            ...{ style: ({ '--ratio': game.value.puzzle.width / game.value.puzzle.height, '--cols': game.value.puzzle.width }) },
        });
        /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
        const __VLS_21 = PipesBoard;
        // @ts-ignore
        const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new {}({
            // @ts-ignore
            ...{ 'onRotate': {} },
            // @ts-ignore
            ...{ 'onLock': {} },
            // @ts-ignore
            width: (game.value.puzzle.width),
            // @ts-ignore
            height: (game.value.puzzle.height),
            // @ts-ignore
            sources: (__VLS_unwrap(sources, {})[0]),
            // @ts-ignore
            solution: (game.value.puzzle.solution),
            // @ts-ignore
            turns: (game.value.turns),
            // @ts-ignore
            locked: (__VLS_unwrap(lockedSet, {})[0]),
            // @ts-ignore
            water: (__VLS_unwrap(water, {})[0]),
            // @ts-ignore
            highlight: (__VLS_unwrap(highlight, {})[0]),
            // @ts-ignore
            disabled: (status.value !== 'playing'),
            // @ts-ignore
            solved: (status.value === 'won'),
        }));
        const __VLS_23 = __VLS_22({
            ...{ 'onRotate': {} },
            ...{ 'onLock': {} },
            width: (game.value.puzzle.width),
            height: (game.value.puzzle.height),
            sources: (__VLS_unwrap(sources, {})[0]),
            solution: (game.value.puzzle.solution),
            turns: (game.value.turns),
            locked: (__VLS_unwrap(lockedSet, {})[0]),
            water: (__VLS_unwrap(water, {})[0]),
            highlight: (__VLS_unwrap(highlight, {})[0]),
            disabled: (status.value !== 'playing'),
            solved: (status.value === 'won'),
        }, ...__VLS_functionalComponentArgsRest(__VLS_22));
        let __VLS_26;
        const __VLS_27 = {
            /** @type {typeof __VLS_26.rotate} */
            onRotate: (onRotate),
        };
        void __VLS_27;
        const __VLS_28 = {
            /** @type {typeof __VLS_26.lock} */
            onLock: (onLock),
        };
        void __VLS_28;
        var __VLS_24;
        var __VLS_25;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "toolbar" },
        });
        /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
        const __VLS_29 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_30 = __VLS_asFunctionalComponent1(__VLS_29, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            icon: "undo",
            // @ts-ignore
            disabled: (!canUndo.value),
        }));
        const __VLS_31 = __VLS_30({
            ...{ 'onClick': {} },
            icon: "undo",
            disabled: (!canUndo.value),
        }, ...__VLS_functionalComponentArgsRest(__VLS_30));
        let __VLS_34;
        const __VLS_35 = {
            /** @type {typeof __VLS_34.click} */
            onClick: (undo),
        };
        void __VLS_35;
        var __VLS_32;
        var __VLS_33;
        const { default: __VLS_36 } = __VLS_nonNull(__VLS_32.slots);
        (__VLS_unwrap(t, {})[0]('pipes.play.undo'));
        // @ts-ignore
        [t, t, t, t, t, status, status, status, game, game, game, game, game, game, game, game, game, levelLabel, waterPercent, sources, lockedSet, water, highlight, canUndo,];
        const __VLS_37 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_38 = __VLS_asFunctionalComponent1(__VLS_37, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            icon: "hint",
            // @ts-ignore
            disabled: (status.value !== 'playing'),
        }));
        const __VLS_39 = __VLS_38({
            ...{ 'onClick': {} },
            icon: "hint",
            disabled: (status.value !== 'playing'),
        }, ...__VLS_functionalComponentArgsRest(__VLS_38));
        let __VLS_42;
        const __VLS_43 = {
            /** @type {typeof __VLS_42.click} */
            onClick: (requestHint),
        };
        void __VLS_43;
        var __VLS_40;
        var __VLS_41;
        const { default: __VLS_44 } = __VLS_nonNull(__VLS_40.slots);
        (__VLS_unwrap(t, {})[0]('common.hint'));
        // @ts-ignore
        [t, status,];
        const __VLS_45 = AppButton;
        // @ts-ignore
        const __VLS_46 = __VLS_asFunctionalComponent1(__VLS_45, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            ...{ class: "toolbar__icon" },
            // @ts-ignore
            icon: "restart",
            // @ts-ignore
            disabled: (status.value !== 'playing'),
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0]('pipes.play.restart')),
        }));
        const __VLS_47 = __VLS_46({
            ...{ 'onClick': {} },
            ...{ class: "toolbar__icon" },
            icon: "restart",
            disabled: (status.value !== 'playing'),
            label: (__VLS_unwrap(t, {})[0]('pipes.play.restart')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_46));
        let __VLS_50;
        const __VLS_51 = {
            /** @type {typeof __VLS_50.click} */
            onClick: (...[$event]) => {
                void $event;
                if (!!(status.value === 'loading' || !game.value))
                    throw 0;
                return (confirmRestart.value = true);
                // @ts-ignore
                [t, status, confirmRestart,];
            },
        };
        void __VLS_51;
        /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
        var __VLS_48;
        var __VLS_49;
    }
    const __VLS_52 = ConfirmDialog;
    // @ts-ignore
    const __VLS_53 = __VLS_asFunctionalComponent1(__VLS_52, new {}({
        // @ts-ignore
        ...{ 'onConfirm': {} },
        // @ts-ignore
        ...{ 'onCancel': {} },
        // @ts-ignore
        open: (confirmRestart.value),
        // @ts-ignore
        message: (__VLS_unwrap(t, {})[0]('pipes.play.restartConfirm')),
        // @ts-ignore
        confirmLabel: (__VLS_unwrap(t, {})[0]('pipes.play.restart')),
        // @ts-ignore
        danger: true,
    }));
    const __VLS_54 = __VLS_53({
        ...{ 'onConfirm': {} },
        ...{ 'onCancel': {} },
        open: (confirmRestart.value),
        message: (__VLS_unwrap(t, {})[0]('pipes.play.restartConfirm')),
        confirmLabel: (__VLS_unwrap(t, {})[0]('pipes.play.restart')),
        danger: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_53));
    let __VLS_57;
    const __VLS_58 = {
        /** @type {typeof __VLS_57.confirm} */
        onConfirm: (confirmedRestart),
    };
    void __VLS_58;
    const __VLS_59 = {
        /** @type {typeof __VLS_57.cancel} */
        onCancel: (...[$event]) => {
            void $event;
            return (confirmRestart.value = false);
            // @ts-ignore
            [t, t, confirmRestart, confirmRestart,];
        },
    };
    void __VLS_59;
    var __VLS_55;
    var __VLS_56;
    const __VLS_60 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_61 = __VLS_asFunctionalComponent1(__VLS_60, new {}({
        // @ts-ignore
        onMenu: (session.value.goToMenu),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('pipes.play.toMenu')),
        // @ts-ignore
        onHome: (session.value.goHome),
        // @ts-ignore
        open: (__VLS_unwrap(showResult, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.solved')),
        // @ts-ignore
        share: (result.value && game.value ? { game: 'pipes', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
        // @ts-ignore
        subtitle: (__VLS_unwrap(t, {})[0]('pipes.result.solvedText')),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }));
    const __VLS_62 = __VLS_61({
        onMenu: (session.value.goToMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('pipes.play.toMenu')),
        onHome: (session.value.goHome),
        open: (__VLS_unwrap(showResult, {})[0]),
        title: (__VLS_unwrap(t, {})[0]('common.solved')),
        share: (result.value && game.value ? { game: 'pipes', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
        subtitle: (__VLS_unwrap(t, {})[0]('pipes.result.solvedText')),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }, ...__VLS_functionalComponentArgsRest(__VLS_61));
    var __VLS_63;
    const { default: __VLS_65 } = __VLS_nonNull(__VLS_63.slots);
    {
        const { actions: __VLS_66 } = __VLS_nonNull(__VLS_63.slots);
        const __VLS_67 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_68 = __VLS_asFunctionalComponent1(__VLS_67, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            block: true,
        }));
        const __VLS_69 = __VLS_68({
            ...{ 'onClick': {} },
            variant: "primary",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_68));
        let __VLS_72;
        const __VLS_73 = {
            /** @type {typeof __VLS_72.click} */
            onClick: (session.value.playAgain),
        };
        void __VLS_73;
        var __VLS_70;
        var __VLS_71;
        const { default: __VLS_74 } = __VLS_nonNull(__VLS_70.slots);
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
