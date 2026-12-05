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
import { afterMove, currentStep, markTutorialDone, nextStep, offerMove, startTutorial, } from '@/core/tutorial';
import { isComplete, pour } from './logic/rules';
import { solve } from './logic/solver';
import { tutorialStart, undoLast, WATERSORT_TUTORIAL } from './logic/tutorial';
import { CAPACITY } from './logic/types';
import WaterSortBoard from './WaterSortBoard.vue';
/**
 * The Water Sort tutorial (plan 28): the real tubes and rules on a hand-made position, guided
 * step by step by the coach. Picking up a tube is a selection on the board; only the pour is
 * checked by the script. Saves nothing – no game, no statistics, no time.
 */
const router = useRouter();
const game = ref(tutorialStart());
const tutorial = ref(startTutorial());
const selected = ref(null);
const hint = ref(null);
const poured = ref(null);
const refused = ref(null);
let animationKey = 0;
const step = computed(() => currentStep(WATERSORT_TUTORIAL, tutorial.value));
const acting = computed(() => step.value?.kind === 'act');
const target = computed(() => step.value?.target ?? null);
/** The tubes of the step's pour, or of a hint. */
const marked = computed(() => {
    const tubes = target.value?.kind === 'cells' ? [...target.value.cells] : [];
    if (hint.value)
        tubes.push(hint.value.from, hint.value.to);
    return tubes;
});
const spot = (id) => target.value?.kind === 'control' && target.value.id === id;
const sorted = computed(() => game.value.tubes.filter(isComplete).length);
/** Offers a move to the script; applies it when accepted. */
function play(move) {
    const current = game.value;
    const offer = offerMove(WATERSORT_TUTORIAL, tutorial.value, move, current);
    tutorial.value = offer.state;
    if (!offer.accept)
        return false;
    let next;
    if (move === 'undo') {
        const last = current.history[current.history.length - 1];
        next = undoLast(current);
        poured.value = { to: last.from, amount: last.amount, key: ++animationKey };
    }
    else {
        const step = pour(current.tubes, move);
        if (!step)
            return false;
        next = { tubes: step.tubes, history: [...current.history, step.move] };
        poured.value = { from: move.from, to: move.to, amount: step.move.amount, key: ++animationKey };
    }
    game.value = next;
    selected.value = null;
    hint.value = null;
    tutorial.value = afterMove(WATERSORT_TUTORIAL, tutorial.value, move, current, next);
    if (tutorial.value.done)
        markTutorialDone('watersort');
    return true;
}
/** The same taps as in a real game: pick up a tube, then tap where to pour. */
function onSelect(tube) {
    if (!acting.value)
        return;
    const tubes = game.value.tubes;
    const from = selected.value;
    if (from === null) {
        if (tubes[tube].length > 0)
            selected.value = tube;
        return;
    }
    if (from === tube) {
        selected.value = null;
        return;
    }
    const legal = pour(tubes, { from, to: tube }) !== null;
    if (legal) {
        // A pour the rules allow but the step does not: the coach says why, the tube is put down.
        if (!play({ from, to: tube }))
            selected.value = null;
        return;
    }
    if (tubes[tube].length > 0 && tubes[tube].length < CAPACITY && !isComplete(tubes[tube])) {
        // Not allowed onto this tube – but the player probably wants to pick it up instead.
        selected.value = tube;
        return;
    }
    refused.value = { tube, key: ++animationKey };
    play({ from, to: tube });
}
const canUndo = computed(() => {
    const current = step.value;
    return current?.kind === 'act' && !!current.allows?.('undo', game.value);
});
const canHint = computed(() => spot('toolbar'));
function requestHint() {
    selected.value = null;
    const moves = solve(game.value.tubes);
    hint.value = moves?.[0] ?? null;
    if (!hint.value)
        tutorial.value = { ...tutorial.value, nudge: 'watersort.tutorial.deadEnd' };
}
function onNext() {
    tutorial.value = nextStep(WATERSORT_TUTORIAL, tutorial.value);
    if (tutorial.value.done)
        markTutorialDone('watersort');
}
function skip() {
    markTutorialDone('watersort');
    void returnTo(router, { name: 'watersort' });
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
void {};
void {};
void {};
void {};
const __VLS_dotValueBindings = () => ({
    hint: {},
    TUTORIAL_PUZZLE: {},
    game: {},
    waterSortSettings: {},
    acting: {},
    tutorial: {},
    WATERSORT_TUTORIAL: {},
    step: {},
    router: {},
    canUndo: {},
    canHint: {},
});
const __VLS_template = () => {
    const { hint, TUTORIAL_PUZZLE, game, waterSortSettings, acting, tutorial, WATERSORT_TUTORIAL, step, router, canUndo, canHint } = __VLS_dotValueBindings();
    void {};
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('watersort.name') })),
        // @ts-ignore
        backTo: "/watersort",
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('watersort.name') })),
        backTo: "/watersort",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "puzzle-play" },
    });
    /** @type {__VLS_StyleScopedClasses['puzzle-play']} */ ;
    const __VLS_5 = GameBackdrop;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        game: "watersort",
    }));
    const __VLS_7 = __VLS_6({
        game: "watersort",
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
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
        (__VLS_unwrap(t, {})[0]('common.tutorial.title'));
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
        (TUTORIAL_PUZZLE.value.colors);
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "board-wrap" },
    });
    /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
    const __VLS_10 = WaterSortBoard;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        ...{ 'onSelect': {} },
        // @ts-ignore
        tubes: (game.value.tubes),
        // @ts-ignore
        selected: (__VLS_unwrap(selected, {})[0]),
        // @ts-ignore
        mark: (__VLS_unwrap(marked, {})[0]),
        // @ts-ignore
        poured: (__VLS_unwrap(poured, {})[0]),
        // @ts-ignore
        refused: (__VLS_unwrap(refused, {})[0]),
        // @ts-ignore
        symbols: (waterSortSettings.value.showSymbols),
        // @ts-ignore
        disabled: (!acting.value),
    }));
    const __VLS_12 = __VLS_11({
        ...{ 'onSelect': {} },
        tubes: (game.value.tubes),
        selected: (__VLS_unwrap(selected, {})[0]),
        mark: (__VLS_unwrap(marked, {})[0]),
        poured: (__VLS_unwrap(poured, {})[0]),
        refused: (__VLS_unwrap(refused, {})[0]),
        symbols: (waterSortSettings.value.showSymbols),
        disabled: (!acting.value),
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    let __VLS_15;
    const __VLS_16 = {
        /** @type {typeof __VLS_15.select} */
        onSelect: (onSelect),
    };
    void __VLS_16;
    var __VLS_13;
    var __VLS_14;
    const __VLS_17 = TutorialCoach;
    // @ts-ignore
    const __VLS_18 = __VLS_asFunctionalComponent1(__VLS_17, new {}({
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
        total: (WATERSORT_TUTORIAL.value.steps.length),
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
    const __VLS_19 = __VLS_18({
        ...{ 'onNext': {} },
        ...{ 'onSkip': {} },
        ...{ 'onPlay': {} },
        ...{ 'onMenu': {} },
        step: (tutorial.value.index + 1),
        total: (WATERSORT_TUTORIAL.value.steps.length),
        text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        praised: (tutorial.value.praised),
        canNext: (step.value?.kind === 'explain'),
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('difficulty.easy') })),
    }, ...__VLS_functionalComponentArgsRest(__VLS_18));
    let __VLS_22;
    const __VLS_23 = {
        /** @type {typeof __VLS_22.next} */
        onNext: (onNext),
    };
    void __VLS_23;
    const __VLS_24 = {
        /** @type {typeof __VLS_22.skip} */
        onSkip: (skip),
    };
    void __VLS_24;
    const __VLS_25 = {
        /** @type {typeof __VLS_22.play} */
        onPlay: (...[$event]) => {
            void $event;
            return (router.value.replace({ name: 'watersort-play', query: { new: 'easy' } }));
            // @ts-ignore
            [t, t, t, t, t, t, t, t, t, t, t, hint, hint, hint, sorted, TUTORIAL_PUZZLE, game, selected, marked, poured, refused, waterSortSettings, acting, tutorial, tutorial, tutorial, tutorial, WATERSORT_TUTORIAL, step, step, step, router,];
        },
    };
    void __VLS_25;
    const __VLS_26 = {
        /** @type {typeof __VLS_22.menu} */
        onMenu: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(returnTo, {})[0](router.value, { name: 'watersort' }));
            // @ts-ignore
            [router, returnTo,];
        },
    };
    void __VLS_26;
    var __VLS_20;
    var __VLS_21;
    if (step.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "toolbar" },
            ...{ class: ({ 'toolbar--spot': __VLS_unwrap(spot, {})[0]('toolbar') }) },
        });
        /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
        /** @type {__VLS_StyleScopedClasses['toolbar--spot']} */ ;
        const __VLS_27 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_28 = __VLS_asFunctionalComponent1(__VLS_27, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            icon: "undo",
            // @ts-ignore
            disabled: (!canUndo.value),
        }));
        const __VLS_29 = __VLS_28({
            ...{ 'onClick': {} },
            icon: "undo",
            disabled: (!canUndo.value),
        }, ...__VLS_functionalComponentArgsRest(__VLS_28));
        let __VLS_32;
        const __VLS_33 = {
            /** @type {typeof __VLS_32.click} */
            onClick: (...[$event]) => {
                void $event;
                if (!(step.value))
                    throw 0;
                return (play('undo'));
                // @ts-ignore
                [step, spot, canUndo,];
            },
        };
        void __VLS_33;
        var __VLS_30;
        var __VLS_31;
        const { default: __VLS_34 } = __VLS_nonNull(__VLS_30.slots);
        (__VLS_unwrap(t, {})[0]('watersort.play.undo'));
        // @ts-ignore
        [t,];
        const __VLS_35 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_36 = __VLS_asFunctionalComponent1(__VLS_35, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            icon: "hint",
            // @ts-ignore
            disabled: (!canHint.value),
        }));
        const __VLS_37 = __VLS_36({
            ...{ 'onClick': {} },
            icon: "hint",
            disabled: (!canHint.value),
        }, ...__VLS_functionalComponentArgsRest(__VLS_36));
        let __VLS_40;
        const __VLS_41 = {
            /** @type {typeof __VLS_40.click} */
            onClick: (requestHint),
        };
        void __VLS_41;
        var __VLS_38;
        var __VLS_39;
        const { default: __VLS_42 } = __VLS_nonNull(__VLS_38.slots);
        (__VLS_unwrap(t, {})[0]('common.hint'));
        // @ts-ignore
        [t, canHint,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
