/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppButton from '@/components/AppButton.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { t } from '@/core/i18n';
import { returnTo } from '@/core/navigation';
import { showToast } from '@/core/toast';
import { afterMove, currentStep, markTutorialDone, nextStep, offerMove, startTutorial, } from '@/core/tutorial';
import { colors, isSolved } from './logic/rules';
import { PIPES_TUTORIAL, tutorialStart } from './logic/tutorial';
import { sourcesOf } from './logic/types';
import PipesBoard from './PipesBoard.vue';
/**
 * The Pipes tutorial (plan 28): the real board, input and rules on a hand-made network, guided
 * step by step by the coach. Saves nothing – no game, no statistics, no time.
 */
const router = useRouter();
const game = ref(tutorialStart());
const tutorial = ref(startTutorial());
const step = computed(() => currentStep(PIPES_TUTORIAL, tutorial.value));
const target = computed(() => step.value?.target ?? null);
const mark = computed(() => (target.value?.kind === 'cells' ? target.value.cells : null));
const spot = (id) => target.value?.kind === 'control' && target.value.id === id;
const water = computed(() => colors(game.value.puzzle, game.value.turns));
const sources = computed(() => sourcesOf(game.value.puzzle));
const lockedSet = computed(() => new Set(game.value.locked));
const waterPercent = computed(() => Math.round((water.value.filter((c) => c >= 0).length / water.value.length) * 100));
const solved = computed(() => isSolved(game.value.puzzle, game.value.turns));
/** Undo works where the real game offers it: in free play, with turns to take back. */
const canUndo = computed(() => step.value?.kind === 'act' && !step.value.target && game.value.undo.length > 0);
/** The board after a move – the same changes as in the real game. */
function apply(current, move) {
    if (move.kind === 'undo') {
        const cell = current.undo[current.undo.length - 1];
        return {
            ...current,
            turns: current.turns.map((turn, c) => (c === cell ? (turn + 3) % 4 : turn)),
            locked: current.locked.filter((c) => c !== cell),
            undo: current.undo.slice(0, -1),
        };
    }
    if (move.kind === 'rotate') {
        return {
            ...current,
            turns: current.turns.map((turn, c) => (c === move.cell ? (turn + 1) % 4 : turn)),
            undo: [...current.undo, move.cell],
        };
    }
    const locked = move.kind === 'lock' ? [...current.locked, move.cell] : current.locked.filter((c) => c !== move.cell);
    return { ...current, locked };
}
function play(move) {
    const current = game.value;
    const offer = offerMove(PIPES_TUTORIAL, tutorial.value, move, current);
    tutorial.value = offer.state;
    if (!offer.accept)
        return;
    const next = apply(current, move);
    game.value = next;
    tutorial.value = afterMove(PIPES_TUTORIAL, tutorial.value, move, current, next);
    if (tutorial.value.done)
        markTutorialDone('pipes');
}
function onRotate(cell) {
    // As in the real game: a locked tile does not turn.
    if (lockedSet.value.has(cell)) {
        showToast(t('pipes.play.locked'));
        return;
    }
    play({ kind: 'rotate', cell });
}
function onLock(cell) {
    play({ kind: lockedSet.value.has(cell) ? 'unlock' : 'lock', cell });
}
function undo() {
    if (canUndo.value)
        play({ kind: 'undo' });
}
function onNext() {
    tutorial.value = nextStep(PIPES_TUTORIAL, tutorial.value);
    if (tutorial.value.done)
        markTutorialDone('pipes');
}
function skip() {
    markTutorialDone('pipes');
    void returnTo(router, { name: 'pipes' });
}
const __VLS_ctx = {};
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
const __VLS_dotValueBindings = () => ({
    game: {},
    step: {},
    canUndo: {},
    tutorial: {},
    PIPES_TUTORIAL: {},
    router: {},
});
const __VLS_template = () => {
    const { game, step, canUndo, tutorial, PIPES_TUTORIAL, router } = __VLS_dotValueBindings();
    void {};
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('pipes.name') })),
        // @ts-ignore
        backTo: "/pipes",
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('pipes.name') })),
        backTo: "/pipes",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "puzzle-play" },
    });
    /** @type {__VLS_StyleScopedClasses['puzzle-play']} */ ;
    const __VLS_5 = GameBackdrop;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        game: "pipes",
    }));
    const __VLS_7 = __VLS_6({
        game: "pipes",
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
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
    (__VLS_unwrap(t, {})[0]('common.tutorial.title'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "hud__item" },
        ...{ class: ({ 'hud__item--spot': __VLS_unwrap(spot, {})[0]('water') }) },
    });
    /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud__item--spot']} */ ;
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
    });
    /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
    const __VLS_10 = PipesBoard;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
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
        mark: (__VLS_unwrap(mark, {})[0]),
        // @ts-ignore
        disabled: (step.value?.kind !== 'act'),
        // @ts-ignore
        solved: (__VLS_unwrap(solved, {})[0]),
    }));
    const __VLS_12 = __VLS_11({
        ...{ 'onRotate': {} },
        ...{ 'onLock': {} },
        width: (game.value.puzzle.width),
        height: (game.value.puzzle.height),
        sources: (__VLS_unwrap(sources, {})[0]),
        solution: (game.value.puzzle.solution),
        turns: (game.value.turns),
        locked: (__VLS_unwrap(lockedSet, {})[0]),
        water: (__VLS_unwrap(water, {})[0]),
        mark: (__VLS_unwrap(mark, {})[0]),
        disabled: (step.value?.kind !== 'act'),
        solved: (__VLS_unwrap(solved, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    let __VLS_15;
    const __VLS_16 = {
        /** @type {typeof __VLS_15.rotate} */
        onRotate: (onRotate),
    };
    void __VLS_16;
    const __VLS_17 = {
        /** @type {typeof __VLS_15.lock} */
        onLock: (onLock),
    };
    void __VLS_17;
    var __VLS_13;
    var __VLS_14;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "toolbar" },
    });
    /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
    const __VLS_18 = AppButton || AppButton;
    // @ts-ignore
    const __VLS_19 = __VLS_asFunctionalComponent1(__VLS_18, new {}({
        // @ts-ignore
        ...{ 'onClick': {} },
        // @ts-ignore
        icon: "undo",
        // @ts-ignore
        disabled: (!canUndo.value),
    }));
    const __VLS_20 = __VLS_19({
        ...{ 'onClick': {} },
        icon: "undo",
        disabled: (!canUndo.value),
    }, ...__VLS_functionalComponentArgsRest(__VLS_19));
    let __VLS_23;
    const __VLS_24 = {
        /** @type {typeof __VLS_23.click} */
        onClick: (undo),
    };
    void __VLS_24;
    var __VLS_21;
    var __VLS_22;
    const { default: __VLS_25 } = __VLS_nonNull(__VLS_21.slots);
    (__VLS_unwrap(t, {})[0]('pipes.play.undo'));
    // @ts-ignore
    [t, t, t, t, t, t, spot, waterPercent, game, game, game, game, sources, lockedSet, water, mark, step, solved, canUndo,];
    if (__VLS_unwrap(spot, {})[0]('hint')) {
        const __VLS_26 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new {}({
            // @ts-ignore
            icon: "hint",
            // @ts-ignore
            ...{ class: "toolbar__spot" },
            // @ts-ignore
            tabindex: "-1",
            // @ts-ignore
            'aria-hidden': "true",
        }));
        const __VLS_28 = __VLS_27({
            icon: "hint",
            ...{ class: "toolbar__spot" },
            tabindex: "-1",
            'aria-hidden': "true",
        }, ...__VLS_functionalComponentArgsRest(__VLS_27));
        /** @type {__VLS_StyleScopedClasses['toolbar__spot']} */ ;
        var __VLS_29;
        const { default: __VLS_31 } = __VLS_nonNull(__VLS_29.slots);
        (__VLS_unwrap(t, {})[0]('common.hint'));
        // @ts-ignore
        [t, spot,];
    }
    const __VLS_32 = TutorialCoach;
    // @ts-ignore
    const __VLS_33 = __VLS_asFunctionalComponent1(__VLS_32, new {}({
        // @ts-ignore
        ...{ 'onNext': {} },
        // @ts-ignore
        ...{ 'onSkip': {} },
        // @ts-ignore
        ...{ 'onPlay': {} },
        // @ts-ignore
        ...{ 'onMenu': {} },
        // @ts-ignore
        step: (tutorial.value.index + 1),
        // @ts-ignore
        total: (PIPES_TUTORIAL.value.steps.length),
        // @ts-ignore
        text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
        // @ts-ignore
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        // @ts-ignore
        praised: (tutorial.value.praised),
        // @ts-ignore
        canNext: (step.value?.kind === 'explain'),
        // @ts-ignore
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('difficulty.easy') })),
    }));
    const __VLS_34 = __VLS_33({
        ...{ 'onNext': {} },
        ...{ 'onSkip': {} },
        ...{ 'onPlay': {} },
        ...{ 'onMenu': {} },
        step: (tutorial.value.index + 1),
        total: (PIPES_TUTORIAL.value.steps.length),
        text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        praised: (tutorial.value.praised),
        canNext: (step.value?.kind === 'explain'),
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('difficulty.easy') })),
    }, ...__VLS_functionalComponentArgsRest(__VLS_33));
    let __VLS_37;
    const __VLS_38 = {
        /** @type {typeof __VLS_37.next} */
        onNext: (onNext),
    };
    void __VLS_38;
    const __VLS_39 = {
        /** @type {typeof __VLS_37.skip} */
        onSkip: (skip),
    };
    void __VLS_39;
    const __VLS_40 = {
        /** @type {typeof __VLS_37.play} */
        onPlay: (...[$event]) => {
            void $event;
            return (router.value.replace({ name: 'pipes-play', query: { new: 'easy' } }));
            // @ts-ignore
            [t, t, t, t, step, step, step, tutorial, tutorial, tutorial, tutorial, PIPES_TUTORIAL, router,];
        },
    };
    void __VLS_40;
    const __VLS_41 = {
        /** @type {typeof __VLS_37.menu} */
        onMenu: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(returnTo, {})[0](router.value, { name: 'pipes' }));
            // @ts-ignore
            [router, returnTo,];
        },
    };
    void __VLS_41;
    var __VLS_35;
    var __VLS_36;
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
