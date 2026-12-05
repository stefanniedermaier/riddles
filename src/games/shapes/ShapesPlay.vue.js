/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
import AppButton from '@/components/AppButton.vue';
import ArcadeBar from '@/components/ArcadeBar.vue';
import PauseMenu from '@/components/PauseMenu.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { randomSeed } from '@/core/rng';
import { getVariantStats, recordStart } from '@/core/stats';
import { motionEnabled } from '@/core/theme';
import { useArcadeSession } from '@/core/useArcadeSession';
import { useCountdown } from '@/core/timer';
import { showToast } from '@/core/toast';
import { useBoardAnimator } from './animator';
import { useShapesJuice } from './useShapesJuice';
import { findAnyMove } from './logic/board';
import { getLevel, goalStatus } from './logic/levels';
import { completeLevel, createRun, playMove } from './logic/modes';
import { IDLE_HINT_MS, shapesSettings } from './settings';
import BoardParticles from './BoardParticles.vue';
import GardenBackdrop from './GardenBackdrop.vue';
import ShapesBoard from './ShapesBoard.vue';
import ShapesHud from './ShapesHud.vue';
import ShapesRules from './ShapesRules.vue';
import { levelProgress, recordLevelWin, runSlot } from './store';
const { defineProps, } = {};
const props = defineProps();
// ---------------------------------------------------------------------------
// Run setup: either a new run (`?new=1`, optionally `&level=n`) or the saved one.
function newRun(level) {
    return createRun(props.mode, randomSeed(), level ?? 1);
}
const slot = runSlot(props.mode);
const session = useArcadeSession({
    gameId: 'shapes',
    variant: props.mode,
    slot,
    newGame: props.newGame,
    params: { mode: props.mode },
    // Levels are played in order: a new level run always starts the current level.
    create: () => newRun(levelProgress.value.level),
    snapshot,
    // Untouched runs are not saved, so merely opening a mode does not leave a "Continue"
    // behind (and an older save of this mode is dropped).
    hasMoves: (current) => current.movesMade > 0,
    restart: startRun,
});
const { menuOpen, showRules, result } = session;
const initial = session.initial;
const run = shallowRef(initial);
const finished = ref(false);
const animator = useBoardAnimator(motionEnabled);
const displayScore = ref(initial?.score ?? 0);
const boardWrap = ref(null);
const juice = useShapesJuice({
    boardWrap,
    displayScore,
    realScore: () => run.value?.score ?? 0,
    effects: animator.effects,
    // A praise word holds back a pending result dialog (it would cover the praise).
    onPraise: () => clearTimeout(resultTimer),
});
const { flights, scoreBump, praise } = juice;
if (initial)
    animator.show(initial.board, initial.level?.field, initial.geo);
// ---------------------------------------------------------------------------
// Time mode
const timeUpPending = ref(false);
const bonusMs = ref(0);
const bonusKey = ref(0);
const countdown = props.mode === 'time' && initial?.time
    ? useCountdown(initial.time.limitMs, onTimeUp, initial.time.elapsedMs)
    : null;
function onTimeUp() {
    if (animator.animating.value)
        timeUpPending.value = true;
    else
        endTimeRun();
}
// ---------------------------------------------------------------------------
// UI state
const selected = ref(null);
const hint = ref(null);
const locked = computed(() => animator.animating.value ||
    menuOpen.value ||
    showRules.value ||
    result.value !== null ||
    timeUpPending.value ||
    finished.value);
const levelDef = computed(() => (run.value?.level ? getLevel(run.value.level.n) : null));
const goals = computed(() => run.value?.level && levelDef.value
    ? goalStatus(levelDef.value, run.value.score, run.value.level.progress, run.value.level.field)
    : undefined);
