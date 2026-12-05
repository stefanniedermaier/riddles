/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppIcon from '@/components/AppIcon.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { t } from '@/core/i18n';
import { returnTo } from '@/core/navigation';
import { createRng } from '@/core/rng';
import { motionEnabled } from '@/core/theme';
import { showToast } from '@/core/toast';
import { afterMove, currentStep, markTutorialDone, nextStep, offerMove, startTutorial, } from '@/core/tutorial';
import { useBoardAnimator } from './animator';
import BoardParticles from './BoardParticles.vue';
import GardenBackdrop from './GardenBackdrop.vue';
import { findAnyMove } from './logic/board';
import { resolveMove } from './logic/resolve';
import { SHAPES_TUTORIAL, tutorialMove, tutorialStart } from './logic/tutorial';
import { IDLE_HINT_MS, shapesSettings } from './settings';
import ShapesBoard from './ShapesBoard.vue';
import ShapesHud from './ShapesHud.vue';
/**
 * The Shapes tutorial (plan 28): the real board and swaps on a hand-made 6 × 6 board. Three
 * guided matches (three, four → rocket, the rocket going off), then a few free ones; the
 * idle hint helps there as in the game. Between the steps the board is frozen under a pause
 * sign. Saves nothing – no run, no score, no statistics.
 */
