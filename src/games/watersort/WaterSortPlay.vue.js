/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref } from 'vue';
import { dropLastStep, pushStep } from '@/core/history';
import AppButton from '@/components/AppButton.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import PlayBar from '@/components/PlayBar.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import { formatDuration } from '@/core/format';
import { t } from '@/core/i18n';
import { randomSeed } from '@/core/rng';
import { showToast } from '@/core/toast';
import { usePuzzleSession } from '@/core/usePuzzleSession';
import { descriptor, DIFFICULTIES, saveSlot, sizeLabel } from './index';
import { generatePuzzle } from './logic/generator';
import { isComplete, isSolved, pour, unpour } from './logic/rules';
import { solve } from './logic/solver';
import WaterSortBoard from './WaterSortBoard.vue';
import WaterSortRules from './WaterSortRules.vue';
const { defineProps, } = {};
const selected = ref(null);
const hint = ref(null);
/**
 * The rest of the solution the last hint came from. Following hints walks along it, so hints
 * always lead to the goal; any other move drops it.
 */
let hintPlan = [];
const poured = ref(null);
const refused = ref(null);
let animationKey = 0;
function fresh(puzzle) {
    return { puzzle, tubes: puzzle.tubes.map((tube) => [...tube]), history: [], moves: 0, elapsedMs: 0, hintsUsed: 0 };
}
const props = defineProps();
const session = usePuzzleSession({
    gameId: 'watersort',
    slot: saveSlot,
    variants: DIFFICULTIES,
    newGame: () => props.newGame,
    seed: () => props.seed,
    seedOf: (save) => save.puzzle.seed,
    version: descriptor.seeded?.version,
    variantOf: (save) => save.puzzle.difficulty,
    create: (difficulty, seed) => fresh(generatePuzzle(difficulty, seed ?? randomSeed())),
    onShow: () => {
        selected.value = null;
        hint.value = null;
        hintPlan = [];
        poured.value = null;
        refused.value = null;
    },
    onUndo: () => undo(),
    // Let the last pour finish (and the cork pop on) before the dialog opens.
    resultDelayMs: 2200,
});
const { status, game, stopwatch, result, showResult, showRules, markStarted, persist, saveProgress } = session;
const sorted = computed(() => game.value?.tubes.filter(isComplete).length ?? 0);
const levelLabel = computed(() => game.value
    ? t('common.variantLabel', {
        difficulty: t(`difficulty.${game.value.puzzle.difficulty}`),
        size: sizeLabel(game.value.puzzle.difficulty),
    })
    : '');