const potKind = computed(() => Math.max(0, (levelDef.value?.layout.pots.find((kind) => kind > 0) ?? 1) - 1));
const title = computed(() => t('common.arcade.title', {
    game: t('shapes.name'),
    variant: props.mode === 'levels' && run.value?.level
        ? t('shapes.hud.level', { level: run.value.level.n })
        : t(`shapes.modes.${props.mode}`),
}));
// ---------------------------------------------------------------------------
// Persistence
/** The run to save, with the time mode's clock. */
function snapshot() {
    const current = run.value;
    if (!current || finished.value)
        return null;
    if (countdown && current.time) {
        return { ...current, time: { limitMs: countdown.limitMs.value, elapsedMs: countdown.elapsedMs.value } };
    }
    return current;
}
// ---------------------------------------------------------------------------
// Idle hint
let hintTimer;
function clearHint() {
    clearTimeout(hintTimer);
    hint.value = null;
}
function scheduleHint() {
    clearHint();
    if (!shapesSettings.value.idleHint)
        return;
    hintTimer = setTimeout(() => {
        if (locked.value || !run.value)
            return;
        const move = findAnyMove(run.value.board, run.value.level?.field, run.value.geo);
        hint.value = move ? [move.a, move.b] : null;
    }, IDLE_HINT_MS);
}
// ---------------------------------------------------------------------------
// Playing
async function onSwap(a, b) {
    const current = run.value;
    if (!current || locked.value)
        return;
    clearHint();
    selected.value = null;
    const outcome = playMove(current, a, b);
    if (outcome.result.valid) {
        run.value = outcome.run;
        if (countdown && outcome.timeBonusMs > 0) {
            countdown.addTime(outcome.timeBonusMs);
            bonusMs.value = outcome.timeBonusMs;
            bonusKey.value++;
        }
        session.persist();
    }
    const onClearPraise = juice.praiseTracker();
    await animator.play(outcome.result.phases, outcome.result.board, {
        onClear: (score, cells) => {
            juice.flyPoints(score, cells);
            onClearPraise(cells);
        },
        onShuffle: () => showToast(t('shapes.board.shuffled')),
    }, run.value?.level?.field);
    // Points still in the air land a moment later; then the shown score is exact again.
    juice.settleScore(() => finished.value);
    if (outcome.levelState === 'won')
        finishLevel(true);
    else if (outcome.levelState === 'lost')
        finishLevel(false);
    else if (timeUpPending.value)
        endTimeRun();
    else
        scheduleHint();
}
/**
 * The result dialog opens right away for a win; after a loss the pieces first tumble off
 * the board (`collapsing`), then the dialog follows.
 */
