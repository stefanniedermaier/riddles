/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppButton from '@/components/AppButton.vue';
import PauseMenu from '@/components/PauseMenu.vue';
import AppDialog from '@/components/AppDialog.vue';
import AppIcon from '@/components/AppIcon.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import { recordDaily } from '@/core/daily';
import { dialogOpen } from '@/core/dialogs';
import { formatDuration } from '@/core/format';
import { t } from '@/core/i18n';
import { returnTo } from '@/core/navigation';
import { lockPortrait } from '@/core/orientation';
import { randomSeed } from '@/core/rng';
import { decodeSeed, originOf } from '@/core/seeded';
import { getVariantStats, recordFinish, recordStart } from '@/core/stats';
import { motionEnabled, resolvedTheme } from '@/core/theme';
import { requestTiltPermission } from '@/core/tilt';
import { showToast } from '@/core/toast';
import { useFixedLoop } from '@/core/useFixedLoop';
import { createWakeLock } from '@/core/wakeLock';
import { bumpVibration, fallVibration, goalVibration } from './haptics';
import { descriptor, saveSlot } from './index';
import { generateMaze } from './logic/maze';
import { DT, FALL_STEPS, newRun, step, timeOf } from './logic/physics';
import { isDifficulty } from './logic/types';
import MazeField from './MazeField.vue';
import MazeRules from './MazeRules.vue';
import { useMazeInput } from './useMazeInput';
const { defineProps, } = {};
const props = defineProps();
const router = useRouter();
/** The goal animation plays this long before the result dialog opens (with motion). */
const RESULT_MS = 1100;
/** Without a reading this long after starting, the device has no tilt sensor. */
const SENSOR_TIMEOUT_MS = 1200;
// ---------------------------------------------------------------------------
// The game: a new maze (`?new=<difficulty>`, maybe with `&seed=`) or the saved one.
function fresh(difficulty, seed) {
    const maze = generateMaze(seed, difficulty);
    return { maze, run: newRun(maze, seed) };
}
function initialGame() {
    if (isDifficulty(props.newGame)) {
        saveSlot.clear();
        return fresh(props.newGame, decodeSeed(props.seed) ?? randomSeed());
    }
    const saved = saveSlot.load();
    return saved ? { maze: generateMaze(saved.run.seed, saved.run.difficulty), run: saved.run } : null;
}
const initial = initialGame();
if (props.newGame !== undefined) {
    // Drop `?new=` right away so a reload resumes this maze instead of starting another one.
    void router.replace({ name: 'tiltmaze-play' });
}
const maze = shallowRef(initial?.maze ?? null);
/** The run is not reactive (60 steps a second); the HUD gets `hud`, updated when it changes. */
let current = initial?.run ?? null;
let previous = current;
const hud = ref({ tenths: 0, falls: current?.falls ?? 0, checkpoint: current?.checkpoint ?? -1 });
const difficulty = ref(current?.difficulty ?? 'easy');
const mazeSeed = ref(current?.seed ?? 0);
const friend = computed(() => originOf('tiltmaze', mazeSeed.value)?.friend ?? null);
const bestMs = computed(() => getVariantStats('tiltmaze', difficulty.value).bestTimeMs);
const field = ref(null);
// ---------------------------------------------------------------------------
// Controls: tilt, touch stick, keyboard.
const { useTilt, coarsePointer, sensor, rotation, inputTilt, setStick, release, keydown, keyup } = useMazeInput();
let sensorTimer;
/**
 * A low landscape screen (a phone on its side): no app bar – the board takes the whole page;
 * the HUD's pause button leads to the menu (rules, back to the Tilt Maze menu).
 */
