/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onMounted, ref, shallowRef, watch } from 'vue';
import AppButton from '@/components/AppButton.vue';
import ArcadeBar from '@/components/ArcadeBar.vue';
import ArcadeMain from '@/components/ArcadeMain.vue';
import PauseMenu from '@/components/PauseMenu.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import { dialogOpen } from '@/core/dialogs';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { randomSeed } from '@/core/rng';
import { motionEnabled } from '@/core/theme';
import { useArcadeSession } from '@/core/useArcadeSession';
import BubblesBoard from './BubblesBoard.vue';
import BubblesGoal from './BubblesGoal.vue';
import BubblesRules from './BubblesRules.vue';
import SpaceBackdrop from './SpaceBackdrop.vue';
import { comboMultiplier, dropInterval, hold, levelBonus, lowestRow, shotsPerRow, newRun, shoot, swap, tick, } from './logic/engine';
import { BOARD_HEIGHT, centre, COLS, LIMIT } from './logic/grid';
import { getLevel } from './logic/levels';
import { clampAngle } from './logic/trace';
import { BOMB } from './logic/types';
import { chosenAimLine, chosenControls, chosenSpeed } from './options';
import { levelProgress, recordBestSpeed, recordLevelWin, runSlot } from './store';
import { useCeilingClock } from './useCeilingClock';
const { defineProps, } = {};
const props = defineProps();
/** How long pops and falls play before the result dialog opens (with motion). */
const END_DELAY_MS = 750;
/** Ghosts (popped, falling bubbles) are removed after this. */
const GHOST_MS = 1000;
// ---------------------------------------------------------------------------
// Run setup: a new run (`?new=1`) or the saved one of this mode.
function createRun() {
    if (props.variant === 'levels')
        return newRun('levels', 0, { level: getLevel(levelProgress.value.level) });
    return newRun(props.variant, randomSeed(), { speed: chosenSpeed.value });
}
/**
 * Time on the ceiling clock (time mode). Not reactive – it changes every frame: the run on
 * screen keeps the value of its last change, the HUD gets whole seconds (`dropIn`), and a
 * saved run gets the exact value.
 */
