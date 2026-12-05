/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppIcon from '@/components/AppIcon.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { useFrameLoop } from '@/core/frameLoop';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { returnTo } from '@/core/navigation';
import { motionEnabled, resolvedTheme } from '@/core/theme';
import { currentStep, markTutorialDone, nextStep, reportEvent, startTutorial } from '@/core/tutorial';
import { useFixedLoop } from '@/core/useFixedLoop';
import FlyerField from './FlyerField.vue';
import { DT } from './logic/engine';
import { beginStep, coachArea, fly, FLYER_TUTORIAL, press, TUTORIAL_PACE, tutorialStart } from './logic/tutorial';
/**
 * The Cave Flyer tutorial (plan 28): a short practice course in the calm grotto, flown slower
 * still and frozen between the steps. A step that waits for the flight (presses, drops, gaps)
 * starts with a press; a crash – or flying past what the step asks for – goes back to the last
 * success inside the step, never to a game over. While the game is frozen for an explanation,
 * a pause sign lies over the field. Saves nothing (no flight, no score, no statistics).
 */
const router = useRouter();
/** Light trail: one point every few steps, this many points (as in the game). */
const TRAIL_EVERY = 3;
const TRAIL_LENGTH = 9;
const tutorial = ref(startTutorial());
const current = computed(() => currentStep(FLYER_TUTORIAL, tutorial.value));
const target = computed(() => (current.value?.target?.kind === 'control' ? current.value.target.id : undefined));
const field = ref(null);
/** The flight is not reactive (60 steps a second); the HUD gets `drops`. */
let practice = beginStep(tutorialStart());
let previous = practice.run;
let holding = false;
let trail = [];
const drops = ref(0);
// ---------------------------------------------------------------------------
// The mark colour (`--color-mark`), read again when the theme changes.
let markColor = null;
watch(resolvedTheme, () => (markColor = null), { flush: 'post' });
function mark() {
    markColor ??= getComputedStyle(document.documentElement).getPropertyValue('--color-mark').trim() || '#fbbf24';
    return markColor;
}
// ---------------------------------------------------------------------------
// Flight
/** Tells the tutorial; `true` when a step was completed (the flight freezes). */
function report(events) {
    const before = tutorial.value.index;
    for (const event of events)
        tutorial.value = reportEvent(FLYER_TUTORIAL, tutorial.value, event);
    return tutorial.value.index !== before;
}
function advance() {
    const outcome = fly(practice, holding, target.value);
    previous = outcome.before;
    practice = outcome.practice;
    const run = practice.run;
    if (outcome.reset) {
        // Back to the checkpoint, at rest, with a word why; the next press flies on.
        if (outcome.reset.kind === 'crash' && motionEnabled.value)
            field.value?.burst(outcome.reset.at.x, outcome.reset.at.y);
        holding = false;
        trail = [];
        previous = run;
        drops.value = run.drops;
        tutorial.value = {
            ...tutorial.value,
            nudge: outcome.reset.kind === 'crash' ? 'caveflyer.tutorial.crashed' : 'caveflyer.tutorial.missed',
            praised: false,
        };
        return false;
    }
    for (const drop of outcome.collected) {
        if (motionEnabled.value)
            field.value?.sparkle(drop.x, drop.y, run.x);
    }
    if (run.ticks % TRAIL_EVERY === 0) {
        trail.unshift({ x: outcome.before.x, y: outcome.before.y });
        if (trail.length > TRAIL_LENGTH)
            trail.length = TRAIL_LENGTH;
    }
    drops.value = run.drops;
    return !report(outcome.events);
}
function draw(alpha) {
    const now = practice.run;
    const before = previous;
    const lerp = (a, b) => a + (b - a) * alpha;
    const area = coachArea(target.value, now);
    field.value?.draw({
        seed: now.seed,
        speed: now.speed,
        world: now.world,
        x: lerp(before.x, now.x),
        y: lerp(before.y, now.y),
        vy: now.vy,
        taken: new Set(now.taken),
        time: performance.now() / 1000,
        holding,
        motion: motionEnabled.value,
        trail,
        crashed: false,
        dark: false,
        glow: now.glow,
        coach: area ? { ...area, color: mark() } : undefined,
    });
}
/** The flight at the tutorial's pace: each physics step takes longer in real time. */
const loop = useFixedLoop({ dt: DT / TUTORIAL_PACE, step: advance, draw });
/** While the flight stands still, the firefly hovers in place (its wings still beat). */
const idle = useFrameLoop({ tick: () => draw(1) });
watch(() => !loop.running.value && motionEnabled.value, (on) => (on ? idle.start() : idle.stop()), { immediate: true });
// A new step: it starts where the firefly is (what is on the course stays where it is).
watch(() => tutorial.value.index, () => {
    loop.pause();
    holding = false;
    practice = beginStep(practice.run);
    previous = practice.run;
    draw(1);
    if (tutorial.value.done)
        markTutorialDone('caveflyer');
});
/** A step that waits for the flight: a press counts and starts (or continues) it. */
const flying = computed(() => current.value?.kind === 'event');
function onHold() {
    if (!flying.value)
        return;
    holding = true;
    const pressed = press(practice);
    practice = pressed.practice;
    if (report([pressed.event]))
        return;
    loop.start();
}
function onRelease() {
    holding = false;
}
function pause() {
    holding = false;
    loop.pause();
    draw(1);
}
function onKeydown(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === ' ' || key === 'ArrowUp') {
        // Space on a focused button presses that button instead.
        if (key === ' ' && event.target instanceof Element && event.target.closest('button, a'))
            return;
        event.preventDefault();
        if (!event.repeat)
            onHold();
        return;
    }
    if (key === 'p' || key === 'Escape') {
        event.preventDefault();
        pause();
    }
}
function onKeyup(event) {
    if (event.key === ' ' || event.key === 'ArrowUp')
        onRelease();
}
function onHidden() {
    if (document.hidden)
        pause();
}
onMounted(() => {
    window.addEventListener('keydown', onKeydown);
    window.addEventListener('keyup', onKeyup);
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', onHidden);
    draw(1);
});
onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown);
    window.removeEventListener('keyup', onKeyup);
    window.removeEventListener('blur', pause);
    document.removeEventListener('visibilitychange', onHidden);
    loop.pause();
    idle.stop();
});
// ---------------------------------------------------------------------------
// Coach
function onNext() {
    tutorial.value = nextStep(FLYER_TUTORIAL, tutorial.value);
}
function skip() {
    markTutorialDone('caveflyer');
    void returnTo(router, { name: 'caveflyer' });
}
/** Nothing to do until *Next* (or the end): the flight is frozen. */
const frozen = computed(() => !flying.value);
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
const __VLS_dotValueBindings = () => ({
    frozen: {},
    loop: {},
    tutorial: {},
    FLYER_TUTORIAL: {},
    current: {},
    router: {},
});
const __VLS_template = () => {
    const { frozen, loop, tutorial, FLYER_TUTORIAL, current, router } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['hud__panel']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud__panel']} */ ;
    /** @type {__VLS_StyleScopedClasses['frozen']} */ ;
    /** @type {__VLS_StyleScopedClasses['field-note']} */ ;
    /** @type {__VLS_StyleScopedClasses['play']} */ ;
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('caveflyer.name') })),
        // @ts-ignore
        backTo: ({ name: 'caveflyer' }),
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('caveflyer.name') })),
        backTo: ({ name: 'caveflyer' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "play" },
    });
    /** @type {__VLS_StyleScopedClasses['play']} */ ;
    const __VLS_5 = GameBackdrop;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        game: "caveflyer",
    }));
    const __VLS_7 = __VLS_6({
        game: "caveflyer",
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    const __VLS_10 = FlyerField || FlyerField;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        ...{ 'onHold': {} },
        // @ts-ignore
        ...{ 'onRelease': {} },
        // @ts-ignore
        ...{ 'onMultitouch': {} },
        // @ts-ignore
        ref: "field",
    }));
    const __VLS_12 = __VLS_11({
        ...{ 'onHold': {} },
        ...{ 'onRelease': {} },
        ...{ 'onMultitouch': {} },
        ref: "field",
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    let __VLS_15;
    const __VLS_16 = {
        /** @type {typeof __VLS_15.hold} */
        onHold: (onHold),
    };
    void __VLS_16;
    const __VLS_17 = {
        /** @type {typeof __VLS_15.release} */
        onRelease: (onRelease),
    };
    void __VLS_17;
    const __VLS_18 = {
        /** @type {typeof __VLS_15.multitouch} */
        onMultitouch: (pause),
    };
    void __VLS_18;
    var __VLS_13;
    var __VLS_14;
    const { default: __VLS_19 } = __VLS_nonNull(__VLS_13.slots);
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "hud" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "hud__panel" },
    });
    /** @type {__VLS_StyleScopedClasses['hud__panel']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
    (__VLS_unwrap(t, {})[0]('caveflyer.play.drops'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
        ...{ class: "tabular" },
    });
    /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "hud__drop" },
        viewBox: "-6 -10 12 16",
    });
    /** @type {__VLS_StyleScopedClasses['hud__drop']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M0 -9 C2 -5 5 -2 5 1 A5 5 0 0 1 -5 1 C-5 -2 -2 -5 0 -9 Z",
    });
    (__VLS_unwrap(formatNumber, {})[0](__VLS_unwrap(drops, {})[0]));
    if (frozen.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "frozen" },
            role: "img",
            'aria-label': (__VLS_unwrap(t, {})[0]('common.paused')),
        });
        /** @type {__VLS_StyleScopedClasses['frozen']} */ ;
        const __VLS_20 = AppIcon;
        // @ts-ignore
        const __VLS_21 = __VLS_asFunctionalComponent1(__VLS_20, new {}({
            // @ts-ignore
            name: "pause",
            // @ts-ignore
            size: (64),
        }));
        const __VLS_22 = __VLS_21({
            name: "pause",
            size: (64),
        }, ...__VLS_functionalComponentArgsRest(__VLS_21));
    }
    else if (!loop.value.running.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "field-note" },
        });
        /** @type {__VLS_StyleScopedClasses['field-note']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        (__VLS_unwrap(t, {})[0]('caveflyer.play.start'));
    }
    // @ts-ignore
    [t, t, t, t, t, formatNumber, drops, frozen, loop,];
    const __VLS_25 = TutorialCoach;
    // @ts-ignore
    const __VLS_26 = __VLS_asFunctionalComponent1(__VLS_25, new {}({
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
        total: (FLYER_TUTORIAL.value.steps.length),
        // @ts-ignore
        text: (current.value ? __VLS_unwrap(t, {})[0](current.value.text) : null),
        // @ts-ignore
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        // @ts-ignore
        praised: (tutorial.value.praised),
        // @ts-ignore
        canNext: (current.value?.kind === 'explain'),
        // @ts-ignore
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('caveflyer.variants.endless') })),
    }));
    const __VLS_27 = __VLS_26({
        ...{ 'onNext': {} },
        ...{ 'onSkip': {} },
        ...{ 'onPlay': {} },
        ...{ 'onMenu': {} },
        step: (tutorial.value.index + 1),
        total: (FLYER_TUTORIAL.value.steps.length),
        text: (current.value ? __VLS_unwrap(t, {})[0](current.value.text) : null),
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        praised: (tutorial.value.praised),
        canNext: (current.value?.kind === 'explain'),
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('caveflyer.variants.endless') })),
    }, ...__VLS_functionalComponentArgsRest(__VLS_26));
    let __VLS_30;
    const __VLS_31 = {
        /** @type {typeof __VLS_30.next} */
        onNext: (onNext),
    };
    void __VLS_31;
    const __VLS_32 = {
        /** @type {typeof __VLS_30.skip} */
        onSkip: (skip),
    };
    void __VLS_32;
    const __VLS_33 = {
        /** @type {typeof __VLS_30.play} */
        onPlay: (...[$event]) => {
            void $event;
            return (router.value.replace({ name: 'caveflyer-play', params: { variant: 'endless' }, query: { new: '1' } }));
            // @ts-ignore
            [t, t, t, t, tutorial, tutorial, tutorial, tutorial, FLYER_TUTORIAL, current, current, current, router,];
        },
    };
    void __VLS_33;
    const __VLS_34 = {
        /** @type {typeof __VLS_30.menu} */
        onMenu: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(returnTo, {})[0](router.value, { name: 'caveflyer' }));
            // @ts-ignore
            [router, returnTo,];
        },
    };
    void __VLS_34;
    var __VLS_28;
    var __VLS_29;
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
