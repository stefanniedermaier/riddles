/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import AppButton from '@/components/AppButton.vue';
import ArcadeBar from '@/components/ArcadeBar.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import PauseMenu from '@/components/PauseMenu.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import { recordDaily } from '@/core/daily';
import { dialogOpen } from '@/core/dialogs';
import { formatNumber } from '@/core/format';
import { useFrameLoop } from '@/core/frameLoop';
import { t } from '@/core/i18n';
import { randomSeed } from '@/core/rng';
import { decodeSeed, originOf } from '@/core/seeded';
import { motionEnabled } from '@/core/theme';
import { useArcadeSession } from '@/core/useArcadeSession';
import FlyerField from './FlyerField.vue';
import FlyerRules from './FlyerRules.vue';
import { descriptor } from './index';
import { biomeOf, biomesUpTo, stretchAt } from './logic/biomes';
import { distanceOf, newRun, step } from './logic/engine';
import { isSpeed } from './logic/types';
import { chosenSpeed } from './speeds';
import { recordBestSpeed, runSlot } from './store';
import { useFlyerLoop } from './useFlyerLoop';
const { defineProps, } = {};
const props = defineProps();
/** The crash plays this long before the result dialog opens (with motion). */
const CRASH_MS = 900;
/** Light trail: one point every few steps, this many points. */
const TRAIL_EVERY = 3;
const TRAIL_LENGTH = 9;
/** The name of a new biome shows this long. */
const BANNER_MS = 2800;
/**
 * The flight itself is not reactive (60 steps a second): `current` and `previous` (for
 * drawing between two steps). The HUD gets `hud`, updated only when its numbers change.
 */
let current = null;
let previous = null;
/**
 * A shared grotto or the daily (`?seed=`, plan 19): the very same cave, flown at the speed it
 * came with (it overrides the speed setting for this flight; the setting stays).
 */