let clockMs = 0;
// ---------------------------------------------------------------------------
// Session: a new run (`?new=1`) or the saved one of this mode; saved after every shot, on
// every pause and when leaving.
const slot = runSlot(props.variant);
const session = useArcadeSession({
    gameId: 'bubbles',
    variant: props.variant,
    slot,
    newGame: props.newGame,
    params: { variant: props.variant },
    create: createRun,
    snapshot,
    hasMoves: (current) => current.shots > 0 || current.clockMs > 0,
    // A level is not scored until it is won.
    abandon: () => {
        if (props.variant !== 'levels')
            recordScore(run.value);
    },
    confirmNew: () => props.variant !== 'levels' && !!run.value && run.value.shots > 0 && !run.value.over,
    restart: reset,
    pause,
    onKeydown,
});
const { menuOpen, showRules, confirmNew, result } = session;
const run = shallowRef(session.initial);
clockMs = session.initial?.clockMs ?? 0;
const title = computed(() => t('common.arcade.title', {
    game: t('bubbles.name'),
    variant: run.value && props.variant === 'levels' ? t('bubbles.play.level', { level: run.value.level }) : t(`bubbles.variants.${props.variant}`),
}));
/** What the board shows: the field before a shot until the bubble has landed. */
const view = shallowRef(run.value);
// ---------------------------------------------------------------------------
// Persistence
/** A shot in flight: its outcome is applied when the bubble lands. */
let pending = null;
/** The run to save: the outcome of a shot in flight counts, with the clock's exact time. */
function snapshot() {
    const current = pending?.outcome.run ?? run.value;
    if (!current || current.over)
        return null;
    return current.clockMs === clockMs ? current : { ...current, clockMs };
}
// ---------------------------------------------------------------------------
// Result
const ending = ref(false);
const bestScore = session.best(() => run.value?.score ?? 0);
// ---------------------------------------------------------------------------
// Clock (time mode)
/** The player paused the time mode (or it paused itself); a tap continues. */
const paused = ref(false);
const blocked = computed(() => !run.value || run.value.over || dialogOpen.value || result.value !== null || ending.value);
/** Endless: shots until the next row comes in (a miss takes two). */
const toNextRow = computed(() => (run.value ? Math.max(0, shotsPerRow(run.value.rows) - run.value.misses) : 0));
const clockStarted = computed(() => !!run.value && (run.value.shots > 0 || run.value.clockMs > 0));
const clock = useCeilingClock({
    tick: (ms) => {
        const current = run.value;
        // A shot in flight is resolved against the field it was fired at: the clock waits for it.
        if (!current || pending)
            return;
        clockMs += ms;
        if (clockMs < dropInterval(current)) {
            syncDropIn();
            return;
        }
        // The ceiling comes down: only now does the run on screen change.
        const outcome = tick({ ...current, clockMs }, 0);
        clockMs = outcome.run.clockMs;
        run.value = outcome.run;
        syncDropIn();
        if (outcome.pushed) {
            view.value = outcome.run;
            pushKey.value++;
            if (outcome.run.over)
                finishRun(outcome.run);
            else
                session.persist();
        }
    },
});
const clockShouldRun = computed(() => props.variant === 'time' && clockStarted.value && !blocked.value && !paused.value);
watch(clockShouldRun, (on) => (on ? clock.start() : clock.pause()), { immediate: true });
function pause() {
    if (props.variant !== 'time' || !clockStarted.value || blocked.value)
        return;
    paused.value = true;
    session.persist();
}
/** Seconds until the ceiling comes down (updated when the whole second changes). */
const dropIn = ref(0);
function syncDropIn() {
    const current = run.value;
    const seconds = current ? Math.max(0, Math.ceil((dropInterval(current) - clockMs) / 1000)) : 0;
    if (dropIn.value !== seconds)
        dropIn.value = seconds;
}
// The interval depends on the rows pushed so far (and a new run starts the clock again).
watch(run, syncDropIn, { immediate: true });
// ---------------------------------------------------------------------------
// Shots
const angle = ref(90);
/** Keyboard players see the aim line all the time. */
const keyboardAim = ref(false);
const flight = shallowRef(null);
const ghosts = ref([]);
const pushKey = ref(0);
/** Screen readers: what a shot did (polite). */
const summary = ref('');
let ids = 0;
const locked = computed(() => blocked.value || flight.value !== null || paused.value);
function onShoot(at) {
    const current = run.value;
    if (!current || locked.value)
        return;
    const outcome = shoot(current, at);
    if (outcome.cell < 0)
        return;
    session.countStart(snapshot() ?? current);
    pending = { outcome, parity: current.parity };
    flight.value = { id: ++ids, points: outcome.path, value: outcome.shot };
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
    if (outcome.pushed)
        pushKey.value++;
    const added = [
        ...outcome.popped.map((b, i) => ({ id: ++ids, ...centre(b.cell, parity), value: b.value, kind: 'pop', delay: i * 22 })),
        ...outcome.fallen.map((b, i) => ({ id: ++ids, ...centre(b.cell, parity), value: b.value, kind: 'fall', delay: 80 + (i % 6) * 30 })),
    ];
    if (outcome.shot === BOMB) {
        added.unshift({ id: ++ids, ...centre(outcome.cell, parity), value: BOMB, kind: 'blast', delay: 0 });
    }
    if (added.length > 0 && motionEnabled.value) {
        ghosts.value = [...ghosts.value, ...added];
        const gone = new Set(added.map((g) => g.id));
        session.later(() => (ghosts.value = ghosts.value.filter((g) => !gone.has(g.id))), GHOST_MS);
    }
    celebrate(outcome, parity);
    const left = outcome.run.cells.filter((value) => value >= 0).length;
    summary.value =
        outcome.popped.length > 0
            ? t('bubbles.play.summary', { popped: outcome.popped.length, fallen: outcome.fallen.length, left })
            : t('bubbles.play.missed', { left });
    if (danger.value)
        summary.value += ` ${t('bubbles.play.danger')}`;
    if (outcome.run.over)
        finishRun(outcome.run);
    else
        session.persist();
}
const popups = ref([]);
const praise = ref(null);
const scoreBump = ref(0);
function praiseFor(removed, cleared) {
    if (cleared)
        return 'cleared';
    if (removed >= 24)
        return 'supernova';
    if (removed >= 16)
        return 'stellar';
    if (removed >= 10)
        return 'great';
    if (removed >= 6)
        return 'nice';
    return null;
}
function celebrate(outcome, parity) {
    if (outcome.points <= 0)
        return;
    scoreBump.value++;
    const at = centre(outcome.cell, parity);
    const popup = {
        id: ++ids,
        // Kept inside the field, so the number never runs into the HUD or off the side.
        left: `${(Math.min(Math.max(at.x, 1.2), COLS - 1.2) / COLS) * 100}%`,
        top: `${(Math.max(at.y, 2.4) / BOARD_HEIGHT) * 100}%`,
        text: `+${formatNumber(outcome.points)}`,
        combo: outcome.run.combo >= 2 ? t('bubbles.play.combo', { n: formatNumber(comboMultiplier(outcome.run.combo)) }) : '',
    };
    popups.value = [...popups.value, popup];
    session.later(() => (popups.value = popups.value.filter((p) => p.id !== popup.id)), 1100);
    const word = praiseFor(outcome.popped.length + outcome.fallen.length, outcome.cleared);
    if (word) {
        const current = { id: ++ids, word };
        praise.value = current;
        session.later(() => {
            if (praise.value?.id === current.id)
                praise.value = null;
        }, 1300);
    }
}
function onSwap() {
    if (!run.value || locked.value)
        return;
    run.value = swap(run.value);
    session.persist();
}
function onHold() {
    if (!run.value || locked.value)
        return;
    run.value = hold(run.value);
    session.persist();
}
/** The field is one row away from the danger line. */
const danger = computed(() => !!view.value && lowestRow(view.value.cells) >= LIMIT - 2);
// ---------------------------------------------------------------------------
// Result
function recordScore(current) {
    const { newBest, improved } = session.finish(current.score);
    if (props.variant === 'time' && improved)
        recordBestSpeed(current.speed);
    return newBest;
}
function finishRun(current) {
    clock.pause();
    slot.clear();
    let outcome;
    if (props.variant === 'levels') {
        if (current.won) {
            const bonus = levelBonus(current);
            const total = current.score + bonus;
            recordLevelWin(current.level);
            session.finish(total);
            outcome = { kind: 'won', level: current.level, score: current.score, bonus, total, shots: current.shots };
        }
        else {
            outcome = { kind: 'lost', level: current.level, score: current.score };
        }
    }
    else {
        const newBest = recordScore(current);
        outcome = { kind: 'over', score: current.score, best: bestScore.value, shots: current.shots, newBest };
    }
    const show = () => {
        ending.value = false;
        result.value = outcome;
    };
    if (motionEnabled.value) {
        ending.value = true;
        session.later(show, END_DELAY_MS);
    }
    else {
        show();
    }
}
// ---------------------------------------------------------------------------
// Keyboard
function onKeydown(event) {
    const target = event.target instanceof Element ? event.target : null;
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const step = event.shiftKey ? 0.5 : 2;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
        event.preventDefault();
        keyboardAim.value = true;
        angle.value = clampAngle(angle.value + (key === 'ArrowLeft' ? step : -step));
        return;
    }
    if (key === ' ' || key === 'Enter' || key === 'ArrowUp') {
        // Space / Enter on a focused button presses that button instead.
        if (key !== 'ArrowUp' && target?.closest('button'))
            return;
        event.preventDefault();
        if (paused.value)
            paused.value = false;
        else
            onShoot(angle.value);
        return;
    }
    if (key === 'x') {
        event.preventDefault();
        onSwap();
        return;
    }
    if (key === 'c') {
        event.preventDefault();
        onHold();
        return;
    }
    if (key === 'p' || key === 'Escape') {
        event.preventDefault();
        if (props.variant === 'time' && !paused.value)
            pause();
        else if (key === 'p')
            paused.value = false;
    }
}
function onTap() {
    if (paused.value && !blocked.value)
        paused.value = false;
}
// ---------------------------------------------------------------------------
// Menu & dialogs
function reset(next) {
    pending = null;
    flight.value = null;
    ghosts.value = [];
    popups.value = [];
    praise.value = null;
    ending.value = false;
    paused.value = false;
    summary.value = '';
    clockMs = next.clockMs;
    run.value = next;
    view.value = next;
}
/** Plays the current level (the next one after a win, the same one after a loss). */
function playCurrentLevel() {
    session.replace(createRun());
}
const resultTitle = computed(() => {
    switch (result.value?.kind) {
        case 'won':
            return t('bubbles.result.levelComplete');
        case 'lost':
            return t('bubbles.result.levelFailed');
        default:
            return t('bubbles.result.gameOver');
    }
});
const resultRows = computed(() => {
    const r = result.value;
    if (!r)
        return [];
    if (r.kind === 'won') {
        return [
            { label: t('bubbles.result.level'), value: formatNumber(r.level) },
            { label: t('common.score'), value: formatNumber(r.score) },
            { label: t('bubbles.result.bonus'), value: formatNumber(r.bonus) },
            { label: t('bubbles.result.total'), value: formatNumber(r.total), highlight: true },
            { label: t('bubbles.result.shots'), value: formatNumber(r.shots) },
        ];
    }
    if (r.kind === 'lost') {
        return [
            { label: t('bubbles.result.level'), value: formatNumber(r.level) },
            { label: t('common.score'), value: formatNumber(r.score) },
        ];
    }
    const rows = [
        { label: t('common.score'), value: formatNumber(r.score), highlight: r.newBest },
        { label: t('common.best'), value: formatNumber(r.best) },
        { label: t('bubbles.result.shots'), value: formatNumber(r.shots) },
    ];
    if (props.variant === 'time' && run.value)
        rows.push({ label: t('bubbles.result.speed'), value: t(`bubbles.speeds.${run.value.speed}`) });
    return rows;
});
const share = computed(() => {
    const r = result.value;
    if (!r || r.kind === 'lost')
        return undefined;
    return {
        game: 'bubbles',
        variant: props.variant,
        result: formatNumber(r.kind === 'won' ? r.total : r.score),
        kind: 'score',
        newBest: r.kind === 'over' && r.newBest,
    };
});
// A resumed time run waits for a tap before the ceiling moves again.
onMounted(() => {
    if (props.variant === 'time' && clockStarted.value)
        paused.value = true;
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
void {};
void {};
void {};
void {};
void {};
void {};
void {};
const __VLS_dotValueBindings = () => ({
    run: {},
    result: {},
    menuOpen: {},
    view: {},
    bubblesSettings: {},
    paused: {},
    clockStarted: {},
    praise: {},
    session: {},
});
const __VLS_template = () => {
    const { run, result, menuOpen, view, bubblesSettings, paused, clockStarted, praise, session } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['hud__pips']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud__pips']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud__stat--warn']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud__pips']} */ ;
    /** @type {__VLS_StyleScopedClasses['on']} */ ;
    /** @type {__VLS_StyleScopedClasses['board-note']} */ ;
    /** @type {__VLS_StyleScopedClasses['popup']} */ ;
    /** @type {__VLS_StyleScopedClasses['popup']} */ ;
    /** @type {__VLS_StyleScopedClasses['popup']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud__value--bump']} */ ;
    /** @type {__VLS_StyleScopedClasses['praise-enter-active']} */ ;
    /** @type {__VLS_StyleScopedClasses['popups']} */ ;
    const __VLS_0 = SpaceBackdrop;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({}));
    const __VLS_2 = __VLS_1({}, ...__VLS_functionalComponentArgsRest(__VLS_1));
    const __VLS_5 = ArcadeBar || ArcadeBar;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        ...{ 'onPause': {} },
        // @ts-ignore
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(title, {})[0]),
        // @ts-ignore
        backTo: ({ name: 'bubbles' }),
        // @ts-ignore
        tutorial: ({ name: 'bubbles-tutorial' }),
        // @ts-ignore
        canPause: (run.value !== null),
        // @ts-ignore
        pauseDisabled: (result.value !== null),
    }));
    const __VLS_7 = __VLS_6({
        ...{ 'onPause': {} },
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        title: (__VLS_unwrap(title, {})[0]),
        backTo: ({ name: 'bubbles' }),
        tutorial: ({ name: 'bubbles-tutorial' }),
        canPause: (run.value !== null),
        pauseDisabled: (result.value !== null),
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    let __VLS_10;
    const __VLS_11 = {
        /** @type {typeof __VLS_10.pause} */
        onPause: (...[$event]) => {
            void $event;
            return (menuOpen.value = true);
            // @ts-ignore
            [showRules, title, run, result, menuOpen,];
        },
    };
    void __VLS_11;
    var __VLS_8;
    var __VLS_9;
    const { default: __VLS_12 } = __VLS_nonNull(__VLS_8.slots);
    const __VLS_13 = BubblesRules;
    // @ts-ignore
    const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new {}({}));
    const __VLS_15 = __VLS_14({}, ...__VLS_functionalComponentArgsRest(__VLS_14));
    // @ts-ignore
    [];
    if (run.value && view.value) {
        const __VLS_18 = ArcadeMain || ArcadeMain;
        // @ts-ignore
        const __VLS_19 = __VLS_asFunctionalComponent1(__VLS_18, new {}({}));
        const __VLS_20 = __VLS_19({}, ...__VLS_functionalComponentArgsRest(__VLS_19));
        var __VLS_21;
        const { default: __VLS_23 } = __VLS_nonNull(__VLS_21.slots);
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
            key: (__VLS_unwrap(scoreBump, {})[0]),
            ...{ class: "hud__value bx-value tabular" },
            ...{ class: ({ 'hud__value--bump': __VLS_unwrap(scoreBump, {})[0] > 0 }) },
        });
        /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
        /** @type {__VLS_StyleScopedClasses['bx-value']} */ ;
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        /** @type {__VLS_StyleScopedClasses['hud__value--bump']} */ ;
        (__VLS_unwrap(formatNumber, {})[0](run.value.score));
        if (__VLS_ctx.variant === 'endless') {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "hud__stat bx-panel" },
                ...{ class: ({ 'hud__stat--warn': __VLS_unwrap(toNextRow, {})[0] <= 2 }) },
            });
            /** @type {__VLS_StyleScopedClasses['hud__stat']} */ ;
            /** @type {__VLS_StyleScopedClasses['bx-panel']} */ ;
            /** @type {__VLS_StyleScopedClasses['hud__stat--warn']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "bx-label" },
            });
            /** @type {__VLS_StyleScopedClasses['bx-label']} */ ;
            (__VLS_unwrap(t, {})[0]('bubbles.play.misses'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "hud__pips" },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['hud__pips']} */ ;
            const __VLS_24 = __VLS_tryAsConstant((__VLS_unwrap(shotsPerRow, {})[0](run.value.rows)));
            for (const [n] of __VLS_vFor(__VLS_nonNull(__VLS_24))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.i)({
                    key: (n),
                    ...{ class: ({ on: n <= __VLS_unwrap(toNextRow, {})[0] }) },
                });
                /** @type {__VLS_StyleScopedClasses['on']} */ ;
                // @ts-ignore
                [run, run, run, view, t, t, scoreBump, scoreBump, formatNumber, variant, toNextRow, toNextRow, shotsPerRow,];
            }
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
                ...{ class: "visually-hidden" },
            });
            /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
            (__VLS_unwrap(formatNumber, {})[0](__VLS_unwrap(toNextRow, {})[0]));
        }
        else if (__VLS_ctx.variant === 'time') {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "hud__stat bx-panel" },
                ...{ class: ({ 'hud__stat--warn': __VLS_unwrap(dropIn, {})[0] <= 3 && clockStarted.value }) },
            });
            /** @type {__VLS_StyleScopedClasses['hud__stat']} */ ;
            /** @type {__VLS_StyleScopedClasses['bx-panel']} */ ;
            /** @type {__VLS_StyleScopedClasses['hud__stat--warn']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "bx-label" },
            });
            /** @type {__VLS_StyleScopedClasses['bx-label']} */ ;
            (__VLS_unwrap(t, {})[0]('bubbles.play.drop'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
                ...{ class: "hud__value bx-value tabular" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
            /** @type {__VLS_StyleScopedClasses['bx-value']} */ ;
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            (__VLS_unwrap(t, {})[0]('bubbles.play.seconds', { n: __VLS_unwrap(dropIn, {})[0] }));
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "hud__stat bx-panel" },
                ...{ class: ({ 'hud__stat--warn': run.value.shotsLeft <= 3 }) },
            });
            /** @type {__VLS_StyleScopedClasses['hud__stat']} */ ;
            /** @type {__VLS_StyleScopedClasses['bx-panel']} */ ;
            /** @type {__VLS_StyleScopedClasses['hud__stat--warn']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "bx-label" },
            });
            /** @type {__VLS_StyleScopedClasses['bx-label']} */ ;
            (__VLS_unwrap(t, {})[0]('bubbles.play.shots'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
                ...{ class: "hud__value bx-value tabular" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
            /** @type {__VLS_StyleScopedClasses['bx-value']} */ ;
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            (__VLS_unwrap(formatNumber, {})[0](run.value.shotsLeft));
        }
        if (__VLS_ctx.variant !== 'levels') {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "hud__stat bx-panel" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__stat']} */ ;
            /** @type {__VLS_StyleScopedClasses['bx-panel']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "bx-label" },
            });
            /** @type {__VLS_StyleScopedClasses['bx-label']} */ ;
            (__VLS_unwrap(t, {})[0]('bubbles.play.best'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
                ...{ class: "hud__value bx-value tabular" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
            /** @type {__VLS_StyleScopedClasses['bx-value']} */ ;
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            (__VLS_unwrap(formatNumber, {})[0](__VLS_unwrap(bestScore, {})[0]));
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "hud__stat bx-panel" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__stat']} */ ;
            /** @type {__VLS_StyleScopedClasses['bx-panel']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "bx-label" },
            });
            /** @type {__VLS_StyleScopedClasses['bx-label']} */ ;
            (__VLS_unwrap(t, {})[0]('bubbles.result.level'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
                ...{ class: "hud__value bx-value tabular" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
            /** @type {__VLS_StyleScopedClasses['bx-value']} */ ;
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            (__VLS_unwrap(formatNumber, {})[0](run.value.level));
        }
        if (run.value.goal) {
            const __VLS_25 = BubblesGoal;
            // @ts-ignore
            const __VLS_26 = __VLS_asFunctionalComponent1(__VLS_25, new {}({
                // @ts-ignore
                run: (run.value),
                // @ts-ignore
                symbols: (bubblesSettings.value.symbols),
            }));
            const __VLS_27 = __VLS_26({
                run: (run.value),
                symbols: (bubblesSettings.value.symbols),
            }, ...__VLS_functionalComponentArgsRest(__VLS_26));
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "board-wrap" },
            ...{ class: ({ 'board-wrap--goal': run.value.goal }) },
        });
        /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
        /** @type {__VLS_StyleScopedClasses['board-wrap--goal']} */ ;
        const __VLS_30 = BubblesBoard;
        // @ts-ignore
        const __VLS_31 = __VLS_asFunctionalComponent1(__VLS_30, new {}({
            // @ts-ignore
            ...{ 'onShoot': {} },
            // @ts-ignore
            ...{ 'onSwap': {} },
            // @ts-ignore
            ...{ 'onHold': {} },
            // @ts-ignore
            ...{ 'onLanded': {} },
            // @ts-ignore
            ...{ 'onTap': {} },
            // @ts-ignore
            ...{ 'onMultitouch': {} },
            // @ts-ignore
            angle: (__VLS_unwrap(angle, {})[0]),
            // @ts-ignore
            cells: (view.value.cells),
            // @ts-ignore
            parity: (view.value.parity),
            // @ts-ignore
            marked: (view.value.marked),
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
            danger: (__VLS_unwrap(danger, {})[0]),
        }));
        const __VLS_32 = __VLS_31({
            ...{ 'onShoot': {} },
            ...{ 'onSwap': {} },
            ...{ 'onHold': {} },
            ...{ 'onLanded': {} },
            ...{ 'onTap': {} },
            ...{ 'onMultitouch': {} },
            angle: (__VLS_unwrap(angle, {})[0]),
            cells: (view.value.cells),
            parity: (view.value.parity),
            marked: (view.value.marked),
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
            danger: (__VLS_unwrap(danger, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_31));
        let __VLS_35;
        const __VLS_36 = {
            /** @type {typeof __VLS_35.shoot} */
            onShoot: (onShoot),
        };
        void __VLS_36;
        const __VLS_37 = {
            /** @type {typeof __VLS_35.swap} */
            onSwap: (onSwap),
        };
        void __VLS_37;
        const __VLS_38 = {
            /** @type {typeof __VLS_35.hold} */
            onHold: (onHold),
        };
        void __VLS_38;
        const __VLS_39 = {
            /** @type {typeof __VLS_35.landed} */
            onLanded: (onLanded),
        };
        void __VLS_39;
        const __VLS_40 = {
            /** @type {typeof __VLS_35.tap} */
            onTap: (onTap),
        };
        void __VLS_40;
        const __VLS_41 = {
            /** @type {typeof __VLS_35.multitouch} */
            onMultitouch: (pause),
        };
        void __VLS_41;
        var __VLS_33;
        var __VLS_34;
        if (__VLS_ctx.variant === 'time' && !run.value.over && (paused.value || !clockStarted.value)) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "board-note" },
            });
            /** @type {__VLS_StyleScopedClasses['board-note']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "bx-panel" },
            });
            /** @type {__VLS_StyleScopedClasses['bx-panel']} */ ;
            (paused.value ? __VLS_unwrap(t, {})[0]('bubbles.play.resume') : __VLS_unwrap(t, {})[0]('bubbles.play.start'));
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "popups" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['popups']} */ ;
        const __VLS_42 = __VLS_tryAsConstant((__VLS_unwrap(popups, {})[0]));
        for (const [p] of __VLS_vFor(__VLS_nonNull(__VLS_42))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                key: (p.id),
                ...{ class: "popup" },
                ...{ style: ({ left: p.left, top: p.top }) },
            });
            /** @type {__VLS_StyleScopedClasses['popup']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
            (p.text);
            if (p.combo) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.small, __VLS_intrinsics.small)({});
                (p.combo);
            }
            // @ts-ignore
            [run, run, run, run, run, run, run, run, run, run, view, view, view, t, t, t, t, t, t, t, formatNumber, formatNumber, formatNumber, formatNumber, variant, variant, variant, toNextRow, dropIn, dropIn, clockStarted, clockStarted, bestScore, bubblesSettings, bubblesSettings, angle, chosenAimLine, chosenControls, keyboardAim, locked, flight, ghosts, pushKey, danger, paused, paused, popups,];
        }
        let __VLS_43;
        /** @ts-ignore @type { | typeof __VLS_components.Transition | typeof __VLS_components.Transition} */
        Transition;
        // @ts-ignore
        const __VLS_44 = __VLS_asFunctionalComponent1(__VLS_43, new {}({
            // @ts-ignore
            name: "praise",
        }));
        const __VLS_45 = __VLS_44({
            name: "praise",
        }, ...__VLS_functionalComponentArgsRest(__VLS_44));
        var __VLS_46;
        const { default: __VLS_48 } = __VLS_nonNull(__VLS_46.slots);
        if (praise.value) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                key: (praise.value.id),
                ...{ class: "praise" },
                ...{ class: (`praise--${praise.value.word}`) },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['praise']} */ ;
            (__VLS_unwrap(t, {})[0](`bubbles.praise.${praise.value.word}`));
        }
        // @ts-ignore
        [t, praise, praise, praise, praise,];
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "hint bx-panel" },
        });
        /** @type {__VLS_StyleScopedClasses['hint']} */ ;
        /** @type {__VLS_StyleScopedClasses['bx-panel']} */ ;
        (__VLS_unwrap(t, {})[0](`bubbles.play.hint.${__VLS_unwrap(chosenControls, {})[0]}`));
        (__VLS_unwrap(t, {})[0]('bubbles.play.keys'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "visually-hidden" },
            'aria-live': "polite",
        });
        /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
        (__VLS_unwrap(summary, {})[0]);
        // @ts-ignore
        [t, t, chosenControls, summary,];
    }
    const __VLS_49 = PauseMenu;
    // @ts-ignore
    const __VLS_50 = __VLS_asFunctionalComponent1(__VLS_49, new {}({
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
        newLabel: (__VLS_ctx.variant === 'levels' ? __VLS_unwrap(t, {})[0]('bubbles.pause.restartLevel') : undefined),
        // @ts-ignore
        confirmMessage: (__VLS_unwrap(t, {})[0]('bubbles.pause.confirmNew')),
    }));
    const __VLS_51 = __VLS_50({
        ...{ 'onNew': {} },
        ...{ 'onConfirmed': {} },
        ...{ 'onQuit': {} },
        open: (menuOpen.value),
        confirm: (__VLS_unwrap(confirmNew, {})[0]),
        newLabel: (__VLS_ctx.variant === 'levels' ? __VLS_unwrap(t, {})[0]('bubbles.pause.restartLevel') : undefined),
        confirmMessage: (__VLS_unwrap(t, {})[0]('bubbles.pause.confirmNew')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_50));
    let __VLS_54;
    const __VLS_55 = {
        /** @type {typeof __VLS_54.new} */
        onNew: (session.value.requestNew),
    };
    void __VLS_55;
    const __VLS_56 = {
        /** @type {typeof __VLS_54.confirmed} */
        onConfirmed: (session.value.startNew),
    };
    void __VLS_56;
    const __VLS_57 = {
        /** @type {typeof __VLS_54.quit} */
        onQuit: (session.value.toMenu),
    };
    void __VLS_57;
    var __VLS_52;
    var __VLS_53;
    const __VLS_58 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_59 = __VLS_asFunctionalComponent1(__VLS_58, new {}({
        // @ts-ignore
        onMenu: (session.value.toMenu),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('bubbles.result.menu')),
        // @ts-ignore
        onHome: (session.value.toHome),
        // @ts-ignore
        open: (result.value !== null),
        // @ts-ignore
        title: (__VLS_unwrap(resultTitle, {})[0]),
        // @ts-ignore
        subtitle: (result.value?.kind === 'lost' ? __VLS_unwrap(t, {})[0]('bubbles.result.levelFailedText') : undefined),
        // @ts-ignore
        share: (__VLS_unwrap(share, {})[0]),
        // @ts-ignore
        icon: (result.value?.kind === 'lost' ? 'restart' : 'trophy'),
        // @ts-ignore
        celebrate: (result.value?.kind === 'won' || (result.value?.kind === 'over' && result.value.newBest)),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        badge: (result.value?.kind === 'over' && result.value.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }));
    const __VLS_60 = __VLS_59({
        onMenu: (session.value.toMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('bubbles.result.menu')),
        onHome: (session.value.toHome),
        open: (result.value !== null),
        title: (__VLS_unwrap(resultTitle, {})[0]),
        subtitle: (result.value?.kind === 'lost' ? __VLS_unwrap(t, {})[0]('bubbles.result.levelFailedText') : undefined),
        share: (__VLS_unwrap(share, {})[0]),
        icon: (result.value?.kind === 'lost' ? 'restart' : 'trophy'),
        celebrate: (result.value?.kind === 'won' || (result.value?.kind === 'over' && result.value.newBest)),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        badge: (result.value?.kind === 'over' && result.value.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }, ...__VLS_functionalComponentArgsRest(__VLS_59));
    var __VLS_61;
    const { default: __VLS_63 } = __VLS_nonNull(__VLS_61.slots);
    {
        const { actions: __VLS_64 } = __VLS_nonNull(__VLS_61.slots);
        if (result.value?.kind === 'won') {
            const __VLS_65 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_66 = __VLS_asFunctionalComponent1(__VLS_65, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                variant: "primary",
                // @ts-ignore
                block: true,
            }));
            const __VLS_67 = __VLS_66({
                ...{ 'onClick': {} },
                variant: "primary",
                block: true,
            }, ...__VLS_functionalComponentArgsRest(__VLS_66));
            let __VLS_70;
            const __VLS_71 = {
                /** @type {typeof __VLS_70.click} */
                onClick: (playCurrentLevel),
            };
            void __VLS_71;
            var __VLS_68;
            var __VLS_69;
            const { default: __VLS_72 } = __VLS_nonNull(__VLS_68.slots);
            (__VLS_unwrap(t, {})[0]('bubbles.result.nextLevel'));
            // @ts-ignore
            [result, result, result, result, result, result, result, result, result, menuOpen, t, t, t, t, t, t, variant, confirmNew, session, session, session, session, session, resultTitle, share, resultRows,];
        }
        else if (result.value?.kind === 'lost') {
            const __VLS_73 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_74 = __VLS_asFunctionalComponent1(__VLS_73, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                variant: "primary",
                // @ts-ignore
                block: true,
            }));
            const __VLS_75 = __VLS_74({
                ...{ 'onClick': {} },
                variant: "primary",
                block: true,
            }, ...__VLS_functionalComponentArgsRest(__VLS_74));
            let __VLS_78;
            const __VLS_79 = {
                /** @type {typeof __VLS_78.click} */
                onClick: (playCurrentLevel),
            };
            void __VLS_79;
            var __VLS_76;
            var __VLS_77;
            const { default: __VLS_80 } = __VLS_nonNull(__VLS_76.slots);
            (__VLS_unwrap(t, {})[0]('bubbles.result.retry'));
            // @ts-ignore
            [result, t,];
        }
        else {
            const __VLS_81 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_82 = __VLS_asFunctionalComponent1(__VLS_81, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                variant: "primary",
                // @ts-ignore
                block: true,
            }));
            const __VLS_83 = __VLS_82({
                ...{ 'onClick': {} },
                variant: "primary",
                block: true,
            }, ...__VLS_functionalComponentArgsRest(__VLS_82));
            let __VLS_86;
            const __VLS_87 = {
                /** @type {typeof __VLS_86.click} */
                onClick: (session.value.startNew),
            };
            void __VLS_87;
            var __VLS_84;
            var __VLS_85;
            const { default: __VLS_88 } = __VLS_nonNull(__VLS_84.slots);
            (__VLS_unwrap(t, {})[0]('common.arcade.playAgain'));
            // @ts-ignore
            [t, session,];
        }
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