const resultOpen = ref(false);
const collapsing = ref(false);
const COLLAPSE_MS = 1100;
let resultTimer;
watch(result, (r) => {
    clearTimeout(resultTimer);
    if (!r) {
        resultOpen.value = false;
        collapsing.value = false;
        return;
    }
    const lost = r.kind === 'lost' || (r.kind === 'time' && !r.newBest);
    if (lost && motionEnabled.value) {
        collapsing.value = true;
        resultTimer = setTimeout(() => (resultOpen.value = true), COLLAPSE_MS);
    }
    else {
        resultOpen.value = true;
    }
});
function endTimeRun() {
    const current = run.value;
    if (!current || finished.value)
        return;
    timeUpPending.value = false;
    finished.value = true;
    clearHint();
    slot.clear();
    const { newBest, best } = session.finish(current.score);
    result.value = { kind: 'time', score: current.score, best, newBest };
}
function finishLevel(won) {
    const current = run.value;
    if (!current?.level || finished.value)
        return;
    finished.value = true;
    clearHint();
    slot.clear();
    if (won) {
        const done = completeLevel(current);
        recordLevelWin(current.level.n);
        session.finish(done.finalScore);
        displayScore.value = done.finalScore;
        result.value = {
            kind: 'won',
            level: current.level.n,
            score: current.score,
            bonus: done.bonus,
            total: done.finalScore,
        };
    }
    else {
        result.value = { kind: 'lost', level: current.level.n, score: current.score };
    }
}
/** Puts a new run on screen (new game, next level, retry); see `session.replace`. */
function startRun(next) {
    juice.resetForRun();
    run.value = next;
    finished.value = false;
    timeUpPending.value = false;
    selected.value = null;
    bonusMs.value = 0;
    displayScore.value = next.score;
    animator.show(next.board, next.level?.field, next.geo);
    recordStart('shapes', props.mode);
    if (countdown && next.time) {
        countdown.reset(next.time.limitMs, next.time.elapsedMs);
        countdown.start();
    }
    scheduleHint();
}
// ---------------------------------------------------------------------------
// Menu & result actions
function openMenu() {
    clearHint();
    selected.value = null;
    menuOpen.value = true;
}
function restartRun() {
    const current = run.value;
    if (props.mode === 'zen' && current && current.score > 0)
        session.finish(current.score);
    session.replace(newRun(current?.level?.n));
}
/** Ends an endless Zen run: records the score, removes the save and shows the result. */
function endZen() {
    const current = run.value;
    if (!current || finished.value)
        return;
    menuOpen.value = false;
    finished.value = true;
    clearHint();
    slot.clear();
    const { newBest, best } = current.score > 0
        ? session.finish(current.score)
        : { newBest: false, best: getVariantStats('shapes', 'zen').bestScore ?? 0 };
    result.value = { kind: 'zen', score: current.score, best, newBest };
}
/** Plays the current level (the next one after a win, the same one after a loss). */
function playCurrentLevel() {
    session.replace(createRun('levels', 0, levelProgress.value.level));
}
const resultRows = computed(() => {
    const r = result.value;
    if (!r)
        return [];
    switch (r.kind) {
        case 'time':
        case 'zen':
            return [
                { label: t('common.score'), value: formatNumber(r.score), highlight: r.newBest },
                { label: t('common.best'), value: formatNumber(r.best) },
            ];
        case 'won':
            return [
                { label: t('common.score'), value: formatNumber(r.score) },
                { label: t('shapes.result.moveBonus'), value: `+${formatNumber(r.bonus)}` },
                { label: t('shapes.result.total'), value: formatNumber(r.total), highlight: true },
            ];
        case 'lost':
        default:
            return [{ label: t('common.score'), value: formatNumber(r.score) }];
    }
});
const resultTitle = computed(() => {
    switch (result.value?.kind) {
        case 'time':
            return t('shapes.result.timeUp');
        case 'zen':
            return t('shapes.result.zenEnded');
        case 'won':
            return t('shapes.result.levelComplete');
        case 'lost':
            return t('shapes.result.levelFailed');
        default:
            return '';
    }
});
// ---------------------------------------------------------------------------
// Lifecycle
// The timer runs only while actually playing.
watch([menuOpen, showRules, result, finished], () => {
    if (!countdown)
        return;
    if (menuOpen.value || showRules.value || result.value || finished.value)
        countdown.pause();
    else
        countdown.start();
}, { immediate: false });
onMounted(() => {
    if (!run.value)
        return;
    if (session.isNew)
        recordStart('shapes', props.mode);
    countdown?.start();
    scheduleHint();
});
onBeforeUnmount(() => {
    // The rest of a move's animation belongs to this view only (the juice cleans up itself).
    animator.stop();
    clearHint();
    clearTimeout(resultTimer);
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
void {};
const __VLS_dotValueBindings = () => ({
    run: {},
    countdown: {},
    levelDef: {},
    animator: {},
    selected: {},
    praise: {},
    session: {},
    result: {},
});
const __VLS_template = () => {
    const { run, countdown, levelDef, animator, selected, praise, session, result } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
    /** @type {__VLS_StyleScopedClasses['app-bar']} */ ;
    /** @type {__VLS_StyleScopedClasses['shapes-play-bar']} */ ;
    const __VLS_0 = GardenBackdrop;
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
        ...{ class: "shapes-play-bar" },
        // @ts-ignore
        title: (__VLS_unwrap(title, {})[0]),
        // @ts-ignore
        backTo: ({ name: 'shapes' }),
        // @ts-ignore
        tutorial: ({ name: 'shapes-tutorial' }),
        // @ts-ignore
        canPause: (run.value !== null),
        // @ts-ignore
        pauseDisabled: (__VLS_unwrap(finished, {})[0]),
    }));
    const __VLS_7 = __VLS_6({
        ...{ 'onPause': {} },
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        ...{ class: "shapes-play-bar" },
        title: (__VLS_unwrap(title, {})[0]),
        backTo: ({ name: 'shapes' }),
        tutorial: ({ name: 'shapes-tutorial' }),
        canPause: (run.value !== null),
        pauseDisabled: (__VLS_unwrap(finished, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    let __VLS_10;
    const __VLS_11 = {
        /** @type {typeof __VLS_10.pause} */
        onPause: (openMenu),
    };
    void __VLS_11;
    /** @type {__VLS_StyleScopedClasses['shapes-play-bar']} */ ;
    var __VLS_8;
    var __VLS_9;
    const { default: __VLS_12 } = __VLS_nonNull(__VLS_8.slots);
    const __VLS_13 = ShapesRules;
    // @ts-ignore
    const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new {}({}));
    const __VLS_15 = __VLS_14({}, ...__VLS_functionalComponentArgsRest(__VLS_14));
    // @ts-ignore
    [showRules, title, run, finished,];
    if (run.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
            ...{ class: "page play" },
        });
        /** @type {__VLS_StyleScopedClasses['page']} */ ;
        /** @type {__VLS_StyleScopedClasses['play']} */ ;
        const __VLS_18 = ShapesHud;
        // @ts-ignore
        const __VLS_19 = __VLS_asFunctionalComponent1(__VLS_18, new {}({
            // @ts-ignore
            mode: (__VLS_ctx.mode),
            // @ts-ignore
            score: (__VLS_unwrap(displayScore, {})[0]),
            // @ts-ignore
            remainingMs: (countdown.value?.remainingMs.value),
            // @ts-ignore
            bonusMs: (__VLS_unwrap(bonusMs, {})[0]),
            // @ts-ignore
            bonusKey: (__VLS_unwrap(bonusKey, {})[0]),
            // @ts-ignore
            movesLeft: (run.value.level?.movesLeft),
            // @ts-ignore
            goals: (__VLS_unwrap(goals, {})[0]),
            // @ts-ignore
            potKind: (__VLS_unwrap(potKind, {})[0]),
            // @ts-ignore
            frost: (levelDef.value?.layout.targets.includes(2)),
            // @ts-ignore
            scoreBump: (__VLS_unwrap(scoreBump, {})[0]),
        }));
        const __VLS_20 = __VLS_19({
            mode: (__VLS_ctx.mode),
            score: (__VLS_unwrap(displayScore, {})[0]),
            remainingMs: (countdown.value?.remainingMs.value),
            bonusMs: (__VLS_unwrap(bonusMs, {})[0]),
            bonusKey: (__VLS_unwrap(bonusKey, {})[0]),
            movesLeft: (run.value.level?.movesLeft),
            goals: (__VLS_unwrap(goals, {})[0]),
            potKind: (__VLS_unwrap(potKind, {})[0]),
            frost: (levelDef.value?.layout.targets.includes(2)),
            scoreBump: (__VLS_unwrap(scoreBump, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_19));
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ref: "boardWrap",
            ...{ class: "board-wrap" },
            ...{ class: ({ 'board-wrap--levels': __VLS_ctx.mode === 'levels' }) },
            ...{ style: ({ '--w': run.value.geo.width, '--h': run.value.geo.height }) },
        });
        /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
        /** @type {__VLS_StyleScopedClasses['board-wrap--levels']} */ ;
        const __VLS_23 = ShapesBoard;
        // @ts-ignore
        const __VLS_24 = __VLS_asFunctionalComponent1(__VLS_23, new {}({
            // @ts-ignore
            ...{ 'onSwap': {} },
            // @ts-ignore
            ...{ 'onSelect': {} },
            // @ts-ignore
            ...{ 'onInteract': {} },
            // @ts-ignore
            geo: (run.value.geo),
            // @ts-ignore
            showExits: ((levelDef.value?.layout.items ?? 0) > 0),
            // @ts-ignore
            pieces: (animator.value.pieces.value),
            // @ts-ignore
            effects: (animator.value.effects.value),
            // @ts-ignore
            field: (animator.value.field.value),
            // @ts-ignore
            selected: (selected.value),
            // @ts-ignore
            hint: (__VLS_unwrap(hint, {})[0]),
            // @ts-ignore
            locked: (__VLS_unwrap(locked, {})[0]),
            // @ts-ignore
            collapse: (__VLS_unwrap(collapsing, {})[0]),
        }));
        const __VLS_25 = __VLS_24({
            ...{ 'onSwap': {} },
            ...{ 'onSelect': {} },
            ...{ 'onInteract': {} },
            geo: (run.value.geo),
            showExits: ((levelDef.value?.layout.items ?? 0) > 0),
            pieces: (animator.value.pieces.value),
            effects: (animator.value.effects.value),
            field: (animator.value.field.value),
            selected: (selected.value),
            hint: (__VLS_unwrap(hint, {})[0]),
            locked: (__VLS_unwrap(locked, {})[0]),
            collapse: (__VLS_unwrap(collapsing, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_24));
        let __VLS_28;
        const __VLS_29 = {
            /** @type {typeof __VLS_28.swap} */
            onSwap: (onSwap),
        };
        void __VLS_29;
        const __VLS_30 = {
            /** @type {typeof __VLS_28.select} */
            onSelect: (...[$event]) => {
                void $event;
                if (!(run.value))
                    throw 0;
                return (selected.value = $event);
                // @ts-ignore
                [run, run, run, run, run, mode, mode, displayScore, countdown, bonusMs, bonusKey, goals, potKind, levelDef, levelDef, scoreBump, animator, animator, animator, selected, selected, hint, locked, collapsing,];
            },
        };
        void __VLS_30;
        const __VLS_31 = {
            /** @type {typeof __VLS_28.interact} */
            onInteract: (scheduleHint),
        };
        void __VLS_31;
        var __VLS_26;
        var __VLS_27;
        const __VLS_32 = BoardParticles;
        // @ts-ignore
        const __VLS_33 = __VLS_asFunctionalComponent1(__VLS_32, new {}({
            // @ts-ignore
            geo: (run.value.geo),
            // @ts-ignore
            effects: (animator.value.effects.value),
            // @ts-ignore
            field: (animator.value.field.value),
            // @ts-ignore
            animating: (animator.value.animating.value),
        }));
        const __VLS_34 = __VLS_33({
            geo: (run.value.geo),
            effects: (animator.value.effects.value),
            field: (animator.value.field.value),
            animating: (animator.value.animating.value),
        }, ...__VLS_functionalComponentArgsRest(__VLS_33));
        let __VLS_37;
        /** @ts-ignore @type { | typeof __VLS_components.Transition | typeof __VLS_components.Transition} */
        Transition;
        // @ts-ignore
        const __VLS_38 = __VLS_asFunctionalComponent1(__VLS_37, new {}({
            // @ts-ignore
            name: "praise",
        }));
        const __VLS_39 = __VLS_38({
            name: "praise",
        }, ...__VLS_functionalComponentArgsRest(__VLS_38));
        var __VLS_40;
        const { default: __VLS_42 } = __VLS_nonNull(__VLS_40.slots);
        if (praise.value) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                key: (praise.value.id),
                ...{ class: "praise" },
                ...{ class: (`praise--${praise.value.word}`) },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['praise']} */ ;
            (__VLS_unwrap(t, {})[0](`shapes.praise.${praise.value.word}`));
        }
        // @ts-ignore
        [run, animator, animator, animator, praise, praise, praise, praise, t,];
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "flights" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['flights']} */ ;
        const __VLS_43 = __VLS_tryAsConstant((__VLS_unwrap(flights, {})[0]));
        for (const [flight] of __VLS_vFor(__VLS_nonNull(__VLS_43))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                key: (flight.id),
                ...{ class: "flight tabular" },
                ...{ style: ({
                        left: `${flight.x}px`,
                        top: `${flight.y}px`,
                        '--dx': `${flight.dx}px`,
                        '--dy': `${flight.dy}px`,
                    }) },
            });
            /** @type {__VLS_StyleScopedClasses['flight']} */ ;
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            (flight.text);
            // @ts-ignore
            [flights,];
        }
    }
    const __VLS_44 = PauseMenu || PauseMenu;
    // @ts-ignore
    const __VLS_45 = __VLS_asFunctionalComponent1(__VLS_44, new {}({
        // @ts-ignore
        ...{ 'onResume': {} },
        // @ts-ignore
        ...{ 'onNew': {} },
        // @ts-ignore
        ...{ 'onQuit': {} },
        // @ts-ignore
        open: (__VLS_unwrap(menuOpen, {})[0]),
        // @ts-ignore
        newLabel: (__VLS_ctx.mode === 'levels' ? __VLS_unwrap(t, {})[0]('shapes.pause.restartLevel') : undefined),
    }));
    const __VLS_46 = __VLS_45({
        ...{ 'onResume': {} },
        ...{ 'onNew': {} },
        ...{ 'onQuit': {} },
        open: (__VLS_unwrap(menuOpen, {})[0]),
        newLabel: (__VLS_ctx.mode === 'levels' ? __VLS_unwrap(t, {})[0]('shapes.pause.restartLevel') : undefined),
    }, ...__VLS_functionalComponentArgsRest(__VLS_45));
    let __VLS_49;
    const __VLS_50 = {
        /** @type {typeof __VLS_49.resume} */
        onResume: (scheduleHint),
    };
    void __VLS_50;
    const __VLS_51 = {
        /** @type {typeof __VLS_49.new} */
        onNew: (restartRun),
    };
    void __VLS_51;
    const __VLS_52 = {
        /** @type {typeof __VLS_49.quit} */
        onQuit: (session.value.toMenu),
    };
    void __VLS_52;
    var __VLS_47;
    var __VLS_48;
    const { default: __VLS_53 } = __VLS_nonNull(__VLS_47.slots);
    if (__VLS_ctx.mode === 'zen') {
        const __VLS_54 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_55 = __VLS_asFunctionalComponent1(__VLS_54, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            icon: "check",
            // @ts-ignore
            block: true,
        }));
        const __VLS_56 = __VLS_55({
            ...{ 'onClick': {} },
            icon: "check",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_55));
        let __VLS_59;
        const __VLS_60 = {
            /** @type {typeof __VLS_59.click} */
            onClick: (endZen),
        };
        void __VLS_60;
        var __VLS_57;
        var __VLS_58;
        const { default: __VLS_61 } = __VLS_nonNull(__VLS_57.slots);
        (__VLS_unwrap(t, {})[0]('shapes.pause.endGame'));
        // @ts-ignore
        [mode, mode, t, t, menuOpen, session,];
    }
    // @ts-ignore
    [];
    const __VLS_62 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_63 = __VLS_asFunctionalComponent1(__VLS_62, new {}({
        // @ts-ignore
        onMenu: (session.value.toMenu),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('shapes.result.menu')),
        // @ts-ignore
        onHome: (session.value.toHome),
        // @ts-ignore
        open: (__VLS_unwrap(resultOpen, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(resultTitle, {})[0]),
        // @ts-ignore
        subtitle: (result.value?.kind === 'lost' ? __VLS_unwrap(t, {})[0]('shapes.result.levelFailedText') : undefined),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        share: (
        // @ts-ignore
        result.value && result.value.kind !== 'lost'
            // @ts-ignore
            ? {
                // @ts-ignore
                game: 'shapes',
                // @ts-ignore
                variant: result.value.kind === 'won' ? 'levels' : result.value.kind,
                // @ts-ignore
                result: __VLS_unwrap(formatNumber, {})[0](result.value.kind === 'won' ? result.value.total : result.value.score),
                // @ts-ignore
                kind: 'score',
                // @ts-ignore
                newBest: result.value.kind !== 'won' && result.value.newBest,
                // @ts-ignore
            }
            // @ts-ignore
            : undefined
        // @ts-ignore
        ),
        // @ts-ignore
        badge: (
        // @ts-ignore
        (result.value?.kind === 'time' || result.value?.kind === 'zen') && result.value.newBest
            // @ts-ignore
            ? __VLS_unwrap(t, {})[0]('common.newBest')
            // @ts-ignore
            : undefined
        // @ts-ignore
        ),
        // @ts-ignore
        icon: (result.value?.kind === 'lost' ? 'restart' : 'trophy'),
        // @ts-ignore
        celebrate: (
        // @ts-ignore
        result.value?.kind === 'won' ||
            // @ts-ignore
            ((result.value?.kind === 'time' || result.value?.kind === 'zen') && result.value.newBest)
        // @ts-ignore
        ),
    }));
    const __VLS_64 = __VLS_63({
        onMenu: (session.value.toMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('shapes.result.menu')),
        onHome: (session.value.toHome),
        open: (__VLS_unwrap(resultOpen, {})[0]),
        title: (__VLS_unwrap(resultTitle, {})[0]),
        subtitle: (result.value?.kind === 'lost' ? __VLS_unwrap(t, {})[0]('shapes.result.levelFailedText') : undefined),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        share: (result.value && result.value.kind !== 'lost'
            ? {
                game: 'shapes',
                variant: result.value.kind === 'won' ? 'levels' : result.value.kind,
                result: __VLS_unwrap(formatNumber, {})[0](result.value.kind === 'won' ? result.value.total : result.value.score),
                kind: 'score',
                newBest: result.value.kind !== 'won' && result.value.newBest,
            }
            : undefined),
        badge: ((result.value?.kind === 'time' || result.value?.kind === 'zen') && result.value.newBest
            ? __VLS_unwrap(t, {})[0]('common.newBest')
            : undefined),
        icon: (result.value?.kind === 'lost' ? 'restart' : 'trophy'),
        celebrate: (result.value?.kind === 'won' ||
            ((result.value?.kind === 'time' || result.value?.kind === 'zen') && result.value.newBest)),
    }, ...__VLS_functionalComponentArgsRest(__VLS_63));
    var __VLS_65;
    const { default: __VLS_67 } = __VLS_nonNull(__VLS_65.slots);
    {
        const { actions: __VLS_68 } = __VLS_nonNull(__VLS_65.slots);
        if (result.value?.kind === 'time' || result.value?.kind === 'zen') {
            const __VLS_69 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_70 = __VLS_asFunctionalComponent1(__VLS_69, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                variant: "primary",
                // @ts-ignore
                block: true,
            }));
            const __VLS_71 = __VLS_70({
                ...{ 'onClick': {} },
                variant: "primary",
                block: true,
            }, ...__VLS_functionalComponentArgsRest(__VLS_70));
            let __VLS_74;
            const __VLS_75 = {
                /** @type {typeof __VLS_74.click} */
                onClick: (...[$event]) => {
                    void $event;
                    if (!(result.value?.kind === 'time' || result.value?.kind === 'zen'))
                        throw 0;
                    return (session.value.replace(newRun()));
                    // @ts-ignore
                    [t, t, t, session, session, session, resultOpen, resultTitle, result, result, result, result, result, result, result, result, result, result, result, result, result, result, result, result, result, result, result, result, resultRows, formatNumber,];
                },
            };
            void __VLS_75;
            var __VLS_72;
            var __VLS_73;
            const { default: __VLS_76 } = __VLS_nonNull(__VLS_72.slots);
            (__VLS_unwrap(t, {})[0]('common.arcade.playAgain'));
            // @ts-ignore
            [t,];
        }
        else if (result.value?.kind === 'won') {
            const __VLS_77 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_78 = __VLS_asFunctionalComponent1(__VLS_77, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                variant: "primary",
                // @ts-ignore
                block: true,
            }));
            const __VLS_79 = __VLS_78({
                ...{ 'onClick': {} },
                variant: "primary",
                block: true,
            }, ...__VLS_functionalComponentArgsRest(__VLS_78));
            let __VLS_82;
            const __VLS_83 = {
                /** @type {typeof __VLS_82.click} */
                onClick: (playCurrentLevel),
            };
            void __VLS_83;
            var __VLS_80;
            var __VLS_81;
            const { default: __VLS_84 } = __VLS_nonNull(__VLS_80.slots);
            (__VLS_unwrap(t, {})[0]('shapes.result.nextLevel'));
            // @ts-ignore
            [t, result,];
        }
        else if (result.value?.kind === 'lost') {
            const __VLS_85 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_86 = __VLS_asFunctionalComponent1(__VLS_85, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                variant: "primary",
                // @ts-ignore
                block: true,
            }));
            const __VLS_87 = __VLS_86({
                ...{ 'onClick': {} },
                variant: "primary",
                block: true,
            }, ...__VLS_functionalComponentArgsRest(__VLS_86));
            let __VLS_90;
            const __VLS_91 = {
                /** @type {typeof __VLS_90.click} */
                onClick: (playCurrentLevel),
            };
            void __VLS_91;
            var __VLS_88;
            var __VLS_89;
            const { default: __VLS_92 } = __VLS_nonNull(__VLS_88.slots);
            (__VLS_unwrap(t, {})[0]('shapes.result.retry'));
            // @ts-ignore
            [t, result,];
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
