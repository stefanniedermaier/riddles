/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppIcon from '@/components/AppIcon.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { useFrameLoop } from '@/core/frameLoop';
import { t } from '@/core/i18n';
import { returnTo } from '@/core/navigation';
import { lockPortrait } from '@/core/orientation';
import { motionEnabled, resolvedTheme } from '@/core/theme';
import { requestTiltPermission } from '@/core/tilt';
import { showToast } from '@/core/toast';
import { currentStep, markTutorialDone, nextStep, reportEvent, startTutorial } from '@/core/tutorial';
import { useFixedLoop } from '@/core/useFixedLoop';
import { bumpVibration, fallVibration, goalVibration } from './haptics';
import { DT, FALL_STEPS, step } from './logic/physics';
import { coachCells, MAZE_TUTORIAL, settle, TUTORIAL_PACE, TUTORIAL_SEED, tutorialMaze, tutorialStart } from './logic/tutorial';
import MazeField from './MazeField.vue';
import { useMazeInput } from './useMazeInput';
/**
 * The Tilt Maze tutorial (plan 28): a small hand-made maze with one flag and one hole, rolled a
 * little slower than the game and frozen between the steps. The same controls as the game –
 * tilt where the device can, otherwise drag on the board or the arrow keys. A fall puts the
 * ball back at the flag, as in the game; nothing is lost. While the game is frozen for an
 * explanation, a pause sign lies over the board. Saves nothing (no game, no time, no stats).
 */