// --- Playing -----------------------------------------------------------------------
function doPour(g, from, to) {
    const step = pour(g.tubes, { from, to });
    if (!step)
        return false;
    markStarted();
    g.tubes = step.tubes;
    g.history = pushStep(g.history, step.move, Infinity);
    g.moves += 1;
    const followsPlan = hintPlan[0]?.from === from && hintPlan[0]?.to === to;
    hintPlan = followsPlan ? hintPlan.slice(1) : [];
    hint.value = null;
    selected.value = null;
    poured.value = { from, to, amount: step.move.amount, key: ++animationKey };
    if (isSolved(g.tubes))
        session.win();
    else
        persist();
    return true;
}
function onSelect(tube) {
    const g = game.value;
    if (!g || status.value !== 'playing')
        return;
    const from = selected.value;
    if (from === null) {
        if (g.tubes[tube].length > 0)
            selected.value = tube;
        return;
    }
    if (from === tube) {
        selected.value = null;
        return;
    }
    if (doPour(g, from, tube))
        return;
    if (g.tubes[tube].length > 0 && g.tubes[tube].length < 4 && !isComplete(g.tubes[tube])) {
        // Not allowed onto this tube – but the player probably wants to pick it up instead.
        selected.value = tube;
        return;
    }
    refused.value = { tube, key: ++animationKey };
    showToast(t('watersort.play.notAllowed'));
}
const canUndo = computed(() => status.value === 'playing' && (game.value?.history.length ?? 0) > 0);
function undo() {
    const g = game.value;
    if (!g || !canUndo.value)
        return;
    const last = g.history[g.history.length - 1];
    g.tubes = unpour(g.tubes, last);
    g.history = dropLastStep(g.history);
    g.moves += 1;
    selected.value = null;
    hint.value = null;
    hintPlan = [];
    poured.value = { to: last.from, amount: last.amount, key: ++animationKey };
    persist();
}
// --- Hints -----------------------------------------------------------------------------
function requestHint() {
    const g = game.value;
    if (!g || status.value !== 'playing')
        return;
    selected.value = null;
    const moves = hintPlan.length ? hintPlan : solve(g.tubes);
    hintPlan = moves ?? [];
    g.hintsUsed += 1;
    if (!moves || moves.length === 0) {
        hint.value = null;
        showToast(t('watersort.play.deadEnd'));
    }
    else {
        hint.value = moves[0];
    }
    saveProgress();
}
function applyHint() {
    const g = game.value;
    const h = hint.value;
    if (!g || !h)
        return;
    doPour(g, h.from, h.to);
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
        { label: t('watersort.play.moves'), value: String(g.moves) },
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
    hint: {},
    waterSortSettings: {},
    canUndo: {},
    confirmRestart: {},
    session: {},
    result: {},
});
const __VLS_template = () => {
    const { status, stopwatch, game, hint, waterSortSettings, canUndo, confirmRestart, session, result } = __VLS_dotValueBindings();
    void {};
    const __VLS_0 = PlayBar || PlayBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('watersort.name')),
        // @ts-ignore
        backTo: "/watersort",
        // @ts-ignore
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        // @ts-ignore
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        // @ts-ignore
        rulesTitle: (__VLS_unwrap(t, {})[0]('watersort.rules.title')),
        // @ts-ignore
        tutorial: ({ name: 'watersort-tutorial' }),
    }));
    const __VLS_2 = __VLS_1({
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        title: (__VLS_unwrap(t, {})[0]('watersort.name')),
        backTo: "/watersort",
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        rulesTitle: (__VLS_unwrap(t, {})[0]('watersort.rules.title')),
        tutorial: ({ name: 'watersort-tutorial' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    const __VLS_6 = WaterSortRules;
    // @ts-ignore
    const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new {}({}));
    const __VLS_8 = __VLS_7({}, ...__VLS_functionalComponentArgsRest(__VLS_7));
    // @ts-ignore
    [showRules, t, t, t, status, stopwatch,];
    if (game.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
            ...{ class: "puzzle-play" },
        });
        /** @type {__VLS_StyleScopedClasses['puzzle-play']} */ ;
        const __VLS_11 = GameBackdrop;
        // @ts-ignore
        const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new {}({
            // @ts-ignore
            game: "watersort",
        }));
        const __VLS_13 = __VLS_12({
            game: "watersort",
        }, ...__VLS_functionalComponentArgsRest(__VLS_12));
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "info" },
            'aria-live': "polite",
        });
        /** @type {__VLS_StyleScopedClasses['info']} */ ;
        if (hint.value) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "info__hint" },
            });
            /** @type {__VLS_StyleScopedClasses['info__hint']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
            (__VLS_unwrap(t, {})[0]('watersort.play.hint'));
            (__VLS_unwrap(t, {})[0]('watersort.play.hintMove', { from: hint.value.from + 1, to: hint.value.to + 1 }));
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
            (__VLS_unwrap(t, {})[0]('watersort.play.moves'));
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
            (__VLS_unwrap(t, {})[0]('watersort.play.sorted'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "hud__value" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
            (__VLS_unwrap(sorted, {})[0]);
            (game.value.puzzle.colors);
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "board-wrap" },
        });
        /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
        const __VLS_16 = WaterSortBoard;
        // @ts-ignore
        const __VLS_17 = __VLS_asFunctionalComponent1(__VLS_16, new {}({
            // @ts-ignore
            ...{ 'onSelect': {} },
            // @ts-ignore
            tubes: (game.value.tubes),
            // @ts-ignore
            selected: (__VLS_unwrap(selected, {})[0]),
            // @ts-ignore
            hint: (hint.value),
            // @ts-ignore
            poured: (__VLS_unwrap(poured, {})[0]),
            // @ts-ignore
            refused: (__VLS_unwrap(refused, {})[0]),
            // @ts-ignore
            symbols: (waterSortSettings.value.showSymbols),
            // @ts-ignore
            disabled: (status.value !== 'playing'),
        }));
        const __VLS_18 = __VLS_17({
            ...{ 'onSelect': {} },
            tubes: (game.value.tubes),
            selected: (__VLS_unwrap(selected, {})[0]),
            hint: (hint.value),
            poured: (__VLS_unwrap(poured, {})[0]),
            refused: (__VLS_unwrap(refused, {})[0]),
            symbols: (waterSortSettings.value.showSymbols),
            disabled: (status.value !== 'playing'),
        }, ...__VLS_functionalComponentArgsRest(__VLS_17));
        let __VLS_21;
        const __VLS_22 = {
            /** @type {typeof __VLS_21.select} */
            onSelect: (onSelect),
        };
        void __VLS_22;
        var __VLS_19;
        var __VLS_20;
        if (hint.value) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "toolbar" },
            });
            /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
            const __VLS_23 = AppButton;
            // @ts-ignore
            const __VLS_24 = __VLS_asFunctionalComponent1(__VLS_23, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                ...{ class: "toolbar__icon" },
                // @ts-ignore
                icon: "close",
                // @ts-ignore
                label: (__VLS_unwrap(t, {})[0]('common.close')),
            }));
            const __VLS_25 = __VLS_24({
                ...{ 'onClick': {} },
                ...{ class: "toolbar__icon" },
                icon: "close",
                label: (__VLS_unwrap(t, {})[0]('common.close')),
            }, ...__VLS_functionalComponentArgsRest(__VLS_24));
            let __VLS_28;
            const __VLS_29 = {
                /** @type {typeof __VLS_28.click} */
                onClick: (...[$event]) => {
                    void $event;
                    if (!(game.value))
                        throw 0;
                    if (!(hint.value))
                        throw 0;
                    return (hint.value = null);
                    // @ts-ignore
                    [t, t, t, t, t, t, status, game, game, game, game, hint, hint, hint, hint, hint, hint, levelLabel, sorted, selected, poured, refused, waterSortSettings,];
                },
            };
            void __VLS_29;
            /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
            var __VLS_26;
            var __VLS_27;
            const __VLS_30 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_31 = __VLS_asFunctionalComponent1(__VLS_30, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                variant: "primary",
            }));
            const __VLS_32 = __VLS_31({
                ...{ 'onClick': {} },
                variant: "primary",
            }, ...__VLS_functionalComponentArgsRest(__VLS_31));
            let __VLS_35;
            const __VLS_36 = {
                /** @type {typeof __VLS_35.click} */
                onClick: (applyHint),
            };
            void __VLS_36;
            var __VLS_33;
            var __VLS_34;
            const { default: __VLS_37 } = __VLS_nonNull(__VLS_33.slots);
            (__VLS_unwrap(t, {})[0]('common.apply'));
            // @ts-ignore
            [t,];
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "toolbar" },
            });
            /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
            const __VLS_38 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_39 = __VLS_asFunctionalComponent1(__VLS_38, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                icon: "undo",
                // @ts-ignore
                disabled: (!canUndo.value),
            }));
            const __VLS_40 = __VLS_39({
                ...{ 'onClick': {} },
                icon: "undo",
                disabled: (!canUndo.value),
            }, ...__VLS_functionalComponentArgsRest(__VLS_39));
            let __VLS_43;
            const __VLS_44 = {
                /** @type {typeof __VLS_43.click} */
                onClick: (undo),
            };
            void __VLS_44;
            var __VLS_41;
            var __VLS_42;
            const { default: __VLS_45 } = __VLS_nonNull(__VLS_41.slots);
            (__VLS_unwrap(t, {})[0]('watersort.play.undo'));
            // @ts-ignore
            [t, canUndo,];
            const __VLS_46 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_47 = __VLS_asFunctionalComponent1(__VLS_46, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                icon: "hint",
                // @ts-ignore
                disabled: (status.value !== 'playing'),
            }));
            const __VLS_48 = __VLS_47({
                ...{ 'onClick': {} },
                icon: "hint",
                disabled: (status.value !== 'playing'),
            }, ...__VLS_functionalComponentArgsRest(__VLS_47));
            let __VLS_51;
            const __VLS_52 = {
                /** @type {typeof __VLS_51.click} */
                onClick: (requestHint),
            };
            void __VLS_52;
            var __VLS_49;
            var __VLS_50;
            const { default: __VLS_53 } = __VLS_nonNull(__VLS_49.slots);
            (__VLS_unwrap(t, {})[0]('common.hint'));
            // @ts-ignore
            [t, status,];
            const __VLS_54 = AppButton;
            // @ts-ignore
            const __VLS_55 = __VLS_asFunctionalComponent1(__VLS_54, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                ...{ class: "toolbar__icon" },
                // @ts-ignore
                icon: "restart",
                // @ts-ignore
                disabled: (status.value !== 'playing'),
                // @ts-ignore
                label: (__VLS_unwrap(t, {})[0]('watersort.play.restart')),
            }));
            const __VLS_56 = __VLS_55({
                ...{ 'onClick': {} },
                ...{ class: "toolbar__icon" },
                icon: "restart",
                disabled: (status.value !== 'playing'),
                label: (__VLS_unwrap(t, {})[0]('watersort.play.restart')),
            }, ...__VLS_functionalComponentArgsRest(__VLS_55));
            let __VLS_59;
            const __VLS_60 = {
                /** @type {typeof __VLS_59.click} */
                onClick: (...[$event]) => {
                    void $event;
                    if (!(game.value))
                        throw 0;
                    if (!!(hint.value))
                        throw 0;
                    return (confirmRestart.value = true);
                    // @ts-ignore
                    [t, status, confirmRestart,];
                },
            };
            void __VLS_60;
            /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
            var __VLS_57;
            var __VLS_58;
        }
    }
    const __VLS_61 = ConfirmDialog;
    // @ts-ignore
    const __VLS_62 = __VLS_asFunctionalComponent1(__VLS_61, new {}({
        // @ts-ignore
        ...{ 'onConfirm': {} },
        // @ts-ignore
        ...{ 'onCancel': {} },
        // @ts-ignore
        open: (confirmRestart.value),
        // @ts-ignore
        message: (__VLS_unwrap(t, {})[0]('watersort.play.restartConfirm')),
        // @ts-ignore
        confirmLabel: (__VLS_unwrap(t, {})[0]('watersort.play.restart')),
        // @ts-ignore
        danger: true,
    }));
    const __VLS_63 = __VLS_62({
        ...{ 'onConfirm': {} },
        ...{ 'onCancel': {} },
        open: (confirmRestart.value),
        message: (__VLS_unwrap(t, {})[0]('watersort.play.restartConfirm')),
        confirmLabel: (__VLS_unwrap(t, {})[0]('watersort.play.restart')),
        danger: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_62));
    let __VLS_66;
    const __VLS_67 = {
        /** @type {typeof __VLS_66.confirm} */
        onConfirm: (confirmedRestart),
    };
    void __VLS_67;
    const __VLS_68 = {
        /** @type {typeof __VLS_66.cancel} */
        onCancel: (...[$event]) => {
            void $event;
            return (confirmRestart.value = false);
            // @ts-ignore
            [t, t, confirmRestart, confirmRestart,];
        },
    };
    void __VLS_68;
    var __VLS_64;
    var __VLS_65;
    const __VLS_69 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_70 = __VLS_asFunctionalComponent1(__VLS_69, new {}({
        // @ts-ignore
        onMenu: (session.value.goToMenu),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('watersort.play.toMenu')),
        // @ts-ignore
        onHome: (session.value.goHome),
        // @ts-ignore
        open: (__VLS_unwrap(showResult, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.solved')),
        // @ts-ignore
        share: (result.value && game.value ? { game: 'watersort', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
        // @ts-ignore
        subtitle: (__VLS_unwrap(t, {})[0]('watersort.result.solvedText')),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }));
    const __VLS_71 = __VLS_70({
        onMenu: (session.value.goToMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('watersort.play.toMenu')),
        onHome: (session.value.goHome),
        open: (__VLS_unwrap(showResult, {})[0]),
        title: (__VLS_unwrap(t, {})[0]('common.solved')),
        share: (result.value && game.value ? { game: 'watersort', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
        subtitle: (__VLS_unwrap(t, {})[0]('watersort.result.solvedText')),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }, ...__VLS_functionalComponentArgsRest(__VLS_70));
    var __VLS_72;
    const { default: __VLS_74 } = __VLS_nonNull(__VLS_72.slots);
    {
        const { actions: __VLS_75 } = __VLS_nonNull(__VLS_72.slots);
        const __VLS_76 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_77 = __VLS_asFunctionalComponent1(__VLS_76, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            block: true,
        }));
        const __VLS_78 = __VLS_77({
            ...{ 'onClick': {} },
            variant: "primary",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_77));
        let __VLS_81;
        const __VLS_82 = {
            /** @type {typeof __VLS_81.click} */
            onClick: (session.value.playAgain),
        };
        void __VLS_82;
        var __VLS_79;
        var __VLS_80;
        const { default: __VLS_83 } = __VLS_nonNull(__VLS_79.slots);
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
