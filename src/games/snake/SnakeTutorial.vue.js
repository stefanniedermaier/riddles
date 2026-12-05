/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppIcon from '@/components/AppIcon.vue';
import ArcadeHud from '@/components/ArcadeHud.vue';
import ArcadeMain from '@/components/ArcadeMain.vue';
import DirectionPad from '@/components/DirectionPad.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { directionFromKey } from '@/core/input';
import { currentStep, markTutorialDone, nextStep, reportEvent, startTutorial } from '@/core/tutorial';
import { returnTo } from '@/core/navigation';
import { step } from './logic/engine';
import { SNAKE_TUTORIAL, TUTORIAL_INTERVAL, tutorialFood, tutorialStart } from './logic/tutorial';
import SnakeBoard from './SnakeBoard.vue';
import { useSnakeLoop } from './useSnakeLoop';
/**
 * The Snake tutorial (plan 28): a slow snake on a small board, frozen between the steps. A
 * step that waits for an event (turns, fruit) runs the game; a crash goes back to the start
 * of the step or to its last fruit – no game over, so there is time to practise. While the
 * game is frozen for an explanation, a pause sign lies on the board. Saves nothing (no run,
 * no score, no statistics).
 */
const router = useRouter();
const run = shallowRef(tutorialStart());
const leftTail = ref(null);
const tutorial = ref(startTutorial());
const current = computed(() => currentStep(SNAKE_TUTORIAL, tutorial.value));
const board = ref(null);
/** The run as a step began or its last fruit was eaten: a crash goes back to it. */
let checkpoint = run.value;
/** Turns given in the current step (the turn step asks for a few). */
let turns = 0;
/** The turn just given (not applied before the next step): the fruit is placed ahead of it. */
let heading = null;
function report(event) {
    const before = tutorial.value.index;
    tutorial.value = reportEvent(SNAKE_TUTORIAL, tutorial.value, event);
    if (tutorial.value.index !== before)
        loop.pause();
}
function advance(turn) {
    const outcome = step(run.value, turn);
    if (outcome.died) {
        // Back to the start of this step, with a word why.
        loop.pause();
        loop.clear();
        run.value = checkpoint;
        turns = 0;
        leftTail.value = null;
        tutorial.value = { ...tutorial.value, nudge: 'snake.tutorial.crashed', praised: false };
        return false;
    }
    run.value = outcome.run;
    heading = null;
    leftTail.value = outcome.leftTail;
    if (outcome.ate) {
        checkpoint = outcome.run;
        report({ kind: 'eat', eaten: outcome.run.eaten });
    }
    return loop.running.value;
}
const loop = useSnakeLoop({
    interval: () => TUTORIAL_INTERVAL,
    direction: () => run.value.direction,
    step: advance,
    onFrame: (progress) => board.value?.setProgress(progress),
});
// A new step: freeze, and place the first fruit where the step needs it (a fruit already
// on the board stays where it is).
watch(() => tutorial.value.index, () => {
    const next = current.value;
    if (next?.target?.kind === 'control' && next.target.id === 'food' && run.value.food < 0) {
        run.value = { ...run.value, food: tutorialFood({ ...run.value, direction: heading ?? run.value.direction }) };
    }
    checkpoint = run.value;
    turns = 0;
    if (tutorial.value.done)
        markTutorialDone('snake');
});
function onTurn(direction) {
    if (current.value?.kind !== 'event')
        return;
    if (loop.turn(direction)) {
        heading = direction;
        turns++;
        report({ kind: 'turn', direction, turns });
    }
    if (current.value?.kind === 'event' && !loop.running.value)
        loop.start();
}
function onTap() {
    if (current.value?.kind === 'event' && !loop.running.value)
        loop.start();
}
function onKeydown(event) {
    const direction = directionFromKey(event.key);
    if (!direction)
        return;
    event.preventDefault();
    onTurn(direction);
}
onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown);
    loop.pause();
});
function onNext() {
    tutorial.value = nextStep(SNAKE_TUTORIAL, tutorial.value);
}
function skip() {
    markTutorialDone('snake');
    void returnTo(router, { name: 'snake' });
}
/** Nothing to do until *Next* (or the end): the game is frozen. */
const frozen = computed(() => current.value?.kind !== 'event');
const hud = computed(() => [
    { label: t('common.score'), value: formatNumber(run.value.score) },
    { label: t('snake.play.length'), value: formatNumber(run.value.body.length) },
]);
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
const __VLS_dotValueBindings = () => ({
    snakeSettings: {},
    current: {},
    run: {},
    loop: {},
    frozen: {},
    tutorial: {},
    SNAKE_TUTORIAL: {},
    router: {},
});
const __VLS_template = () => {
    const { snakeSettings, current, run, loop, frozen, tutorial, SNAKE_TUTORIAL, router } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
    /** @type {__VLS_StyleScopedClasses['frozen']} */ ;
    /** @type {__VLS_StyleScopedClasses['board-wrap--food']} */ ;
    /** @type {__VLS_StyleScopedClasses['food__fruit']} */ ;
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('snake.name') })),
        // @ts-ignore
        backTo: ({ name: 'snake' }),
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('snake.name') })),
        backTo: ({ name: 'snake' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    const __VLS_5 = ArcadeMain || ArcadeMain;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        backdrop: "snake",
        // @ts-ignore
        ...{ class: ({ 'play--pad': snakeSettings.value.pad }) },
    }));
    const __VLS_7 = __VLS_6({
        backdrop: "snake",
        ...{ class: ({ 'play--pad': snakeSettings.value.pad }) },
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    /** @type {__VLS_StyleScopedClasses['play--pad']} */ ;
    var __VLS_8;
    const { default: __VLS_10 } = __VLS_nonNull(__VLS_8.slots);
    const __VLS_11 = ArcadeHud;
    // @ts-ignore
    const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new {}({
        // @ts-ignore
        game: "snake",
        // @ts-ignore
        stats: (__VLS_unwrap(hud, {})[0]),
    }));
    const __VLS_13 = __VLS_12({
        game: "snake",
        stats: (__VLS_unwrap(hud, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_12));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "board-wrap" },
        ...{ class: ({ 'board-wrap--food': current.value?.target?.kind === 'control' }) },
    });
    /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
    /** @type {__VLS_StyleScopedClasses['board-wrap--food']} */ ;
    const __VLS_16 = SnakeBoard;
    // @ts-ignore
    const __VLS_17 = __VLS_asFunctionalComponent1(__VLS_16, new {}({
        // @ts-ignore
        ...{ 'onTurn': {} },
        // @ts-ignore
        ...{ 'onTap': {} },
        // @ts-ignore
        ...{ 'onMultitouch': {} },
        // @ts-ignore
        ref: "board",
        // @ts-ignore
        size: (run.value.size),
        // @ts-ignore
        body: (run.value.body),
        // @ts-ignore
        leftTail: (__VLS_unwrap(leftTail, {})[0]),
        // @ts-ignore
        direction: (run.value.direction),
        // @ts-ignore
        food: (run.value.food),
        // @ts-ignore
        stones: ([]),
        // @ts-ignore
        wrap: (false),
        // @ts-ignore
        dead: (false),
    }));
    const __VLS_18 = __VLS_17({
        ...{ 'onTurn': {} },
        ...{ 'onTap': {} },
        ...{ 'onMultitouch': {} },
        ref: "board",
        size: (run.value.size),
        body: (run.value.body),
        leftTail: (__VLS_unwrap(leftTail, {})[0]),
        direction: (run.value.direction),
        food: (run.value.food),
        stones: ([]),
        wrap: (false),
        dead: (false),
    }, ...__VLS_functionalComponentArgsRest(__VLS_17));
    let __VLS_21;
    const __VLS_22 = {
        /** @type {typeof __VLS_21.turn} */
        onTurn: (onTurn),
    };
    void __VLS_22;
    const __VLS_23 = {
        /** @type {typeof __VLS_21.tap} */
        onTap: (onTap),
    };
    void __VLS_23;
    const __VLS_24 = {
        /** @type {typeof __VLS_21.multitouch} */
        onMultitouch: (loop.value.pause),
    };
    void __VLS_24;
    var __VLS_19;
    var __VLS_20;
    if (frozen.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "frozen" },
            role: "img",
            'aria-label': (__VLS_unwrap(t, {})[0]('common.paused')),
        });
        /** @type {__VLS_StyleScopedClasses['frozen']} */ ;
        const __VLS_25 = AppIcon;
        // @ts-ignore
        const __VLS_26 = __VLS_asFunctionalComponent1(__VLS_25, new {}({
            // @ts-ignore
            name: "pause",
            // @ts-ignore
            size: (64),
        }));
        const __VLS_27 = __VLS_26({
            name: "pause",
            size: (64),
        }, ...__VLS_functionalComponentArgsRest(__VLS_26));
    }
    if (snakeSettings.value.pad) {
        const __VLS_30 = DirectionPad;
        // @ts-ignore
        const __VLS_31 = __VLS_asFunctionalComponent1(__VLS_30, new {}({
            // @ts-ignore
            ...{ 'onTurn': {} },
            // @ts-ignore
            game: "snake",
        }));
        const __VLS_32 = __VLS_31({
            ...{ 'onTurn': {} },
            game: "snake",
        }, ...__VLS_functionalComponentArgsRest(__VLS_31));
        let __VLS_35;
        const __VLS_36 = {
            /** @type {typeof __VLS_35.turn} */
            onTurn: (onTurn),
        };
        void __VLS_36;
        var __VLS_33;
        var __VLS_34;
    }
    const __VLS_37 = TutorialCoach;
    // @ts-ignore
    const __VLS_38 = __VLS_asFunctionalComponent1(__VLS_37, new {}({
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
        total: (SNAKE_TUTORIAL.value.steps.length),
        // @ts-ignore
        text: (current.value ? __VLS_unwrap(t, {})[0](current.value.text) : null),
        // @ts-ignore
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        // @ts-ignore
        praised: (tutorial.value.praised),
        // @ts-ignore
        canNext: (current.value?.kind === 'explain'),
        // @ts-ignore
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('snake.variants.classic') })),
    }));
    const __VLS_39 = __VLS_38({
        ...{ 'onNext': {} },
        ...{ 'onSkip': {} },
        ...{ 'onPlay': {} },
        ...{ 'onMenu': {} },
        step: (tutorial.value.index + 1),
        total: (SNAKE_TUTORIAL.value.steps.length),
        text: (current.value ? __VLS_unwrap(t, {})[0](current.value.text) : null),
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        praised: (tutorial.value.praised),
        canNext: (current.value?.kind === 'explain'),
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('snake.variants.classic') })),
    }, ...__VLS_functionalComponentArgsRest(__VLS_38));
    let __VLS_42;
    const __VLS_43 = {
        /** @type {typeof __VLS_42.next} */
        onNext: (onNext),
    };
    void __VLS_43;
    const __VLS_44 = {
        /** @type {typeof __VLS_42.skip} */
        onSkip: (skip),
    };
    void __VLS_44;
    const __VLS_45 = {
        /** @type {typeof __VLS_42.play} */
        onPlay: (...[$event]) => {
            void $event;
            return (router.value.replace({ name: 'snake-play', params: { variant: 'classic' }, query: { new: '1' } }));
            // @ts-ignore
            [t, t, t, t, t, t, t, snakeSettings, snakeSettings, hud, current, current, current, current, run, run, run, run, leftTail, loop, frozen, tutorial, tutorial, tutorial, tutorial, SNAKE_TUTORIAL, router,];
        },
    };
    void __VLS_45;
    const __VLS_46 = {
        /** @type {typeof __VLS_42.menu} */
        onMenu: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(returnTo, {})[0](router.value, { name: 'snake' }));
            // @ts-ignore
            [router, returnTo,];
        },
    };
    void __VLS_46;
    var __VLS_40;
    var __VLS_41;
    // @ts-ignore
    [];
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