function originOfSeed(seed) {
    return originOf('caveflyer', seed);
}
const speedOf = (origin) => (isSpeed(origin?.speed) ? origin.speed : chosenSpeed.value);
/** A new flight: the shared grotto or the daily (`?seed=`), flown again; otherwise a new grotto. */
function createRun() {
    const seed = current ? originOfSeed(current.seed)?.seed : decodeSeed(props.seed);
    return newRun(seed ?? randomSeed(), speedOf(originOfSeed(seed)), props.variant);
}
// ---------------------------------------------------------------------------
// Session: a new flight (`?new=1`) or the saved one; saved on every pause and when leaving.
const slot = runSlot(props.variant);
const session = useArcadeSession({
    gameId: 'caveflyer',
    variant: props.variant,
    slot,
    newGame: props.newGame,
    params: { variant: props.variant },
    create: createRun,
    snapshot: () => (current && !current.over ? current : null),
    hasMoves: (run) => run.ticks > 0,
    abandon: () => recordRun(current),
    restart,
    pause,
    onKeydown,
    onKeyup,
});
const { menuOpen, showRules, confirmNew, result } = session;
const initial = session.initial;
current = initial;
previous = initial;
const hud = ref({ score: initial?.score ?? 0, drops: initial?.drops ?? 0, metres: initial ? distanceOf(initial) : 0 });
/** A friend's result on a shared grotto (a target in the HUD, a marker where they crashed). */
const friend = ref(initial ? (originOfSeed(initial.seed)?.friend ?? null) : null);
const hasRun = ref(initial !== null);
const speed = ref(initial?.speed ?? chosenSpeed.value);
const title = t('common.arcade.title', { game: t('caveflyer.name'), variant: t(`caveflyer.variants.${props.variant}`) });
let holding = false;
let trail = [];
const taken = new Set(initial?.taken ?? []);
const field = ref(null);
// ---------------------------------------------------------------------------
// Biomes: the name of a new one shows briefly (and is announced to screen readers).
const biomeAtRun = (run) => biomeOf(run.seed, stretchAt(run.x, run.speed, run.world), run.speed, run.world);
let stretch = initial ? stretchAt(initial.x, initial.speed, initial.world) : 0;
let biome = initial ? biomeAtRun(initial) : 'grotto';
const banner = ref(null);
let bannerTimer;
function trackBiome(run) {
    const index = stretchAt(run.x, run.speed, run.world);
    if (index === stretch)
        return;
    stretch = index;
    const next = biomeAtRun(run);
    if (next === biome)
        return;
    biome = next;
    banner.value = next;
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => (banner.value = null), BANNER_MS);
}
// ---------------------------------------------------------------------------
// Dialogs and result
const crashing = ref(false);
const bestScore = session.best(() => hud.value.score);
const blocked = computed(() => !hasRun.value || dialogOpen.value || result.value !== null || crashing.value);
// ---------------------------------------------------------------------------
// Flight
function advance() {
    const run = current;
    if (!run || run.over)
        return false;
    session.countStart(run);
    const outcome = step(run, holding);
    previous = run;
    current = outcome.run;
    for (const drop of outcome.collected) {
        taken.add(drop.id);
        if (motionEnabled.value)
            field.value?.sparkle(drop.x, drop.y, outcome.run.x);
    }
    if (outcome.run.ticks % TRAIL_EVERY === 0) {
        trail.unshift({ x: run.x, y: run.y });
        if (trail.length > TRAIL_LENGTH)
            trail.length = TRAIL_LENGTH;
    }
    trackBiome(outcome.run);
    const metres = distanceOf(outcome.run);
    if (outcome.run.score !== hud.value.score || outcome.run.drops !== hud.value.drops) {
        hud.value = { score: outcome.run.score, drops: outcome.run.drops, metres };
    }
    if (outcome.crashed) {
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
    field.value?.draw({
        seed: now.seed,
        speed: now.speed,
        world: now.world,
        x: lerp(before.x, now.x),
        y: lerp(before.y, now.y),
        vy: now.vy,
        taken,
        time: performance.now() / 1000,
        holding,
        motion: motionEnabled.value,
        trail,
        crashed: now.over,
        dark: now.variant === 'dark',
        glow: now.glow,
        marker: friend.value?.distance,
    });
}
const loop = useFlyerLoop({ step: advance, draw });
/** Waiting for the first touch – at the start and after every pause. */
const waiting = ref(true);
/**
 * While waiting, the firefly hovers in place (its wings still beat) – but only while nothing
 * covers the field: behind a dialog (pause menu, rules, an update prompt) the scene stands
 * still instead of being redrawn 60 times a second.
 */
const idle = useFrameLoop({ tick: () => draw(1) });
const idling = computed(() => waiting.value && !blocked.value && motionEnabled.value);
watch(idling, (on) => (on ? idle.start() : idle.stop()), { immediate: true });
function fly() {
    if (!current || current.over || blocked.value)
        return;
    waiting.value = false;
    loop.start();
}
function pause() {
    holding = false;
    if (!loop.running.value)
        return;
    loop.pause();
    waiting.value = true;
    session.persist();
    draw(1);
}
// Any dialog pauses the flight (menu, rules, an update prompt …).
watch(dialogOpen, (open) => {
    if (open)
        pause();
});
function onHold() {
    if (blocked.value)
        return;
    holding = true;
    if (!loop.running.value)
        fly();
}
function onRelease() {
    holding = false;
}
function recordRun(run) {
    const { newBest, improved } = session.finish(run.score);
    if (improved)
        recordBestSpeed(props.variant, run.speed);
    return newBest;
}
const shaking = ref(false);
function finish(run) {
    holding = false;
    slot.clear();
    const newBest = recordRun(run);
    // The daily grotto: the best flight of the day counts.
    const day = originOfSeed(run.seed)?.daily;
    if (day) {
        recordDaily('caveflyer', day, {
            value: run.score,
            kind: 'score',
            version: descriptor.seeded?.version ?? 1,
            seed: run.seed,
            distance: distanceOf(run),
        });
    }
    const show = () => {
        crashing.value = false;
        shaking.value = false;
        const reached = biomesUpTo(run.seed, run.x, run.speed, run.world);
        result.value = {
            score: run.score,
            best: bestScore.value,
            metres: distanceOf(run),
            drops: run.drops,
            newBest,
            biomes: [...new Set(reached)],
            last: reached[reached.length - 1] ?? 'grotto',
        };
    };
    if (motionEnabled.value) {
        crashing.value = true;
        shaking.value = true;
        field.value?.burst(run.x, run.y);
        session.later(show, CRASH_MS);
    }
    else {
        show();
    }
}
// ---------------------------------------------------------------------------
// Keyboard
function onKeydown(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === ' ' || key === 'ArrowUp') {
        // Space on a focused button presses that button instead.
        if (key === ' ' && event.target instanceof Element && event.target.closest('button'))
            return;
        event.preventDefault();
        if (!event.repeat)
            onHold();
        return;
    }
    if (key === 'p' || key === 'Escape') {
        event.preventDefault();
        if (loop.running.value)
            pause();
    }
}
function onKeyup(event) {
    if (event.key === ' ' || event.key === 'ArrowUp')
        onRelease();
}
// ---------------------------------------------------------------------------
// New flight
function restart(run) {
    loop.pause();
    holding = false;
    crashing.value = false;
    shaking.value = false;
    waiting.value = true;
    current = run;
    previous = run;
    trail = [];
    taken.clear();
    hud.value = { score: run.score, drops: run.drops, metres: distanceOf(run) };
    speed.value = run.speed;
    stretch = stretchAt(run.x, run.speed, run.world);
    biome = biomeAtRun(run);
    banner.value = null;
    friend.value = originOfSeed(run.seed)?.friend ?? null;
    draw(1);
}
const resultRows = computed(() => {
    const r = result.value;
    if (!r)
        return [];
    return [
        { label: t('common.score'), value: formatNumber(r.score), highlight: r.newBest },
        { label: t('common.best'), value: formatNumber(r.best) },
        { label: t('caveflyer.result.distance'), value: t('caveflyer.play.metres', { n: formatNumber(r.metres) }) },
        { label: t('caveflyer.result.drops'), value: formatNumber(r.drops) },
        { label: t('caveflyer.result.speed'), value: t(`caveflyer.speeds.${speed.value}`) },
    ];
});
onMounted(() => draw(1));
onBeforeUnmount(() => {
    clearTimeout(bannerTimer);
    loop.pause();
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
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
const __VLS_dotValueBindings = () => ({
    result: {},
    menuOpen: {},
    hasRun: {},
    hud: {},
    friend: {},
    banner: {},
    waiting: {},
    crashing: {},
    session: {},
    current: {},
});
const __VLS_template = () => {
    const { result, menuOpen, hasRun, hud, friend, banner, waiting, crashing, session, current } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['hud__panel']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud__panel']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud__panel--score']} */ ;
    /** @type {__VLS_StyleScopedClasses['field-note']} */ ;
    /** @type {__VLS_StyleScopedClasses['biome-banner']} */ ;
    /** @type {__VLS_StyleScopedClasses['biome-banner']} */ ;
    /** @type {__VLS_StyleScopedClasses['play--shake']} */ ;
    /** @type {__VLS_StyleScopedClasses['flyer-field']} */ ;
    const __VLS_0 = ArcadeBar || ArcadeBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        ...{ 'onPause': {} },
        // @ts-ignore
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(title, {})[0]),
        // @ts-ignore
        backTo: ({ name: 'caveflyer' }),
        // @ts-ignore
        tutorial: ({ name: 'caveflyer-tutorial' }),
        // @ts-ignore
        canPause: (hasRun.value),
        // @ts-ignore
        pauseDisabled: (result.value !== null),
    }));
    const __VLS_2 = __VLS_1({
        ...{ 'onPause': {} },
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        title: (__VLS_unwrap(title, {})[0]),
        backTo: ({ name: 'caveflyer' }),
        tutorial: ({ name: 'caveflyer-tutorial' }),
        canPause: (hasRun.value),
        pauseDisabled: (result.value !== null),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    let __VLS_5;
    const __VLS_6 = {
        /** @type {typeof __VLS_5.pause} */
        onPause: (...[$event]) => {
            void $event;
            return (menuOpen.value = true);
            // @ts-ignore
            [showRules, title, hasRun, result, menuOpen,];
        },
    };
    void __VLS_6;
    var __VLS_3;
    var __VLS_4;
    const { default: __VLS_7 } = __VLS_nonNull(__VLS_3.slots);
    const __VLS_8 = FlyerRules;
    // @ts-ignore
    const __VLS_9 = __VLS_asFunctionalComponent1(__VLS_8, new {}({}));
    const __VLS_10 = __VLS_9({}, ...__VLS_functionalComponentArgsRest(__VLS_9));
    // @ts-ignore
    [];
    if (hasRun.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
            ...{ class: "play" },
            ...{ class: ({ 'play--shake': __VLS_unwrap(shaking, {})[0] }) },
        });
        /** @type {__VLS_StyleScopedClasses['play']} */ ;
        /** @type {__VLS_StyleScopedClasses['play--shake']} */ ;
        const __VLS_13 = GameBackdrop;
        // @ts-ignore
        const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new {}({
            // @ts-ignore
            game: "caveflyer",
        }));
        const __VLS_15 = __VLS_14({
            game: "caveflyer",
        }, ...__VLS_functionalComponentArgsRest(__VLS_14));
        const __VLS_18 = FlyerField || FlyerField;
        // @ts-ignore
        const __VLS_19 = __VLS_asFunctionalComponent1(__VLS_18, new {}({
            // @ts-ignore
            ...{ 'onHold': {} },
            // @ts-ignore
            ...{ 'onRelease': {} },
            // @ts-ignore
            ...{ 'onMultitouch': {} },
            // @ts-ignore
            ref: "field",
        }));
        const __VLS_20 = __VLS_19({
            ...{ 'onHold': {} },
            ...{ 'onRelease': {} },
            ...{ 'onMultitouch': {} },
            ref: "field",
        }, ...__VLS_functionalComponentArgsRest(__VLS_19));
        let __VLS_23;
        const __VLS_24 = {
            /** @type {typeof __VLS_23.hold} */
            onHold: (onHold),
        };
        void __VLS_24;
        const __VLS_25 = {
            /** @type {typeof __VLS_23.release} */
            onRelease: (onRelease),
        };
        void __VLS_25;
        const __VLS_26 = {
            /** @type {typeof __VLS_23.multitouch} */
            onMultitouch: (pause),
        };
        void __VLS_26;
        var __VLS_21;
        var __VLS_22;
        const { default: __VLS_27 } = __VLS_nonNull(__VLS_21.slots);
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "hud" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['hud']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__panel hud__panel--score" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__panel']} */ ;
        /** @type {__VLS_StyleScopedClasses['hud__panel--score']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
        (__VLS_unwrap(t, {})[0]('common.score'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
            ...{ class: "tabular" },
        });
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        (__VLS_unwrap(formatNumber, {})[0](hud.value.score));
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
        (__VLS_unwrap(formatNumber, {})[0](hud.value.drops));
        if (friend.value) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "hud__panel hud__panel--friend" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__panel']} */ ;
            /** @type {__VLS_StyleScopedClasses['hud__panel--friend']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
            (__VLS_unwrap(t, {})[0]('caveflyer.play.friend'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
                ...{ class: "tabular" },
            });
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            (friend.value.result);
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__panel" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__panel']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
        (__VLS_unwrap(t, {})[0]('caveflyer.play.best'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
            ...{ class: "tabular" },
        });
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        (__VLS_unwrap(formatNumber, {})[0](__VLS_unwrap(bestScore, {})[0]));
        if (banner.value) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                key: (banner.value),
                ...{ class: "biome-banner" },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['biome-banner']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            (__VLS_unwrap(t, {})[0](`caveflyer.biomes.${banner.value}`));
        }
        if (waiting.value && !crashing.value && result.value === null) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "field-note" },
            });
            /** @type {__VLS_StyleScopedClasses['field-note']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            (hud.value.metres === 0 && hud.value.drops === 0 ? __VLS_unwrap(t, {})[0]('caveflyer.play.start') : __VLS_unwrap(t, {})[0]('caveflyer.play.resume'));
        }
        // @ts-ignore
        [hasRun, result, shaking, t, t, t, t, t, t, t, formatNumber, formatNumber, formatNumber, hud, hud, hud, hud, friend, friend, bestScore, banner, banner, banner, waiting, crashing,];
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "hint muted" },
        });
        /** @type {__VLS_StyleScopedClasses['hint']} */ ;
        /** @type {__VLS_StyleScopedClasses['muted']} */ ;
        (__VLS_unwrap(t, {})[0]('caveflyer.play.hint'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "visually-hidden" },
            'aria-live': "polite",
        });
        /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
        (banner.value ? __VLS_unwrap(t, {})[0]('caveflyer.play.entered', { biome: __VLS_unwrap(t, {})[0](`caveflyer.biomes.${banner.value}`) }) : '');
    }
    const __VLS_28 = PauseMenu;
    // @ts-ignore
    const __VLS_29 = __VLS_asFunctionalComponent1(__VLS_28, new {}({
        // @ts-ignore
        ...{ 'onNew': {} },
        // @ts-ignore
        ...{ 'onConfirmed': {} },
        // @ts-ignore
        ...{ 'onQuit': {} },
        // @ts-ignore
        open: (menuOpen.value),
        // @ts-ignore
        confirm: (__VLS_unwrap(confirmNew, {})[0]),
        // @ts-ignore
        newLabel: (__VLS_unwrap(t, {})[0]('caveflyer.pause.newGame')),
        // @ts-ignore
        confirmMessage: (__VLS_unwrap(t, {})[0]('caveflyer.pause.confirmNew')),
    }));
    const __VLS_30 = __VLS_29({
        ...{ 'onNew': {} },
        ...{ 'onConfirmed': {} },
        ...{ 'onQuit': {} },
        open: (menuOpen.value),
        confirm: (__VLS_unwrap(confirmNew, {})[0]),
        newLabel: (__VLS_unwrap(t, {})[0]('caveflyer.pause.newGame')),
        confirmMessage: (__VLS_unwrap(t, {})[0]('caveflyer.pause.confirmNew')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_29));
    let __VLS_33;
    const __VLS_34 = {
        /** @type {typeof __VLS_33.new} */
        onNew: (session.value.requestNew),
    };
    void __VLS_34;
    const __VLS_35 = {
        /** @type {typeof __VLS_33.confirmed} */
        onConfirmed: (session.value.startNew),
    };
    void __VLS_35;
    const __VLS_36 = {
        /** @type {typeof __VLS_33.quit} */
        onQuit: (session.value.toMenu),
    };
    void __VLS_36;
    var __VLS_31;
    var __VLS_32;
    const __VLS_37 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_38 = __VLS_asFunctionalComponent1(__VLS_37, new {}({
        // @ts-ignore
        onMenu: (session.value.toMenu),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('caveflyer.result.menu')),
        // @ts-ignore
        onHome: (session.value.toHome),
        // @ts-ignore
        open: (result.value !== null),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('caveflyer.result.gameOver')),
        // @ts-ignore
        share: (
        // @ts-ignore
        result.value && current.value
            // @ts-ignore
            ? {
                // @ts-ignore
                game: 'caveflyer',
                // @ts-ignore
                variant: __VLS_ctx.variant,
                // @ts-ignore
                result: __VLS_unwrap(formatNumber, {})[0](result.value.score),
                // @ts-ignore
                kind: 'score',
                // @ts-ignore
                newBest: result.value.newBest,
                // @ts-ignore
                seed: current.value.seed,
                // @ts-ignore
                distance: result.value.metres,
                // @ts-ignore
                speed: current.value.speed,
                // @ts-ignore
            }
            // @ts-ignore
            : undefined
        // @ts-ignore
        ),
        // @ts-ignore
        celebrate: (result.value?.newBest ?? false),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }));
    const __VLS_39 = __VLS_38({
        onMenu: (session.value.toMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('caveflyer.result.menu')),
        onHome: (session.value.toHome),
        open: (result.value !== null),
        title: (__VLS_unwrap(t, {})[0]('caveflyer.result.gameOver')),
        share: (result.value && current.value
            ? {
                game: 'caveflyer',
                variant: __VLS_ctx.variant,
                result: __VLS_unwrap(formatNumber, {})[0](result.value.score),
                kind: 'score',
                newBest: result.value.newBest,
                seed: current.value.seed,
                distance: result.value.metres,
                speed: current.value.speed,
            }
            : undefined),
        celebrate: (result.value?.newBest ?? false),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }, ...__VLS_functionalComponentArgsRest(__VLS_38));
    var __VLS_40;
    const { default: __VLS_42 } = __VLS_nonNull(__VLS_40.slots);
    {
        const { actions: __VLS_43 } = __VLS_nonNull(__VLS_40.slots);
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
        if (result.value && result.value.biomes.length > 1) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "reached" },
            });
            /** @type {__VLS_StyleScopedClasses['reached']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "reached__dots" },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['reached__dots']} */ ;
            const __VLS_44 = __VLS_tryAsConstant((result.value.biomes));
            for (const [b] of __VLS_vFor(__VLS_nonNull(__VLS_44))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                    key: (b),
                    ...{ class: "reached__dot" },
                    ...{ class: (`reached__dot--${b}`) },
                });
                /** @type {__VLS_StyleScopedClasses['reached__dot']} */ ;
                // @ts-ignore
                [result, result, result, result, result, result, result, result, result, result, menuOpen, t, t, t, t, t, t, t, t, formatNumber, banner, banner, confirmNew, session, session, session, session, session, current, current, current, variant, resultRows,];
            }
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            (__VLS_unwrap(t, {})[0]('caveflyer.result.reached', { biome: __VLS_unwrap(t, {})[0](`caveflyer.biomes.${result.value.last}`), n: result.value.biomes.length }));
        }
        const __VLS_45 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_46 = __VLS_asFunctionalComponent1(__VLS_45, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            block: true,
        }));
        const __VLS_47 = __VLS_46({
            ...{ 'onClick': {} },
            variant: "primary",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_46));
        let __VLS_50;
        const __VLS_51 = {
            /** @type {typeof __VLS_50.click} */
            onClick: (session.value.startNew),
        };
        void __VLS_51;
        var __VLS_48;
        var __VLS_49;
        const { default: __VLS_52 } = __VLS_nonNull(__VLS_48.slots);
        (__VLS_unwrap(t, {})[0]('caveflyer.result.playAgain'));
        // @ts-ignore
        [result, result, t, t, t, session,];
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