const lowScreen = () => typeof window !== 'undefined' && window.innerWidth > window.innerHeight && window.innerHeight < 600;
const fullPage = ref(lowScreen());
function onResize() {
    fullPage.value = lowScreen();
}
// ---------------------------------------------------------------------------
// Persistence – on every pause, when hidden and when leaving (not per step).
function persist() {
    const run = current;
    if (!run || run.won || !run.started)
        return;
    const save = { run, elapsedMs: timeOf(run) };
    saveSlot.save(save);
}
// ---------------------------------------------------------------------------
// Dialogs and result
const menuOpen = ref(false);
const showRules = ref(false);
const confirmNew = ref(false);
const result = ref(null);
const showResult = ref(false);
let wonAt = null;
const blocked = computed(() => maze.value === null || dialogOpen.value || result.value !== null);
/** Announced to screen readers (flags and falls). */
const announce = ref('');
// ---------------------------------------------------------------------------
// The game loop
const wakeLock = createWakeLock();
function advance() {
    const run = current;
    const m = maze.value;
    if (!run || !m || run.won)
        return false;
    const outcome = step(run, m, inputTilt());
    previous = run;
    current = outcome.run;
    if (!run.started && outcome.run.started)
        recordStart('tiltmaze', outcome.run.difficulty);
    for (const event of outcome.events) {
        if (event.kind === 'bump')
            bumpVibration(event.speed);
        else if (event.kind === 'fall') {
            fallVibration();
            announce.value = t('tiltmaze.play.fell');
        }
        else if (event.kind === 'checkpoint')
            announce.value = t('tiltmaze.play.checkpoint', { n: event.index + 1 });
    }
    const tenths = Math.floor(timeOf(outcome.run) / 100);
    if (tenths !== hud.value.tenths ||
        outcome.run.falls !== hud.value.falls ||
        outcome.run.checkpoint !== hud.value.checkpoint) {
        hud.value = { tenths, falls: outcome.run.falls, checkpoint: outcome.run.checkpoint };
    }
    if (outcome.run.won) {
        finish(outcome.run);
        return false;
    }
    return true;
}
function draw(alpha) {
    const now = current;
    if (!now)
        return;
    const before = previous ?? now;
    const lerp = (a, b) => a + (b - a) * alpha;
    const moving = before.falling === 0 && now.falling === 0;
    field.value?.draw({
        ball: moving ? { x: lerp(before.x, now.x), y: lerp(before.y, now.y) } : { x: now.x, y: now.y },
        falling: now.falling > 0 ? 1 - now.falling / FALL_STEPS : 0,
        hole: { x: now.holeX, y: now.holeY },
        checkpoint: now.checkpoint,
        time: performance.now() / 1000,
        won: wonAt === null ? null : (performance.now() - wonAt) / 1000,
        motion: motionEnabled.value,
    });
}
const loop = useFixedLoop({ dt: DT, step: advance, draw });
/** Waiting for a tap – at the start and after every pause. */
const waiting = ref(true);
/** While the game stands still, frames are still drawn for the goal's pulse and the win. */
let idleFrame = 0;
function idle() {
    cancelAnimationFrame(idleFrame);
    draw(1);
    if (!motionEnabled.value)
        return;
    const tick = () => {
        if (loop.running.value)
            return;
        draw(1);
        if (waiting.value || (wonAt !== null && performance.now() - wonAt < RESULT_MS + 200)) {
            idleFrame = requestAnimationFrame(tick);
        }
    };
    idleFrame = requestAnimationFrame(tick);
}
function fallBackToTouch(message) {
    useTilt.value = false;
    sensor.stop();
    showToast(message, 4500);
}
/** Start or continue (a tap on the board, Space or Enter). With tilt: asks, then calibrates. */
let asking = false;
async function begin() {
    if (!current || current.won || blocked.value || loop.running.value || asking)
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
        if (blocked.value || loop.running.value)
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
    waiting.value = false;
    cancelAnimationFrame(idleFrame);
    wakeLock.acquire();
    loop.start();
}
function pause() {
    release();
    if (!loop.running.value)
        return;
    loop.pause();
    waiting.value = true;
    sensor.stop();
    wakeLock.release();
    persist();
    idle();
}
// Any dialog pauses the game (menu, rules, an update prompt …).
watch(dialogOpen, (open) => {
    if (open)
        pause();
});
function onTap() {
    if (waiting.value)
        void begin();
}
function onStick(tilt) {
    setStick(tilt);
}
function onRotation(deg) {
    rotation.value = deg;
    // The way the phone is held changed: pause, the next tap calibrates again.
    pause();
}
function finish(run) {
    wonAt = performance.now();
    loop.pause();
    sensor.stop();
    wakeLock.release();
    waiting.value = false;
    goalVibration();
    const timeMs = timeOf(run);
    const { newBestTime } = recordFinish('tiltmaze', run.difficulty, { timeMs });
    const day = originOf('tiltmaze', run.seed)?.daily;
    if (day)
        recordDaily('tiltmaze', day, { value: timeMs, kind: 'time', version: descriptor.seeded?.version ?? 1, seed: run.seed });
    saveSlot.clear();
    result.value = { timeMs, newBest: newBestTime, falls: run.falls };
    idle();
    resultTimer = setTimeout(() => (showResult.value = true), motionEnabled.value ? RESULT_MS : 0);
}
let resultTimer;
// ---------------------------------------------------------------------------
// Keyboard
function onKeydown(event) {
    if (dialogOpen.value)
        return;
    const action = keydown(event);
    if (action === 'pause')
        pause();
    else if (action && waiting.value)
        void begin();
}
function onKeyup(event) {
    keyup(event);
}
function onVisibilityChange() {
    if (document.hidden) {
        pause();
        persist();
    }
}
function onBlur() {
    pause();
}
function onScreenChange() {
    pause();
}
// ---------------------------------------------------------------------------
// Menu & dialogs
function reset(next) {
    clearTimeout(resultTimer);
    loop.pause();
    sensor.stop();
    wakeLock.release();
    maze.value = next.maze;
    current = next.run;
    previous = next.run;
    difficulty.value = next.run.difficulty;
    mazeSeed.value = next.run.seed;
    hud.value = { tenths: 0, falls: 0, checkpoint: -1 };
    wonAt = null;
    result.value = null;
    showResult.value = false;
    menuOpen.value = false;
    confirmNew.value = false;
    waiting.value = true;
    saveSlot.clear();
    idle();
}
/** The same maze from the start (the daily or a shared maze too). */
function restart() {
    if (!maze.value || !current)
        return;
    reset({ maze: maze.value, run: newRun(maze.value, current.seed) });
}
function startNew() {
    reset(fresh(difficulty.value, randomSeed()));
}
function requestNew() {
    if (current?.started && !current.won) {
        menuOpen.value = false;
        confirmNew.value = true;
    }
    else {
        startNew();
    }
}
function openRules() {
    menuOpen.value = false;
    showRules.value = true;
}
function recalibrate() {
    sensor.calibrate();
    menuOpen.value = false;
    showToast(t('tiltmaze.play.recalibrated'));
}
function toMenu() {
    menuOpen.value = false;
    showResult.value = false;
    void returnTo(router, { name: 'tiltmaze' });
}
function toHome() {
    showResult.value = false;
    void returnTo(router, { name: 'home' });
}
const timeText = computed(() => formatDuration(hud.value.tenths * 100));
const note = computed(() => {
    if (!waiting.value || result.value)
        return '';
    const fresh = hud.value.tenths === 0 && !current?.started;
    if (useTilt.value)
        return fresh ? t('tiltmaze.play.startTilt') : t('tiltmaze.play.resumeTilt');
    if (!fresh)
        return t('tiltmaze.play.resume');
    return coarsePointer ? t('tiltmaze.play.startTouch') : t('tiltmaze.play.startKeys');
});
const resultRows = computed(() => {
    const r = result.value;
    if (!r)
        return [];
    const best = bestMs.value;
    return [
        { label: t('common.time'), value: formatDuration(r.timeMs), highlight: r.newBest },
        ...(best !== undefined ? [{ label: t('common.best'), value: formatDuration(best) }] : []),
        { label: t('tiltmaze.result.falls'), value: String(r.falls) },
        { label: t('common.difficulty'), value: t(`difficulty.${difficulty.value}`) },
    ];
});
// ---------------------------------------------------------------------------
// Lifecycle
let unlockOrientation = () => { };
onMounted(() => {
    if (!current) {
        // Nothing to resume – back to the lobby.
        void router.replace({ name: 'tiltmaze' });
        return;
    }
    // The tilt needs a fixed orientation (essential, WCAG 1.3.4): portrait while the maze is
    // open, lifted again when it closes.
    unlockOrientation = lockPortrait();
    window.addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('blur', onBlur);
    window.addEventListener('pagehide', persist);
    window.addEventListener('keydown', onKeydown);
    window.addEventListener('keyup', onKeyup);
    screen.orientation?.addEventListener?.('change', onScreenChange);
    idle();
});
onBeforeUnmount(() => {
    unlockOrientation();
    clearTimeout(resultTimer);
    clearTimeout(sensorTimer);
    cancelAnimationFrame(idleFrame);
    loop.pause();
    sensor.stop();
    wakeLock.dispose();
    persist();
    window.removeEventListener('resize', onResize);
    document.removeEventListener('visibilitychange', onVisibilityChange);
    window.removeEventListener('blur', onBlur);
    window.removeEventListener('pagehide', persist);
    window.removeEventListener('keydown', onKeydown);
    window.removeEventListener('keyup', onKeyup);
    screen.orientation?.removeEventListener?.('change', onScreenChange);
});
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
const __VLS_dotValueBindings = () => ({
    fullPage: {},
    showRules: {},
    maze: {},
    menuOpen: {},
    result: {},
    hud: {},
    friend: {},
    bestMs: {},
    note: {},
    rotation: {},
    useTilt: {},
    confirmNew: {},
    router: {},
});
const __VLS_template = () => {
    const { fullPage, showRules, maze, menuOpen, result, hud, friend, bestMs, note, rotation, useTilt, confirmNew, router } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['hud--side']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud__pause']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud__pause']} */ ;
    /** @type {__VLS_StyleScopedClasses['play']} */ ;
    /** @type {__VLS_StyleScopedClasses['play']} */ ;
    /** @type {__VLS_StyleScopedClasses['field-note']} */ ;
    /** @type {__VLS_StyleScopedClasses['hint']} */ ;
    if (fullPage.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.h1, __VLS_intrinsics.h1)({
            ...{ class: "visually-hidden" },
        });
        /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
        (__VLS_unwrap(t, {})[0]('tiltmaze.name'));
    }
    else {
        const __VLS_0 = AppBar || AppBar;
        // @ts-ignore
        const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
            // @ts-ignore
            title: (__VLS_unwrap(t, {})[0]('tiltmaze.name')),
            // @ts-ignore
            backTo: ({ name: 'tiltmaze' }),
        }));
        const __VLS_2 = __VLS_1({
            title: (__VLS_unwrap(t, {})[0]('tiltmaze.name')),
            backTo: ({ name: 'tiltmaze' }),
        }, ...__VLS_functionalComponentArgsRest(__VLS_1));
        var __VLS_3;
        const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
        {
            const { actions: __VLS_6 } = __VLS_nonNull(__VLS_3.slots);
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (...[$event]) => {
                        void $event;
                        if (!!(fullPage.value))
                            throw 0;
                        return (showRules.value = true);
                        // @ts-ignore
                        [fullPage, t, t, showRules,];
                    } },
                type: "button",
                ...{ class: "icon-btn" },
                'aria-label': (__VLS_unwrap(t, {})[0]('common.rules')),
            });
            /** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
            const __VLS_7 = AppIcon;
            // @ts-ignore
            const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new {}({
                // @ts-ignore
                name: "info",
            }));
            const __VLS_9 = __VLS_8({
                name: "info",
            }, ...__VLS_functionalComponentArgsRest(__VLS_8));
            if (maze.value) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                    ...{ onClick: (...[$event]) => {
                            void $event;
                            if (!!(fullPage.value))
                                throw 0;
                            if (!(maze.value))
                                throw 0;
                            return (menuOpen.value = true);
                            // @ts-ignore
                            [t, maze, menuOpen,];
                        } },
                    type: "button",
                    ...{ class: "icon-btn" },
                    'aria-label': (__VLS_unwrap(t, {})[0]('common.pause')),
                    disabled: (result.value !== null),
                });
                /** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
                const __VLS_12 = AppIcon;
                // @ts-ignore
                const __VLS_13 = __VLS_asFunctionalComponent1(__VLS_12, new {}({
                    // @ts-ignore
                    name: "pause",
                }));
                const __VLS_14 = __VLS_13({
                    name: "pause",
                }, ...__VLS_functionalComponentArgsRest(__VLS_13));
            }
            // @ts-ignore
            [t, result,];
        }
        // @ts-ignore
        [];
    }
    if (maze.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
            ...{ class: "play" },
            ...{ class: ({ 'play--full': fullPage.value }) },
        });
        /** @type {__VLS_StyleScopedClasses['play']} */ ;
        /** @type {__VLS_StyleScopedClasses['play--full']} */ ;
        const __VLS_17 = GameBackdrop;
        // @ts-ignore
        const __VLS_18 = __VLS_asFunctionalComponent1(__VLS_17, new {}({
            // @ts-ignore
            game: "tiltmaze",
        }));
        const __VLS_19 = __VLS_18({
            game: "tiltmaze",
        }, ...__VLS_functionalComponentArgsRest(__VLS_18));
        const __VLS_22 = MazeField || MazeField;
        // @ts-ignore
        const __VLS_23 = __VLS_asFunctionalComponent1(__VLS_22, new {}({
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
            maze: (maze.value),
            // @ts-ignore
            seed: (__VLS_unwrap(mazeSeed, {})[0]),
            // @ts-ignore
            theme: (__VLS_unwrap(resolvedTheme, {})[0]),
            // @ts-ignore
            stickEnabled: (true),
        }));
        const __VLS_24 = __VLS_23({
            ...{ 'onTap': {} },
            ...{ 'onStick': {} },
            ...{ 'onMultitouch': {} },
            ...{ 'onRotation': {} },
            ref: "field",
            maze: (maze.value),
            seed: (__VLS_unwrap(mazeSeed, {})[0]),
            theme: (__VLS_unwrap(resolvedTheme, {})[0]),
            stickEnabled: (true),
        }, ...__VLS_functionalComponentArgsRest(__VLS_23));
        let __VLS_27;
        const __VLS_28 = {
            /** @type {typeof __VLS_27.tap} */
            onTap: (onTap),
        };
        void __VLS_28;
        const __VLS_29 = {
            /** @type {typeof __VLS_27.stick} */
            onStick: (onStick),
        };
        void __VLS_29;
        const __VLS_30 = {
            /** @type {typeof __VLS_27.multitouch} */
            onMultitouch: (pause),
        };
        void __VLS_30;
        const __VLS_31 = {
            /** @type {typeof __VLS_27.rotation} */
            onRotation: (onRotation),
        };
        void __VLS_31;
        var __VLS_25;
        var __VLS_26;
        const { default: __VLS_32 } = __VLS_nonNull(__VLS_25.slots);
        {
            const { hud: __VLS_33 } = __VLS_nonNull(__VLS_25.slots);
            const [{ side }] = __VLS_vSlot(__VLS_nonNull(__VLS_33));
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "hud" },
                ...{ class: ({ 'hud--side': side }) },
            });
            /** @type {__VLS_StyleScopedClasses['hud']} */ ;
            /** @type {__VLS_StyleScopedClasses['hud--side']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "hud__item hud__item--time" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
            /** @type {__VLS_StyleScopedClasses['hud__item--time']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
            (__VLS_unwrap(t, {})[0]('tiltmaze.play.time'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
                ...{ class: "tabular" },
            });
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            (__VLS_unwrap(timeText, {})[0]);
            if (maze.value.holes.length) {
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
                (hud.value.falls);
            }
            if (friend.value) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                    ...{ class: "hud__item hud__item--friend" },
                });
                /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
                /** @type {__VLS_StyleScopedClasses['hud__item--friend']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
                (__VLS_unwrap(t, {})[0]('tiltmaze.play.friend'));
                __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
                    ...{ class: "tabular" },
                });
                /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
                (friend.value.result);
            }
            else if (bestMs.value !== undefined) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                    ...{ class: "hud__item" },
                });
                /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
                (__VLS_unwrap(t, {})[0]('tiltmaze.play.best'));
                __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
                    ...{ class: "tabular" },
                });
                /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
                (__VLS_unwrap(formatDuration, {})[0](bestMs.value));
            }
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (...[$event]) => {
                        void $event;
                        if (!(maze.value))
                            throw 0;
                        return (menuOpen.value = true);
                        // @ts-ignore
                        [fullPage, t, t, t, t, maze, maze, maze, menuOpen, mazeSeed, resolvedTheme, timeText, hud, friend, friend, bestMs, bestMs, formatDuration,];
                    } },
                type: "button",
                ...{ class: "hud__pause" },
                'aria-label': (__VLS_unwrap(t, {})[0]('common.pause')),
                disabled: (result.value !== null),
            });
            /** @type {__VLS_StyleScopedClasses['hud__pause']} */ ;
            const __VLS_34 = AppIcon;
            // @ts-ignore
            const __VLS_35 = __VLS_asFunctionalComponent1(__VLS_34, new {}({
                // @ts-ignore
                name: "pause",
            }));
            const __VLS_36 = __VLS_35({
                name: "pause",
            }, ...__VLS_functionalComponentArgsRest(__VLS_35));
            // @ts-ignore
            [t, result,];
        }
        if (note.value) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "field-note" },
            });
            /** @type {__VLS_StyleScopedClasses['field-note']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            (note.value);
        }
        // @ts-ignore
        [note, note,];
        if (rotation.value === 0 && !fullPage.value) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "hint muted" },
            });
            /** @type {__VLS_StyleScopedClasses['hint']} */ ;
            /** @type {__VLS_StyleScopedClasses['muted']} */ ;
            (useTilt.value ? __VLS_unwrap(t, {})[0]('tiltmaze.play.hintTilt') : __VLS_unwrap(t, {})[0]('tiltmaze.play.hintTouch'));
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "visually-hidden" },
            'aria-live': "polite",
        });
        /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
        (__VLS_unwrap(announce, {})[0]);
    }
    const __VLS_39 = PauseMenu || PauseMenu;
    // @ts-ignore
    const __VLS_40 = __VLS_asFunctionalComponent1(__VLS_39, new {}({
        // @ts-ignore
        ...{ 'onNew': {} },
        // @ts-ignore
        ...{ 'onQuit': {} },
        // @ts-ignore
        open: (menuOpen.value),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('tiltmaze.pause.title')),
        // @ts-ignore
        newIcon: "plus",
        // @ts-ignore
        newLabel: (__VLS_unwrap(t, {})[0]('tiltmaze.pause.newGame')),
        // @ts-ignore
        quitLabel: (__VLS_unwrap(t, {})[0]('tiltmaze.play.toMenu')),
    }));
    const __VLS_41 = __VLS_40({
        ...{ 'onNew': {} },
        ...{ 'onQuit': {} },
        open: (menuOpen.value),
        title: (__VLS_unwrap(t, {})[0]('tiltmaze.pause.title')),
        newIcon: "plus",
        newLabel: (__VLS_unwrap(t, {})[0]('tiltmaze.pause.newGame')),
        quitLabel: (__VLS_unwrap(t, {})[0]('tiltmaze.play.toMenu')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_40));
    let __VLS_44;
    const __VLS_45 = {
        /** @type {typeof __VLS_44.new} */
        onNew: (requestNew),
    };
    void __VLS_45;
    const __VLS_46 = {
        /** @type {typeof __VLS_44.quit} */
        onQuit: (toMenu),
    };
    void __VLS_46;
    var __VLS_42;
    var __VLS_43;
    const { default: __VLS_47 } = __VLS_nonNull(__VLS_42.slots);
    {
        const { before: __VLS_48 } = __VLS_nonNull(__VLS_42.slots);
        if (useTilt.value) {
            const __VLS_49 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_50 = __VLS_asFunctionalComponent1(__VLS_49, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                block: true,
            }));
            const __VLS_51 = __VLS_50({
                ...{ 'onClick': {} },
                block: true,
            }, ...__VLS_functionalComponentArgsRest(__VLS_50));
            let __VLS_54;
            const __VLS_55 = {
                /** @type {typeof __VLS_54.click} */
                onClick: (recalibrate),
            };
            void __VLS_55;
            var __VLS_52;
            var __VLS_53;
            const { default: __VLS_56 } = __VLS_nonNull(__VLS_52.slots);
            (__VLS_unwrap(t, {})[0]('tiltmaze.play.recalibrate'));
            // @ts-ignore
            [fullPage, t, t, t, t, t, t, menuOpen, rotation, useTilt, useTilt, announce,];
        }
        const __VLS_57 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_58 = __VLS_asFunctionalComponent1(__VLS_57, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            icon: "restart",
            // @ts-ignore
            block: true,
        }));
        const __VLS_59 = __VLS_58({
            ...{ 'onClick': {} },
            icon: "restart",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_58));
        let __VLS_62;
        const __VLS_63 = {
            /** @type {typeof __VLS_62.click} */
            onClick: (restart),
        };
        void __VLS_63;
        var __VLS_60;
        var __VLS_61;
        const { default: __VLS_64 } = __VLS_nonNull(__VLS_60.slots);
        (__VLS_unwrap(t, {})[0]('tiltmaze.pause.restart'));
        // @ts-ignore
        [t,];
        const __VLS_65 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_66 = __VLS_asFunctionalComponent1(__VLS_65, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            icon: "info",
            // @ts-ignore
            block: true,
        }));
        const __VLS_67 = __VLS_66({
            ...{ 'onClick': {} },
            icon: "info",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_66));
        let __VLS_70;
        const __VLS_71 = {
            /** @type {typeof __VLS_70.click} */
            onClick: (openRules),
        };
        void __VLS_71;
        var __VLS_68;
        var __VLS_69;
        const { default: __VLS_72 } = __VLS_nonNull(__VLS_68.slots);
        (__VLS_unwrap(t, {})[0]('common.rules'));
        // @ts-ignore
        [t,];
        // @ts-ignore
        [];
    }
    // @ts-ignore
    [];
    const __VLS_73 = ConfirmDialog;
    // @ts-ignore
    const __VLS_74 = __VLS_asFunctionalComponent1(__VLS_73, new {}({
        // @ts-ignore
        ...{ 'onConfirm': {} },
        // @ts-ignore
        ...{ 'onCancel': {} },
        // @ts-ignore
        open: (confirmNew.value),
        // @ts-ignore
        message: (__VLS_unwrap(t, {})[0]('tiltmaze.pause.confirmNew')),
        // @ts-ignore
        confirmLabel: (__VLS_unwrap(t, {})[0]('tiltmaze.pause.newGame')),
    }));
    const __VLS_75 = __VLS_74({
        ...{ 'onConfirm': {} },
        ...{ 'onCancel': {} },
        open: (confirmNew.value),
        message: (__VLS_unwrap(t, {})[0]('tiltmaze.pause.confirmNew')),
        confirmLabel: (__VLS_unwrap(t, {})[0]('tiltmaze.pause.newGame')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_74));
    let __VLS_78;
    const __VLS_79 = {
        /** @type {typeof __VLS_78.confirm} */
        onConfirm: (startNew),
    };
    void __VLS_79;
    const __VLS_80 = {
        /** @type {typeof __VLS_78.cancel} */
        onCancel: (...[$event]) => {
            void $event;
            return (confirmNew.value = false);
            // @ts-ignore
            [t, t, confirmNew, confirmNew,];
        },
    };
    void __VLS_80;
    var __VLS_76;
    var __VLS_77;
    const __VLS_81 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_82 = __VLS_asFunctionalComponent1(__VLS_81, new {}({
        // @ts-ignore
        onMenu: (toMenu),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('tiltmaze.play.toMenu')),
        // @ts-ignore
        onHome: (toHome),
        // @ts-ignore
        open: (__VLS_unwrap(showResult, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('tiltmaze.result.title')),
        // @ts-ignore
        share: (
        // @ts-ignore
        result.value
            // @ts-ignore
            ? {
                // @ts-ignore
                game: 'tiltmaze',
                // @ts-ignore
                variant: __VLS_unwrap(difficulty, {})[0],
                // @ts-ignore
                seed: __VLS_unwrap(mazeSeed, {})[0],
                // @ts-ignore
                result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs),
                // @ts-ignore
                kind: 'time',
                // @ts-ignore
                newBest: result.value.newBest,
                // @ts-ignore
            }
            // @ts-ignore
            : undefined
        // @ts-ignore
        ),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }));
    const __VLS_83 = __VLS_82({
        onMenu: (toMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('tiltmaze.play.toMenu')),
        onHome: (toHome),
        open: (__VLS_unwrap(showResult, {})[0]),
        title: (__VLS_unwrap(t, {})[0]('tiltmaze.result.title')),
        share: (result.value
            ? {
                game: 'tiltmaze',
                variant: __VLS_unwrap(difficulty, {})[0],
                seed: __VLS_unwrap(mazeSeed, {})[0],
                result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs),
                kind: 'time',
                newBest: result.value.newBest,
            }
            : undefined),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }, ...__VLS_functionalComponentArgsRest(__VLS_82));
    var __VLS_84;
    const { default: __VLS_86 } = __VLS_nonNull(__VLS_84.slots);
    {
        const { actions: __VLS_87 } = __VLS_nonNull(__VLS_84.slots);
        const __VLS_88 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_89 = __VLS_asFunctionalComponent1(__VLS_88, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            block: true,
        }));
        const __VLS_90 = __VLS_89({
            ...{ 'onClick': {} },
            variant: "primary",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_89));
        let __VLS_93;
        const __VLS_94 = {
            /** @type {typeof __VLS_93.click} */
            onClick: (startNew),
        };
        void __VLS_94;
        var __VLS_91;
        var __VLS_92;
        const { default: __VLS_95 } = __VLS_nonNull(__VLS_91.slots);
        (__VLS_unwrap(t, {})[0]('tiltmaze.result.newMaze'));
        // @ts-ignore
        [t, t, t, t, result, result, result, result, mazeSeed, formatDuration, showResult, difficulty, resultRows,];
        // @ts-ignore
        [];
    }
    // @ts-ignore
    [];
    const __VLS_96 = AppDialog || AppDialog;
    // @ts-ignore
    const __VLS_97 = __VLS_asFunctionalComponent1(__VLS_96, new {}({
        // @ts-ignore
        ...{ 'onClose': {} },
        // @ts-ignore
        open: (showRules.value),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('tiltmaze.rules.title')),
    }));
    const __VLS_98 = __VLS_97({
        ...{ 'onClose': {} },
        open: (showRules.value),
        title: (__VLS_unwrap(t, {})[0]('tiltmaze.rules.title')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_97));
    let __VLS_101;
    const __VLS_102 = {
        /** @type {typeof __VLS_101.close} */
        onClose: (...[$event]) => {
            void $event;
            return (showRules.value = false);
            // @ts-ignore
            [t, showRules, showRules,];
        },
    };
    void __VLS_102;
    var __VLS_99;
    var __VLS_100;
    const { default: __VLS_103 } = __VLS_nonNull(__VLS_99.slots);
    const __VLS_104 = MazeRules;
    // @ts-ignore
    const __VLS_105 = __VLS_asFunctionalComponent1(__VLS_104, new {}({}));
    const __VLS_106 = __VLS_105({}, ...__VLS_functionalComponentArgsRest(__VLS_105));
    {
        const { actions: __VLS_109 } = __VLS_nonNull(__VLS_99.slots);
        const __VLS_110 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_111 = __VLS_asFunctionalComponent1(__VLS_110, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            icon: "play",
            // @ts-ignore
            block: true,
        }));
        const __VLS_112 = __VLS_111({
            ...{ 'onClick': {} },
            icon: "play",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_111));
        let __VLS_115;
        const __VLS_116 = {
            /** @type {typeof __VLS_115.click} */
            onClick: (...[$event]) => {
                void $event;
                return (router.value.push({ name: 'tiltmaze-tutorial' }));
                // @ts-ignore
                [router,];
            },
        };
        void __VLS_116;
        var __VLS_113;
        var __VLS_114;
        const { default: __VLS_117 } = __VLS_nonNull(__VLS_113.slots);
        (__VLS_unwrap(t, {})[0]('common.tutorial.start'));
        // @ts-ignore
        [t,];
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
