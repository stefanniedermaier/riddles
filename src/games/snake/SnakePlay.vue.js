/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref, shallowRef, watch } from 'vue';
import AppButton from '@/components/AppButton.vue';
import ArcadeBar from '@/components/ArcadeBar.vue';
import ArcadeHud from '@/components/ArcadeHud.vue';
import ArcadeMain from '@/components/ArcadeMain.vue';
import DirectionPad from '@/components/DirectionPad.vue';
import PauseMenu from '@/components/PauseMenu.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import { dialogOpen } from '@/core/dialogs';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { directionFromKey } from '@/core/input';
import { randomSeed } from '@/core/rng';
import { motionEnabled } from '@/core/theme';
import { useArcadeSession } from '@/core/useArcadeSession';
import { newRun, obstaclesOf, step, stepInterval } from './logic/engine';
import { OPPOSITE } from './logic/types';
import SnakeBoard from './SnakeBoard.vue';
import SnakeRules from './SnakeRules.vue';
import { chosenSpeed } from './speeds';
import { recordBestSpeed, runSlot } from './store';
import { useSnakeLoop } from './useSnakeLoop';
const { defineProps, } = {};
const props = defineProps();
/** The death blink runs this long before the result dialog opens (with motion). */
const DEATH_MS = 900;
// ---------------------------------------------------------------------------
// Session: a new run (`?new=1`) or the saved one of this mode; saved once it has taken a
// step – on every fruit, every pause and when leaving (not on every step).
const slot = runSlot(props.variant);
const session = useArcadeSession({
    gameId: 'snake',
    variant: props.variant,
    slot,
    newGame: props.newGame,
    params: { variant: props.variant },
    create: () => newRun(props.variant, chosenSpeed.value, randomSeed()),
    snapshot: () => (run.value && !run.value.over ? run.value : null),
    hasMoves: (current) => current.steps > 0,
    abandon: () => recordRun(run.value),
    restart,
    pause,
    onKeydown,
});
const { menuOpen, showRules, confirmNew, result } = session;
const run = shallowRef(session.initial);
/** Tail cell given up by the last step (the board lets the tail glide out of it). */
const leftTail = ref(null);
const calm = computed(() => run.value?.speed === 'calm');
const stones = computed(() => (run.value ? obstaclesOf(run.value) : []));
const dying = ref(false);
const bestScore = session.best(() => run.value?.score ?? 0);
const title = t('common.arcade.title', { game: t('snake.name'), variant: t(`snake.variants.${props.variant}`) });
// ---------------------------------------------------------------------------
// Steps
const board = ref(null);
function advance(turn) {
    const current = run.value;
    if (!current || current.over)
        return false;
    session.countStart(current);
    const outcome = step(current, turn);
    run.value = outcome.run;
    leftTail.value = outcome.leftTail;
    if (outcome.run.over) {
        finishRun(outcome.run);
        return false;
    }
    if (outcome.ate)
        session.persist();
    return true;
}
const loop = useSnakeLoop({
    interval: () => (run.value ? stepInterval(run.value) : 1000),
    direction: () => run.value?.direction ?? 'right',
    step: advance,
    // The glide between two cells goes straight to the board: nothing re-renders per frame.
    onFrame: (progress) => board.value?.setProgress(progress),
});
/** Waiting for the first input – at the start and after every pause. */
const waiting = ref(true);
function play() {
    if (!run.value || run.value.over || blocked.value || calm.value)
        return;
    waiting.value = false;
    loop.start();
}
function pause() {
    if (!loop.running.value)
        return;
    loop.pause();
    waiting.value = true;
    session.persist();
}
const blocked = computed(() => !run.value || run.value.over || dialogOpen.value || result.value !== null || dying.value);
// Any dialog pauses the game (menu, rules, an update prompt …).
watch(dialogOpen, (open) => {
    if (open)
        pause();
});
/** Records score and best speed of a run that had steps. */
function recordRun(current) {
    const { newBest, improved } = session.finish(current.score);
    // The speed belongs to the best score: kept with the first score and every better one.
    if (improved)
        recordBestSpeed(props.variant, current.speed);
    return newBest;
}
function finishRun(current) {
    loop.pause();
    slot.clear();
    const newBest = recordRun(current);
    const show = () => {
        dying.value = false;
        result.value = {
            score: current.score,
            best: bestScore.value,
            length: current.body.length,
            won: current.won,
            newBest,
        };
    };
    if (motionEnabled.value && !current.won) {
        dying.value = true;
        session.later(show, DEATH_MS);
    }
    else {
        show();
    }
}
// ---------------------------------------------------------------------------
// Input
/** Screen readers: where the fruit is, after every step of the calm speed (polite). */
const summary = ref('');
function describe(current) {
    if (current.food < 0)
        return t('snake.play.summary', { length: current.body.length, where: t('snake.play.noFood') });
    const size = current.size;
    const head = current.body[0];
    const dx = (current.food % size) - (head % size);
    const dy = Math.floor(current.food / size) - Math.floor(head / size);
    const parts = [
        dx !== 0 ? t(`snake.play.towards.${dx > 0 ? 'right' : 'left'}`, { n: Math.abs(dx) }) : null,
        dy !== 0 ? t(`snake.play.towards.${dy > 0 ? 'down' : 'up'}`, { n: Math.abs(dy) }) : null,
    ].filter(Boolean);
    return t('snake.play.summary', { length: current.body.length, where: parts.join(', ') });
}
function onTurn(direction) {
    if (blocked.value || !run.value)
        return;
    if (calm.value) {
        // One step per input; the same direction again moves straight on.
        if (direction === OPPOSITE[run.value.direction])
            return;
        waiting.value = false;
        if (advance(direction) && run.value)
            summary.value = describe(run.value);
        return;
    }
    loop.turn(direction);
    if (!loop.running.value)
        play();
}
function onTap() {
    if (blocked.value || !run.value)
        return;
    if (calm.value)
        onTurn(run.value.direction);
    else if (!loop.running.value)
        play();
}
function onKeydown(event) {
    const direction = directionFromKey(event.key);
    if (direction) {
        event.preventDefault();
        onTurn(direction);
        return;
    }
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    if (key === ' ' || key === 'p' || key === 'Escape') {
        // Space on a focused button presses that button instead.
        if (key === ' ' && event.target instanceof Element && event.target.closest('button'))
            return;
        event.preventDefault();
        if (loop.running.value)
            pause();
        else if (key !== 'Escape')
            onTap();
    }
}
// ---------------------------------------------------------------------------
// New run
function restart(next) {
    loop.pause();
    loop.clear();
    dying.value = false;
    waiting.value = true;
    leftTail.value = null;
    summary.value = '';
    run.value = next;
}
const resultRows = computed(() => {
    const r = result.value;
    if (!r || !run.value)
        return [];
    return [
        { label: t('common.score'), value: formatNumber(r.score), highlight: r.newBest },
        { label: t('common.best'), value: formatNumber(r.best) },
        { label: t('snake.result.length'), value: formatNumber(r.length) },
        { label: t('snake.result.speed'), value: t(`snake.speeds.${run.value.speed}`) },
    ];
});
const hud = computed(() => run.value
    ? [
        { label: t('common.score'), value: formatNumber(run.value.score) },
        { label: t('snake.play.length'), value: formatNumber(run.value.body.length) },
        { label: t('snake.play.best'), value: formatNumber(bestScore.value), accent: true },
    ]
    : []);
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
const __VLS_dotValueBindings = () => ({
    run: {},
    result: {},
    menuOpen: {},
    snakeSettings: {},
    waiting: {},
    calm: {},
    session: {},
});
const __VLS_template = () => {
    const { run, result, menuOpen, snakeSettings, waiting, calm, session } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
    /** @type {__VLS_StyleScopedClasses['board-note']} */ ;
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
        backTo: ({ name: 'snake' }),
        // @ts-ignore
        tutorial: ({ name: 'snake-tutorial' }),
        // @ts-ignore
        canPause: (run.value !== null),
        // @ts-ignore
        pauseDisabled: (result.value !== null),
    }));
    const __VLS_2 = __VLS_1({
        ...{ 'onPause': {} },
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        title: (__VLS_unwrap(title, {})[0]),
        backTo: ({ name: 'snake' }),
        tutorial: ({ name: 'snake-tutorial' }),
        canPause: (run.value !== null),
        pauseDisabled: (result.value !== null),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    let __VLS_5;
    const __VLS_6 = {
        /** @type {typeof __VLS_5.pause} */
        onPause: (...[$event]) => {
            void $event;
            return (menuOpen.value = true);
            // @ts-ignore
            [showRules, title, run, result, menuOpen,];
        },
    };
    void __VLS_6;
    var __VLS_3;
    var __VLS_4;
    const { default: __VLS_7 } = __VLS_nonNull(__VLS_3.slots);
    const __VLS_8 = SnakeRules;
    // @ts-ignore
    const __VLS_9 = __VLS_asFunctionalComponent1(__VLS_8, new {}({}));
    const __VLS_10 = __VLS_9({}, ...__VLS_functionalComponentArgsRest(__VLS_9));
    // @ts-ignore
    [];
    if (run.value) {
        const __VLS_13 = ArcadeMain || ArcadeMain;
        // @ts-ignore
        const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new {}({
            // @ts-ignore
            backdrop: "snake",
            // @ts-ignore
            ...{ class: ({ 'play--pad': snakeSettings.value.pad }) },
        }));
        const __VLS_15 = __VLS_14({
            backdrop: "snake",
            ...{ class: ({ 'play--pad': snakeSettings.value.pad }) },
        }, ...__VLS_functionalComponentArgsRest(__VLS_14));
        /** @type {__VLS_StyleScopedClasses['play--pad']} */ ;
        var __VLS_16;
        const { default: __VLS_18 } = __VLS_nonNull(__VLS_16.slots);
        const __VLS_19 = ArcadeHud;
        // @ts-ignore
        const __VLS_20 = __VLS_asFunctionalComponent1(__VLS_19, new {}({
            // @ts-ignore
            game: "snake",
            // @ts-ignore
            stats: (__VLS_unwrap(hud, {})[0]),
        }));
        const __VLS_21 = __VLS_20({
            game: "snake",
            stats: (__VLS_unwrap(hud, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_20));
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "board-wrap" },
        });
        /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
        const __VLS_24 = SnakeBoard;
        // @ts-ignore
        const __VLS_25 = __VLS_asFunctionalComponent1(__VLS_24, new {}({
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
            stones: (__VLS_unwrap(stones, {})[0]),
            // @ts-ignore
            wrap: (__VLS_ctx.variant === 'open'),
            // @ts-ignore
            dead: (__VLS_unwrap(dying, {})[0]),
        }));
        const __VLS_26 = __VLS_25({
            ...{ 'onTurn': {} },
            ...{ 'onTap': {} },
            ...{ 'onMultitouch': {} },
            ref: "board",
            size: (run.value.size),
            body: (run.value.body),
            leftTail: (__VLS_unwrap(leftTail, {})[0]),
            direction: (run.value.direction),
            food: (run.value.food),
            stones: (__VLS_unwrap(stones, {})[0]),
            wrap: (__VLS_ctx.variant === 'open'),
            dead: (__VLS_unwrap(dying, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_25));
        let __VLS_29;
        const __VLS_30 = {
            /** @type {typeof __VLS_29.turn} */
            onTurn: (onTurn),
        };
        void __VLS_30;
        const __VLS_31 = {
            /** @type {typeof __VLS_29.tap} */
            onTap: (onTap),
        };
        void __VLS_31;
        const __VLS_32 = {
            /** @type {typeof __VLS_29.multitouch} */
            onMultitouch: (pause),
        };
        void __VLS_32;
        var __VLS_27;
        var __VLS_28;
        if (waiting.value && !calm.value && !run.value.over) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "board-note" },
            });
            /** @type {__VLS_StyleScopedClasses['board-note']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            (run.value.steps === 0 ? __VLS_unwrap(t, {})[0]('snake.play.start') : __VLS_unwrap(t, {})[0]('snake.play.resume'));
        }
        if (snakeSettings.value.pad) {
            const __VLS_33 = DirectionPad;
            // @ts-ignore
            const __VLS_34 = __VLS_asFunctionalComponent1(__VLS_33, new {}({
                // @ts-ignore
                ...{ 'onTurn': {} },
                // @ts-ignore
                game: "snake",
            }));
            const __VLS_35 = __VLS_34({
                ...{ 'onTurn': {} },
                game: "snake",
            }, ...__VLS_functionalComponentArgsRest(__VLS_34));
            let __VLS_38;
            const __VLS_39 = {
                /** @type {typeof __VLS_38.turn} */
                onTurn: (onTurn),
            };
            void __VLS_39;
            var __VLS_36;
            var __VLS_37;
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "hint muted" },
        });
        /** @type {__VLS_StyleScopedClasses['hint']} */ ;
        /** @type {__VLS_StyleScopedClasses['muted']} */ ;
        (calm.value ? __VLS_unwrap(t, {})[0]('snake.play.calmHint') : __VLS_unwrap(t, {})[0]('snake.play.hint'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "visually-hidden" },
            'aria-live': "polite",
        });
        /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
        (__VLS_unwrap(summary, {})[0]);
        // @ts-ignore
        [run, run, run, run, run, run, run, snakeSettings, snakeSettings, hud, leftTail, stones, variant, dying, waiting, calm, calm, t, t, t, t, summary,];
    }
    const __VLS_40 = PauseMenu;
    // @ts-ignore
    const __VLS_41 = __VLS_asFunctionalComponent1(__VLS_40, new {}({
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
        confirmMessage: (__VLS_unwrap(t, {})[0]('snake.pause.confirmNew')),
    }));
    const __VLS_42 = __VLS_41({
        ...{ 'onNew': {} },
        ...{ 'onConfirmed': {} },
        ...{ 'onQuit': {} },
        open: (menuOpen.value),
        confirm: (__VLS_unwrap(confirmNew, {})[0]),
        confirmMessage: (__VLS_unwrap(t, {})[0]('snake.pause.confirmNew')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_41));
    let __VLS_45;
    const __VLS_46 = {
        /** @type {typeof __VLS_45.new} */
        onNew: (session.value.requestNew),
    };
    void __VLS_46;
    const __VLS_47 = {
        /** @type {typeof __VLS_45.confirmed} */
        onConfirmed: (session.value.startNew),
    };
    void __VLS_47;
    const __VLS_48 = {
        /** @type {typeof __VLS_45.quit} */
        onQuit: (session.value.toMenu),
    };
    void __VLS_48;
    var __VLS_43;
    var __VLS_44;
    const __VLS_49 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_50 = __VLS_asFunctionalComponent1(__VLS_49, new {}({
        // @ts-ignore
        onMenu: (session.value.toMenu),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('snake.result.menu')),
        // @ts-ignore
        onHome: (session.value.toHome),
        // @ts-ignore
        open: (result.value !== null),
        // @ts-ignore
        title: (result.value?.won ? __VLS_unwrap(t, {})[0]('snake.result.won') : __VLS_unwrap(t, {})[0]('snake.result.gameOver')),
        // @ts-ignore
        share: (result.value ? { game: 'snake', variant: __VLS_ctx.variant, result: __VLS_unwrap(formatNumber, {})[0](result.value.score), kind: 'score', newBest: result.value.newBest } : undefined),
        // @ts-ignore
        celebrate: ((result.value?.newBest || result.value?.won) ?? false),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }));
    const __VLS_51 = __VLS_50({
        onMenu: (session.value.toMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('snake.result.menu')),
        onHome: (session.value.toHome),
        open: (result.value !== null),
        title: (result.value?.won ? __VLS_unwrap(t, {})[0]('snake.result.won') : __VLS_unwrap(t, {})[0]('snake.result.gameOver')),
        share: (result.value ? { game: 'snake', variant: __VLS_ctx.variant, result: __VLS_unwrap(formatNumber, {})[0](result.value.score), kind: 'score', newBest: result.value.newBest } : undefined),
        celebrate: ((result.value?.newBest || result.value?.won) ?? false),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }, ...__VLS_functionalComponentArgsRest(__VLS_50));
    var __VLS_52;
    const { default: __VLS_54 } = __VLS_nonNull(__VLS_52.slots);
    {
        const { actions: __VLS_55 } = __VLS_nonNull(__VLS_52.slots);
        const __VLS_56 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_57 = __VLS_asFunctionalComponent1(__VLS_56, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            block: true,
        }));
        const __VLS_58 = __VLS_57({
            ...{ 'onClick': {} },
            variant: "primary",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_57));
        let __VLS_61;
        const __VLS_62 = {
            /** @type {typeof __VLS_61.click} */
            onClick: (session.value.startNew),
        };
        void __VLS_62;
        var __VLS_59;
        var __VLS_60;
        const { default: __VLS_63 } = __VLS_nonNull(__VLS_59.slots);
        (__VLS_unwrap(t, {})[0]('common.arcade.playAgain'));
        // @ts-ignore
        [result, result, result, result, result, result, result, result, menuOpen, variant, t, t, t, t, t, t, confirmNew, session, session, session, session, session, session, formatNumber, resultRows,];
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
