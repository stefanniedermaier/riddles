/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppIcon from '@/components/AppIcon.vue';
import ArcadeMain from '@/components/ArcadeMain.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { returnTo } from '@/core/navigation';
import { motionEnabled } from '@/core/theme';
import { currentStep, markTutorialDone, nextStep, reportEvent, startTutorial } from '@/core/tutorial';
import BubblesBoard from './BubblesBoard.vue';
import { hold, pushRow, swap } from './logic/engine';
import { centre } from './logic/grid';
import { clampAngle } from './logic/trace';
import { BUBBLES_TUTORIAL, shotEvent, tutorialShot, tutorialStart } from './logic/tutorial';
import { chosenAimLine, chosenControls } from './options';
import SpaceBackdrop from './SpaceBackdrop.vue';
/**
 * The Bubbles tutorial (plan 28): the real board, aiming and shots on a hand-made field with
 * a fixed order of bubbles. A step that waits for a shot lets you aim and shoot; a guided
 * shot that misses goes back to the step's start, and in the practice step a shot that would
 * end the game goes back to the last pop – no game over. Between the steps the field is
 * frozen under a pause sign. Saves nothing (no run, no score, no statistics).
 */
const router = useRouter();
/** How long a missed guided shot stays on the field before it is taken back. */
const RETRY_MS = 900;
const GHOST_MS = 1000;
const run = shallowRef(tutorialStart());
/** What the board shows: the field before a shot until the bubble has landed. */
const view = shallowRef(run.value);
const tutorial = ref(startTutorial());
const step = computed(() => currentStep(BUBBLES_TUTORIAL, tutorial.value));
/** The run as the step began or – practising – at its last pop: a miss goes back to it. */
let checkpoint = run.value;
/** Pops in the current step. */
let pops = 0;
const angle = ref(90);
const keyboardAim = ref(false);
const flight = shallowRef(null);
const ghosts = ref([]);
const pushKey = ref(0);
/** A missed guided shot waits a moment before it is taken back. */
const retrying = ref(false);
let pending = null;
let ids = 0;
const timers = new Set();
function later(fn, ms) {
    const id = setTimeout(() => {
        timers.delete(id);
        fn();
    }, ms);
    timers.add(id);
}
const frozen = computed(() => step.value?.kind !== 'event');
const locked = computed(() => frozen.value || flight.value !== null || retrying.value);
/** The free practice step (no target): swap and hold work as in the game. */
const practising = computed(() => step.value?.kind === 'event' && !step.value.target);
const coachCells = computed(() => (step.value?.target?.kind === 'cells' ? step.value.target.cells : []));
const coachLine = computed(() => step.value?.target?.kind === 'control' && step.value.target.id === 'line');
function onShoot(at) {
    if (locked.value)
        return;
    const outcome = tutorialShot(run.value, at);
    if (outcome.cell < 0)
        return;
    pending = { outcome, parity: run.value.parity };
    flight.value = { id: ++ids, points: outcome.path, value: outcome.shot };
}
function restore() {
    run.value = checkpoint;
    view.value = checkpoint;
}
function onLanded() {
    const done = pending;
    pending = null;
    flight.value = null;
    if (!done)
        return;
    const { outcome, parity } = done;
    run.value = outcome.run;
    view.value = outcome.run;
    const added = [
        ...outcome.popped.map((b, i) => ({ id: ++ids, ...centre(b.cell, parity), value: b.value, kind: 'pop', delay: i * 22 })),
        ...outcome.fallen.map((b, i) => ({ id: ++ids, ...centre(b.cell, parity), value: b.value, kind: 'fall', delay: 80 + (i % 6) * 30 })),
    ];
    if (added.length > 0 && motionEnabled.value) {
        ghosts.value = [...ghosts.value, ...added];
        const gone = new Set(added.map((g) => g.id));
        later(() => (ghosts.value = ghosts.value.filter((g) => !gone.has(g.id))), GHOST_MS);
    }
    const event = shotEvent(outcome, pops);
    const before = tutorial.value.index;
    const guided = step.value?.target !== undefined;
    tutorial.value = reportEvent(BUBBLES_TUTORIAL, tutorial.value, event);
    if (tutorial.value.index !== before)
        return;
    if (guided) {
        // Not what the step asked for: a moment to see where it went, then back to the start.
        retrying.value = true;
        tutorial.value = { ...tutorial.value, nudge: 'bubbles.tutorial.retry', praised: false };
        later(() => {
            retrying.value = false;
            restore();
        }, RETRY_MS);
        return;
    }
    if (outcome.run.over) {
        // The field reached the line (or is empty): back to the last pop – no game over here.
        retrying.value = true;
        tutorial.value = { ...tutorial.value, nudge: 'bubbles.tutorial.line', praised: false };
        later(() => {
            retrying.value = false;
            restore();
        }, RETRY_MS);
        return;
    }
    if (outcome.popped.length > 0) {
        pops = event.pops;
        checkpoint = outcome.run;
        tutorial.value = { ...tutorial.value, nudge: null };
    }
}
// A new step: it starts from the field as it is. The ceiling step shows a row coming in.
watch(() => tutorial.value.index, () => {
    if (coachLine.value) {
        run.value = pushRow(run.value);
        view.value = run.value;
        pushKey.value++;
    }
    checkpoint = run.value;
    pops = 0;
    if (tutorial.value.done)
        markTutorialDone('bubbles');
});
function onSwap() {
    if (!locked.value && practising.value)
        run.value = swap(run.value);
}
function onHold() {
    if (!locked.value && practising.value)
        run.value = hold(run.value);
}
function onKeydown(event) {
    const target = event.target instanceof Element ? event.target : null;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const by = event.shiftKey ? 0.5 : 2;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
        event.preventDefault();
        keyboardAim.value = true;
        angle.value = clampAngle(angle.value + (key === 'ArrowLeft' ? by : -by));
    }
    else if (key === ' ' || key === 'Enter' || key === 'ArrowUp') {
        // Space / Enter on a focused button presses that button instead.
        if (key !== 'ArrowUp' && target?.closest('button'))
            return;
        event.preventDefault();
        onShoot(angle.value);
    }
    else if (key === 'x')
        onSwap();
    else if (key === 'c')
        onHold();
}
onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown);
    timers.forEach(clearTimeout);
});
function onNext() {
    tutorial.value = nextStep(BUBBLES_TUTORIAL, tutorial.value);
}
function skip() {
    markTutorialDone('bubbles');
    void returnTo(router, { name: 'bubbles' });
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
const __VLS_dotValueBindings = () => ({
    run: {},
    view: {},
    bubblesSettings: {},
    frozen: {},
    tutorial: {},
    BUBBLES_TUTORIAL: {},
    step: {},
    router: {},
});
const __VLS_template = () => {
    const { run, view, bubblesSettings, frozen, tutorial, BUBBLES_TUTORIAL, step, router } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['frozen']} */ ;
    const __VLS_0 = SpaceBackdrop;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({}));
    const __VLS_2 = __VLS_1({}, ...__VLS_functionalComponentArgsRest(__VLS_1));
    const __VLS_5 = AppBar;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('bubbles.name') })),
        // @ts-ignore
        backTo: ({ name: 'bubbles' }),
    }));
    const __VLS_7 = __VLS_6({
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('bubbles.name') })),
        backTo: ({ name: 'bubbles' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    const __VLS_10 = ArcadeMain || ArcadeMain;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({}));
    const __VLS_12 = __VLS_11({}, ...__VLS_functionalComponentArgsRest(__VLS_11));
    var __VLS_13;
    const { default: __VLS_15 } = __VLS_nonNull(__VLS_13.slots);
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "hud" },
    });
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "hud__stat bx-panel" },
    });
    /** @type {__VLS_StyleScopedClasses['hud__stat']} */ ;
    /** @type {__VLS_StyleScopedClasses['bx-panel']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "bx-label" },
    });
    /** @type {__VLS_StyleScopedClasses['bx-label']} */ ;
    (__VLS_unwrap(t, {})[0]('common.score'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
        ...{ class: "hud__value bx-value tabular" },
    });
    /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
    /** @type {__VLS_StyleScopedClasses['bx-value']} */ ;
    /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
    (__VLS_unwrap(formatNumber, {})[0](run.value.score));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "board-wrap" },
    });
    /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
    const __VLS_16 = BubblesBoard;
    // @ts-ignore
    const __VLS_17 = __VLS_asFunctionalComponent1(__VLS_16, new {}({
        // @ts-ignore
        ...{ 'onShoot': {} },
        // @ts-ignore
        ...{ 'onSwap': {} },
        // @ts-ignore
        ...{ 'onHold': {} },
        // @ts-ignore
        ...{ 'onLanded': {} },
        // @ts-ignore
        angle: (__VLS_unwrap(angle, {})[0]),
        // @ts-ignore
        cells: (view.value.cells),
        // @ts-ignore
        parity: (view.value.parity),
        // @ts-ignore
        marked: ([]),
        // @ts-ignore
        current: (run.value.current),
        // @ts-ignore
        next: (run.value.next),
        // @ts-ignore
        held: (run.value.held),
        // @ts-ignore
        symbols: (bubblesSettings.value.symbols),
        // @ts-ignore
        aimMode: (__VLS_unwrap(chosenAimLine, {})[0]),
        // @ts-ignore
        controls: (__VLS_unwrap(chosenControls, {})[0]),
        // @ts-ignore
        showAim: (__VLS_unwrap(keyboardAim, {})[0]),
        // @ts-ignore
        locked: (__VLS_unwrap(locked, {})[0]),
        // @ts-ignore
        flight: (__VLS_unwrap(flight, {})[0]),
        // @ts-ignore
        ghosts: (__VLS_unwrap(ghosts, {})[0]),
        // @ts-ignore
        pushKey: (__VLS_unwrap(pushKey, {})[0]),
        // @ts-ignore
        danger: (false),
        // @ts-ignore
        coach: (__VLS_unwrap(coachCells, {})[0]),
        // @ts-ignore
        coachLine: (__VLS_unwrap(coachLine, {})[0]),
    }));
    const __VLS_18 = __VLS_17({
        ...{ 'onShoot': {} },
        ...{ 'onSwap': {} },
        ...{ 'onHold': {} },
        ...{ 'onLanded': {} },
        angle: (__VLS_unwrap(angle, {})[0]),
        cells: (view.value.cells),
        parity: (view.value.parity),
        marked: ([]),
        current: (run.value.current),
        next: (run.value.next),
        held: (run.value.held),
        symbols: (bubblesSettings.value.symbols),
        aimMode: (__VLS_unwrap(chosenAimLine, {})[0]),
        controls: (__VLS_unwrap(chosenControls, {})[0]),
        showAim: (__VLS_unwrap(keyboardAim, {})[0]),
        locked: (__VLS_unwrap(locked, {})[0]),
        flight: (__VLS_unwrap(flight, {})[0]),
        ghosts: (__VLS_unwrap(ghosts, {})[0]),
        pushKey: (__VLS_unwrap(pushKey, {})[0]),
        danger: (false),
        coach: (__VLS_unwrap(coachCells, {})[0]),
        coachLine: (__VLS_unwrap(coachLine, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_17));
    let __VLS_21;
    const __VLS_22 = {
        /** @type {typeof __VLS_21.shoot} */
        onShoot: (onShoot),
    };
    void __VLS_22;
    const __VLS_23 = {
        /** @type {typeof __VLS_21.swap} */
        onSwap: (onSwap),
    };
    void __VLS_23;
    const __VLS_24 = {
        /** @type {typeof __VLS_21.hold} */
        onHold: (onHold),
    };
    void __VLS_24;
    const __VLS_25 = {
        /** @type {typeof __VLS_21.landed} */
        onLanded: (onLanded),
    };
    void __VLS_25;
    var __VLS_19;
    var __VLS_20;
    if (frozen.value && !tutorial.value.done) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "frozen" },
            role: "img",
            'aria-label': (__VLS_unwrap(t, {})[0]('common.paused')),
        });
        /** @type {__VLS_StyleScopedClasses['frozen']} */ ;
        const __VLS_26 = AppIcon;
        // @ts-ignore
        const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new {}({
            // @ts-ignore
            name: "pause",
            // @ts-ignore
            size: (64),
        }));
        const __VLS_28 = __VLS_27({
            name: "pause",
            size: (64),
        }, ...__VLS_functionalComponentArgsRest(__VLS_27));
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "hint bx-panel" },
    });
    /** @type {__VLS_StyleScopedClasses['hint']} */ ;
    /** @type {__VLS_StyleScopedClasses['bx-panel']} */ ;
    (__VLS_unwrap(t, {})[0](`bubbles.play.hint.${__VLS_unwrap(chosenControls, {})[0]}`));
    (__VLS_unwrap(t, {})[0]('bubbles.play.keys'));
    const __VLS_31 = TutorialCoach;
    // @ts-ignore
    const __VLS_32 = __VLS_asFunctionalComponent1(__VLS_31, new {}({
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
        total: (BUBBLES_TUTORIAL.value.steps.length),
        // @ts-ignore
        text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
        // @ts-ignore
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        // @ts-ignore
        praised: (tutorial.value.praised),
        // @ts-ignore
        canNext: (step.value?.kind === 'explain'),
        // @ts-ignore
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('bubbles.variants.endless') })),
    }));
    const __VLS_33 = __VLS_32({
        ...{ 'onNext': {} },
        ...{ 'onSkip': {} },
        ...{ 'onPlay': {} },
        ...{ 'onMenu': {} },
        step: (tutorial.value.index + 1),
        total: (BUBBLES_TUTORIAL.value.steps.length),
        text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        praised: (tutorial.value.praised),
        canNext: (step.value?.kind === 'explain'),
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('bubbles.variants.endless') })),
    }, ...__VLS_functionalComponentArgsRest(__VLS_32));
    let __VLS_36;
    const __VLS_37 = {
        /** @type {typeof __VLS_36.next} */
        onNext: (onNext),
    };
    void __VLS_37;
    const __VLS_38 = {
        /** @type {typeof __VLS_36.skip} */
        onSkip: (skip),
    };
    void __VLS_38;
    const __VLS_39 = {
        /** @type {typeof __VLS_36.play} */
        onPlay: (...[$event]) => {
            void $event;
            return (router.value.replace({ name: 'bubbles-play', params: { variant: 'endless' }, query: { new: '1' } }));
            // @ts-ignore
            [t, t, t, t, t, t, t, t, t, t, formatNumber, run, run, run, run, angle, view, view, bubblesSettings, chosenAimLine, chosenControls, chosenControls, keyboardAim, locked, flight, ghosts, pushKey, coachCells, coachLine, frozen, tutorial, tutorial, tutorial, tutorial, tutorial, BUBBLES_TUTORIAL, step, step, step, router,];
        },
    };
    void __VLS_39;
    const __VLS_40 = {
        /** @type {typeof __VLS_36.menu} */
        onMenu: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(returnTo, {})[0](router.value, { name: 'bubbles' }));
            // @ts-ignore
            [router, returnTo,];
        },
    };
    void __VLS_40;
    var __VLS_34;
    var __VLS_35;
    // @ts-ignore
    [];
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