const router = useRouter();
const run = shallowRef(tutorialStart());
const tutorial = ref(startTutorial());
const step = computed(() => currentStep(SHAPES_TUTORIAL, tutorial.value));
const animator = useBoardAnimator(motionEnabled);
animator.show(run.value.board, undefined, run.value.geo);
const selected = ref(null);
const hint = ref(null);
const frozen = computed(() => step.value?.kind !== 'act');
const locked = computed(() => frozen.value || animator.animating.value);
const marks = computed(() => (step.value?.target?.kind === 'cells' ? step.value.target.cells : []));
// The game's idle hint, in the free practice step.
let hintTimer;
function clearHint() {
    clearTimeout(hintTimer);
    hint.value = null;
}
function scheduleHint() {
    clearHint();
    if (!shapesSettings.value.idleHint || step.value?.kind !== 'act' || step.value.target)
        return;
    hintTimer = setTimeout(() => {
        if (locked.value)
            return;
        const move = findAnyMove(run.value.board, undefined, run.value.geo);
        hint.value = move ? [move.a, move.b] : null;
    }, IDLE_HINT_MS);
}
async function onSwap(a, b) {
    if (locked.value)
        return;
    clearHint();
    selected.value = null;
    const before = run.value;
    const offer = offerMove(SHAPES_TUTORIAL, tutorial.value, { a, b }, before);
    tutorial.value = offer.state;
    if (!offer.accept) {
        // A swap without a match bounces back, as in the game (nothing changes).
        const ctx = { rng: createRng(0), geo: before.geo, kinds: before.kinds, nextId: before.nextId };
        const tried = resolveMove(before.board, a, b, ctx);
        if (!tried.valid)
            await animator.play(tried.phases, before.board);
        scheduleHint();
        return;
    }
    const outcome = tutorialMove(before, a, b);
    run.value = outcome.run;
    await animator.play(outcome.result.phases, outcome.result.board, {
        onShuffle: () => showToast(t('shapes.board.shuffled')),
    });
    tutorial.value = afterMove(SHAPES_TUTORIAL, tutorial.value, { a, b }, before, outcome.run);
    if (tutorial.value.done)
        markTutorialDone('shapes');
    scheduleHint();
}
function onNext() {
    tutorial.value = nextStep(SHAPES_TUTORIAL, tutorial.value);
    if (tutorial.value.done)
        markTutorialDone('shapes');
    scheduleHint();
}
function skip() {
    markTutorialDone('shapes');
    void returnTo(router, { name: 'shapes' });
}
onBeforeUnmount(() => {
    animator.stop();
    clearHint();
});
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
void {};
void {};
void {};
const __VLS_dotValueBindings = () => ({
    run: {},
    animator: {},
    selected: {},
    frozen: {},
    tutorial: {},
    SHAPES_TUTORIAL: {},
    step: {},
    router: {},
});
const __VLS_template = () => {
    const { run, animator, selected, frozen, tutorial, SHAPES_TUTORIAL, step, router } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['play']} */ ;
    /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
    /** @type {__VLS_StyleScopedClasses['frozen']} */ ;
    /** @type {__VLS_StyleScopedClasses['app-bar']} */ ;
    /** @type {__VLS_StyleScopedClasses['shapes-play-bar']} */ ;
    const __VLS_0 = GardenBackdrop;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({}));
    const __VLS_2 = __VLS_1({}, ...__VLS_functionalComponentArgsRest(__VLS_1));
    const __VLS_5 = AppBar;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        ...{ class: "shapes-play-bar" },
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('shapes.name') })),
        // @ts-ignore
        backTo: ({ name: 'shapes' }),
    }));
    const __VLS_7 = __VLS_6({
        ...{ class: "shapes-play-bar" },
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('shapes.name') })),
        backTo: ({ name: 'shapes' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    /** @type {__VLS_StyleScopedClasses['shapes-play-bar']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "page play" },
    });
    /** @type {__VLS_StyleScopedClasses['page']} */ ;
    /** @type {__VLS_StyleScopedClasses['play']} */ ;
    const __VLS_10 = ShapesHud;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        mode: "zen",
        // @ts-ignore
        score: (run.value.score),
    }));
    const __VLS_12 = __VLS_11({
        mode: "zen",
        score: (run.value.score),
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "board-wrap" },
        ...{ style: ({ '--w': run.value.geo.width, '--h': run.value.geo.height }) },
    });
    /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
    const __VLS_15 = ShapesBoard;
    // @ts-ignore
    const __VLS_16 = __VLS_asFunctionalComponent1(__VLS_15, new {}({
        // @ts-ignore
        ...{ 'onSwap': {} },
        // @ts-ignore
        ...{ 'onSelect': {} },
        // @ts-ignore
        ...{ 'onInteract': {} },
        // @ts-ignore
        geo: (run.value.geo),
        // @ts-ignore
        pieces: (animator.value.pieces.value),
        // @ts-ignore
        effects: (animator.value.effects.value),
        // @ts-ignore
        selected: (selected.value),
        // @ts-ignore
        hint: (__VLS_unwrap(hint, {})[0]),
        // @ts-ignore
        marks: (__VLS_unwrap(marks, {})[0]),
        // @ts-ignore
        locked: (__VLS_unwrap(locked, {})[0]),
    }));
    const __VLS_17 = __VLS_16({
        ...{ 'onSwap': {} },
        ...{ 'onSelect': {} },
        ...{ 'onInteract': {} },
        geo: (run.value.geo),
        pieces: (animator.value.pieces.value),
        effects: (animator.value.effects.value),
        selected: (selected.value),
        hint: (__VLS_unwrap(hint, {})[0]),
        marks: (__VLS_unwrap(marks, {})[0]),
        locked: (__VLS_unwrap(locked, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_16));
    let __VLS_20;
    const __VLS_21 = {
        /** @type {typeof __VLS_20.swap} */
        onSwap: (onSwap),
    };
    void __VLS_21;
    const __VLS_22 = {
        /** @type {typeof __VLS_20.select} */
        onSelect: (...[$event]) => {
            void $event;
            return (selected.value = $event);
            // @ts-ignore
            [t, t, run, run, run, run, animator, animator, selected, selected, hint, marks, locked,];
        },
    };
    void __VLS_22;
    const __VLS_23 = {
        /** @type {typeof __VLS_20.interact} */
        onInteract: (scheduleHint),
    };
    void __VLS_23;
    var __VLS_18;
    var __VLS_19;
    const __VLS_24 = BoardParticles;
    // @ts-ignore
    const __VLS_25 = __VLS_asFunctionalComponent1(__VLS_24, new {}({
        // @ts-ignore
        geo: (run.value.geo),
        // @ts-ignore
        effects: (animator.value.effects.value),
        // @ts-ignore
        field: (null),
        // @ts-ignore
        animating: (animator.value.animating.value),
    }));
    const __VLS_26 = __VLS_25({
        geo: (run.value.geo),
        effects: (animator.value.effects.value),
        field: (null),
        animating: (animator.value.animating.value),
    }, ...__VLS_functionalComponentArgsRest(__VLS_25));
    if (frozen.value && !tutorial.value.done) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "frozen" },
            role: "img",
            'aria-label': (__VLS_unwrap(t, {})[0]('common.paused')),
        });
        /** @type {__VLS_StyleScopedClasses['frozen']} */ ;
        const __VLS_29 = AppIcon;
        // @ts-ignore
        const __VLS_30 = __VLS_asFunctionalComponent1(__VLS_29, new {}({
            // @ts-ignore
            name: "pause",
            // @ts-ignore
            size: (64),
        }));
        const __VLS_31 = __VLS_30({
            name: "pause",
            size: (64),
        }, ...__VLS_functionalComponentArgsRest(__VLS_30));
    }
    const __VLS_34 = TutorialCoach;
    // @ts-ignore
    const __VLS_35 = __VLS_asFunctionalComponent1(__VLS_34, new {}({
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
        total: (SHAPES_TUTORIAL.value.steps.length),
        // @ts-ignore
        text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
        // @ts-ignore
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        // @ts-ignore
        praised: (tutorial.value.praised),
        // @ts-ignore
        canNext: (step.value?.kind === 'explain'),
        // @ts-ignore
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('shapes.modes.zen') })),
    }));
    const __VLS_36 = __VLS_35({
        ...{ 'onNext': {} },
        ...{ 'onSkip': {} },
        ...{ 'onPlay': {} },
        ...{ 'onMenu': {} },
        step: (tutorial.value.index + 1),
        total: (SHAPES_TUTORIAL.value.steps.length),
        text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        praised: (tutorial.value.praised),
        canNext: (step.value?.kind === 'explain'),
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('shapes.modes.zen') })),
    }, ...__VLS_functionalComponentArgsRest(__VLS_35));
    let __VLS_39;
    const __VLS_40 = {
        /** @type {typeof __VLS_39.next} */
        onNext: (onNext),
    };
    void __VLS_40;
    const __VLS_41 = {
        /** @type {typeof __VLS_39.skip} */
        onSkip: (skip),
    };
    void __VLS_41;
    const __VLS_42 = {
        /** @type {typeof __VLS_39.play} */
        onPlay: (...[$event]) => {
            void $event;
            return (router.value.replace({ name: 'shapes-play', params: { mode: 'zen' }, query: { new: '1' } }));
            // @ts-ignore
            [t, t, t, t, t, run, animator, animator, frozen, tutorial, tutorial, tutorial, tutorial, tutorial, SHAPES_TUTORIAL, step, step, step, router,];
        },
    };
    void __VLS_42;
    const __VLS_43 = {
        /** @type {typeof __VLS_39.menu} */
        onMenu: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(returnTo, {})[0](router.value, { name: 'shapes' }));
            // @ts-ignore
            [router, returnTo,];
        },
    };
    void __VLS_43;
    var __VLS_37;
    var __VLS_38;
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