const router = useRouter();
/** Without a reading this long after starting, the device has no tilt sensor. */
const SENSOR_TIMEOUT_MS = 1200;
const maze = tutorialMaze();
const tutorial = ref(startTutorial());
const current = computed(() => currentStep(MAZE_TUTORIAL, tutorial.value));
const target = computed(() => (current.value?.target?.kind === 'control' ? current.value.target.id : undefined));
const field = ref(null);
/** The run is not reactive (60 steps a second); the HUD gets `falls`. */
let run = tutorialStart(maze);
let previous = run;
let wonAt = null;
const falls = ref(0);
// ---------------------------------------------------------------------------
// Controls: tilt, touch stick, keyboard (as in the game).
const { useTilt, coarsePointer, sensor, rotation, inputTilt, setStick, calmKeys, release, keydown, keyup } = useMazeInput();
let sensorTimer;
// ---------------------------------------------------------------------------
// The mark colour (`--color-mark`), read again when the theme changes.
let markColor = null;
watch(resolvedTheme, () => (markColor = null), { flush: 'post' });
function mark() {
    markColor ??= getComputedStyle(document.documentElement).getPropertyValue('--color-mark').trim() || '#fbbf24';
    return markColor;
}
// ---------------------------------------------------------------------------
// The game loop
/** Tells the tutorial; `true` when a step was completed (the game freezes). */
function report(events) {
    const before = tutorial.value.index;
    for (const event of events)
        tutorial.value = reportEvent(MAZE_TUTORIAL, tutorial.value, event);
    return tutorial.value.index !== before;
}
function advance() {
    if (run.won)
        return false;
    const outcome = step(run, maze, inputTilt());
    previous = run;
    run = outcome.run;
    for (const event of outcome.events) {
        if (event.kind === 'bump')
            bumpVibration(event.speed);
        else if (event.kind === 'fall') {
            fallVibration();
            falls.value = run.falls;
            tutorial.value = { ...tutorial.value, nudge: 'tiltmaze.tutorial.fell', praised: false };
        }
        else if (event.kind === 'goal') {
            goalVibration();
            wonAt = performance.now();
        }
    }
    return !report(outcome.events) && !run.won;
}
function draw(alpha) {
    const now = run;
    const before = previous;
    const lerp = (a, b) => a + (b - a) * alpha;
    const moving = before.falling === 0 && now.falling === 0;
    const cells = coachCells(target.value, maze);
    field.value?.draw({
        ball: moving ? { x: lerp(before.x, now.x), y: lerp(before.y, now.y) } : { x: now.x, y: now.y },
        falling: now.falling > 0 ? 1 - now.falling / FALL_STEPS : 0,
        hole: { x: now.holeX, y: now.holeY },
        checkpoint: now.checkpoint,
        time: performance.now() / 1000,
        won: wonAt === null ? null : (performance.now() - wonAt) / 1000,
        motion: motionEnabled.value,
        coach: cells.length > 0 ? { cells, color: mark() } : undefined,
    });
}
/** The game at the tutorial's pace: each physics step takes longer in real time. */
const loop = useFixedLoop({ dt: DT / TUTORIAL_PACE, step: advance, draw });
/** While the game stands still, frames are still drawn (the goal's pulse, the win). */
const idle = useFrameLoop({ tick: () => draw(1) });
watch(() => !loop.running.value && motionEnabled.value, (on) => (on ? idle.start() : idle.stop()), { immediate: true });
/** A step that waits for the ball: the first tap or key starts it. */
const rolling = computed(() => current.value?.kind === 'event');
function fallBackToTouch(message) {
    useTilt.value = false;
    sensor.stop();
    showToast(message, 4500);
}
let asking = false;
/** Start or continue (a tap on the board, a key). With tilt: asks, then calibrates. */
async function begin() {
    if (!rolling.value || run.won || loop.running.value || asking)
        return;
    if (useTilt.value) {
        // Must be asked inside the tap (iOS); a second tap while it is open does nothing.
        asking = true;
        const permission = await requestTiltPermission();
        asking = false;
        if (permission === 'denied')
            fallBackToTouch(t('tiltmaze.play.denied'));
        else if (permission === 'unavailable')
            fallBackToTouch(t('tiltmaze.play.noSensor'));
        if (!rolling.value || loop.running.value)
            return;
    }
    if (useTilt.value) {
        sensor.start();
        sensor.calibrate();
        clearTimeout(sensorTimer);
        sensorTimer = setTimeout(() => {
            if (useTilt.value && !sensor.receiving)
                fallBackToTouch(t('tiltmaze.play.noSensor'));
        }, SENSOR_TIMEOUT_MS);
    }
    loop.start();
}
function pause() {
    release();
    loop.pause();
    sensor.stop();
    draw(1);
}
// A new step: the ball lies still where it is; the game waits for the player.
watch(() => tutorial.value.index, () => {
    loop.pause();
    sensor.stop();
    run = settle(run);
    previous = run;
    calmKeys();
    draw(1);
    if (tutorial.value.done)
        markTutorialDone('tiltmaze');
});
function onTap() {
    void begin();
}
function onStick(tilt) {
    setStick(tilt);
}
function onRotation(deg) {
    rotation.value = deg;
    pause();
}
function onKeydown(event) {
    const action = keydown(event);
    if (action === 'pause')
        pause();
    else if (action)
        void begin();
}
function onKeyup(event) {
    keyup(event);
}
function onHidden() {
    if (document.hidden)
        pause();
}
let unlockOrientation = () => { };
onMounted(() => {
    // The tilt needs a fixed orientation, as in the game.
    unlockOrientation = lockPortrait();
    window.addEventListener('keydown', onKeydown);
    window.addEventListener('keyup', onKeyup);
    window.addEventListener('blur', pause);
    document.addEventListener('visibilitychange', onHidden);
    draw(1);
});
onBeforeUnmount(() => {
    unlockOrientation();
    clearTimeout(sensorTimer);
    loop.pause();
    idle.stop();
    sensor.stop();
    window.removeEventListener('keydown', onKeydown);
    window.removeEventListener('keyup', onKeyup);
    window.removeEventListener('blur', pause);
    document.removeEventListener('visibilitychange', onHidden);
});
// ---------------------------------------------------------------------------
// Coach
function onNext() {
    tutorial.value = nextStep(MAZE_TUTORIAL, tutorial.value);
}
function skip() {
    markTutorialDone('tiltmaze');
    void returnTo(router, { name: 'tiltmaze' });
}
/** Nothing to do until *Next* (or the end): the game is frozen. */
const frozen = computed(() => !rolling.value);
const note = computed(() => {
    if (!rolling.value || loop.running.value)
        return '';
    if (useTilt.value)
        return t('tiltmaze.play.startTilt');
    return coarsePointer ? t('tiltmaze.play.startTouch') : t('tiltmaze.play.startKeys');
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
const __VLS_dotValueBindings = () => ({
    note: {},
    frozen: {},
    tutorial: {},
    MAZE_TUTORIAL: {},
    current: {},
    router: {},
});
const __VLS_template = () => {
    const { note, frozen, tutorial, MAZE_TUTORIAL, current, router } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['play']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
    /** @type {__VLS_StyleScopedClasses['frozen']} */ ;
    /** @type {__VLS_StyleScopedClasses['play']} */ ;
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('tiltmaze.name') })),
        // @ts-ignore
        backTo: ({ name: 'tiltmaze' }),
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('tiltmaze.name') })),
        backTo: ({ name: 'tiltmaze' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "play" },
    });
    /** @type {__VLS_StyleScopedClasses['play']} */ ;
    const __VLS_5 = GameBackdrop;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        game: "tiltmaze",
    }));
    const __VLS_7 = __VLS_6({
        game: "tiltmaze",
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    const __VLS_10 = MazeField || MazeField;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        ...{ 'onTap': {} },
        // @ts-ignore
        ...{ 'onStick': {} },
        // @ts-ignore
        ...{ 'onMultitouch': {} },
        // @ts-ignore
        ...{ 'onRotation': {} },
        // @ts-ignore
        ref: "field",
        // @ts-ignore
        maze: (__VLS_unwrap(maze, {})[0]),
        // @ts-ignore
        seed: (__VLS_unwrap(TUTORIAL_SEED, {})[0]),
        // @ts-ignore
        theme: (__VLS_unwrap(resolvedTheme, {})[0]),
        // @ts-ignore
        stickEnabled: (true),
    }));
    const __VLS_12 = __VLS_11({
        ...{ 'onTap': {} },
        ...{ 'onStick': {} },
        ...{ 'onMultitouch': {} },
        ...{ 'onRotation': {} },
        ref: "field",
        maze: (__VLS_unwrap(maze, {})[0]),
        seed: (__VLS_unwrap(TUTORIAL_SEED, {})[0]),
        theme: (__VLS_unwrap(resolvedTheme, {})[0]),
        stickEnabled: (true),
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    let __VLS_15;
    const __VLS_16 = {
        /** @type {typeof __VLS_15.tap} */
        onTap: (onTap),
    };
    void __VLS_16;
    const __VLS_17 = {
        /** @type {typeof __VLS_15.stick} */
        onStick: (onStick),
    };
    void __VLS_17;
    const __VLS_18 = {
        /** @type {typeof __VLS_15.multitouch} */
        onMultitouch: (pause),
    };
    void __VLS_18;
    const __VLS_19 = {
        /** @type {typeof __VLS_15.rotation} */
        onRotation: (onRotation),
    };
    void __VLS_19;
    var __VLS_13;
    var __VLS_14;
    const { default: __VLS_20 } = __VLS_nonNull(__VLS_13.slots);
    {
        const { hud: __VLS_21 } = __VLS_nonNull(__VLS_13.slots);
        const [{ side }] = __VLS_vSlot(__VLS_nonNull(__VLS_21));
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "hud" },
            ...{ class: ({ 'hud--side': side }) },
        });
        /** @type {__VLS_StyleScopedClasses['hud']} */ ;
        /** @type {__VLS_StyleScopedClasses['hud--side']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__item" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
        (__VLS_unwrap(t, {})[0]('tiltmaze.play.falls'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
            ...{ class: "tabular" },
        });
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        (__VLS_unwrap(falls, {})[0]);
        if (note.value && !frozen.value) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "hud__note" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__note']} */ ;
            (note.value);
        }
        // @ts-ignore
        [t, t, t, maze, TUTORIAL_SEED, resolvedTheme, falls, note, note, frozen,];
    }
    if (frozen.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "frozen" },
            role: "img",
            'aria-label': (__VLS_unwrap(t, {})[0]('common.paused')),
        });
        /** @type {__VLS_StyleScopedClasses['frozen']} */ ;
        const __VLS_22 = AppIcon;
        // @ts-ignore
        const __VLS_23 = __VLS_asFunctionalComponent1(__VLS_22, new {}({
            // @ts-ignore
            name: "pause",
            // @ts-ignore
            size: (64),
        }));
        const __VLS_24 = __VLS_23({
            name: "pause",
            size: (64),
        }, ...__VLS_functionalComponentArgsRest(__VLS_23));
    }
    // @ts-ignore
    [t, frozen,];
    const __VLS_27 = TutorialCoach;
    // @ts-ignore
    const __VLS_28 = __VLS_asFunctionalComponent1(__VLS_27, new {}({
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
        total: (MAZE_TUTORIAL.value.steps.length),
        // @ts-ignore
        text: (current.value ? __VLS_unwrap(t, {})[0](current.value.text) : null),
        // @ts-ignore
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        // @ts-ignore
        praised: (tutorial.value.praised),
        // @ts-ignore
        canNext: (current.value?.kind === 'explain'),
        // @ts-ignore
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('difficulty.easy') })),
    }));
    const __VLS_29 = __VLS_28({
        ...{ 'onNext': {} },
        ...{ 'onSkip': {} },
        ...{ 'onPlay': {} },
        ...{ 'onMenu': {} },
        step: (tutorial.value.index + 1),
        total: (MAZE_TUTORIAL.value.steps.length),
        text: (current.value ? __VLS_unwrap(t, {})[0](current.value.text) : null),
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        praised: (tutorial.value.praised),
        canNext: (current.value?.kind === 'explain'),
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('difficulty.easy') })),
    }, ...__VLS_functionalComponentArgsRest(__VLS_28));
    let __VLS_32;
    const __VLS_33 = {
        /** @type {typeof __VLS_32.next} */
        onNext: (onNext),
    };
    void __VLS_33;
    const __VLS_34 = {
        /** @type {typeof __VLS_32.skip} */
        onSkip: (skip),
    };
    void __VLS_34;
    const __VLS_35 = {
        /** @type {typeof __VLS_32.play} */
        onPlay: (...[$event]) => {
            void $event;
            return (router.value.replace({ name: 'tiltmaze-play', query: { new: 'easy' } }));
            // @ts-ignore
            [t, t, t, t, tutorial, tutorial, tutorial, tutorial, MAZE_TUTORIAL, current, current, current, router,];
        },
    };
    void __VLS_35;
    const __VLS_36 = {
        /** @type {typeof __VLS_32.menu} */
        onMenu: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(returnTo, {})[0](router.value, { name: 'tiltmaze' }));
            // @ts-ignore
            [router, returnTo,];
        },
    };
    void __VLS_36;
    var __VLS_30;
    var __VLS_31;
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
