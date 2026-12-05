/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import AppButton from '@/components/AppButton.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import PlayBar from '@/components/PlayBar.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import { formatDuration } from '@/core/format';
import { t } from '@/core/i18n';
import { randomSeed } from '@/core/rng';
import { showToast } from '@/core/toast';
import { usePuzzleSession } from '@/core/usePuzzleSession';
import CodeBreakerRules from './CodeBreakerRules.vue';
import CodeBreakerBoard from './CodeBreakerBoard.vue';
import { descriptor, DIFFICULTIES, saveSlot, sizeLabel } from './index';
import { consistentGuess, generatePuzzle, isConsistent, isValidGuess, possibleCodes, score } from './logic/logic';
import { PARAMS } from './logic/types';
import { codeBreakerSettings } from './settings';
const { defineProps, } = {};
const selectedSlot = ref(0);
function fresh(puzzle) {
    const { positions } = PARAMS[puzzle.difficulty];
    return { puzzle, guesses: [], current: new Array(positions).fill(null), elapsedMs: 0, hintsUsed: 0 };
}
const props = defineProps();
const session = usePuzzleSession({
    gameId: 'codebreaker',
    slot: saveSlot,
    variants: DIFFICULTIES,
    newGame: () => props.newGame,
    seed: () => props.seed,
    seedOf: (save) => save.puzzle.seed,
    version: descriptor.seeded?.version,
    variantOf: (save) => save.puzzle.difficulty,
    create: (difficulty, seed) => fresh(generatePuzzle(difficulty, seed ?? randomSeed())),
    onShow: (save) => {
        const firstEmpty = save.current.indexOf(null);
        selectedSlot.value = firstEmpty >= 0 ? firstEmpty : null;
    },
    resultDelayMs: 700,
});
const { status, game, stopwatch, result, showResult, showRules, markStarted, persist } = session;
/** The secret code is shown once the game is over. */
const revealed = computed(() => status.value === 'won' || status.value === 'lost');
const params = computed(() => (game.value ? PARAMS[game.value.puzzle.difficulty] : PARAMS.easy));
const guessesLeft = computed(() => (game.value ? params.value.guesses - game.value.guesses.length : 0));
const levelLabel = computed(() => game.value
    ? t('common.variantLabel', {
        difficulty: t(`difficulty.${game.value.puzzle.difficulty}`),
        size: sizeLabel(game.value.puzzle.difficulty),
    })
    : '');
const possible = computed(() => game.value && codeBreakerSettings.value.showPossible ? possibleCodes(game.value.puzzle, game.value.guesses) : null);
const complete = computed(() => game.value?.current.every((color) => color !== null) ?? false);
const contradicts = computed(() => {
    const g = game.value;
    if (!g || !codeBreakerSettings.value.checkGuesses || !complete.value)
        return false;
    return !isConsistent(g.current, g.guesses, g.puzzle.code);
});
onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
// --- Entering a guess --------------------------------------------------------------
function pickColor(color) {
    const g = game.value;
    if (!g || status.value !== 'playing')
        return;
    const slot = selectedSlot.value ?? g.current.indexOf(null);
    if (slot < 0)
        return;
    g.current = g.current.map((c, i) => (i === slot ? color : c));
    // Continue with the next empty slot to the right, then from the start.
    const after = g.current.findIndex((c, i) => i > slot && c === null);
    const next = after >= 0 ? after : g.current.indexOf(null);
    selectedSlot.value = next >= 0 ? next : null;
    persist();
}
function tapSlot(slot) {
    const g = game.value;
    if (!g || status.value !== 'playing')
        return;
    if (selectedSlot.value === slot && g.current[slot] !== null) {
        g.current = g.current.map((c, i) => (i === slot ? null : c));
        persist();
    }
    selectedSlot.value = slot;
}
function clear() {
    const g = game.value;
    if (!g || status.value !== 'playing')
        return;
    g.current = g.current.map(() => null);
    selectedSlot.value = 0;
    persist();
}
function clearLast() {
    const g = game.value;
    if (!g)
        return;
    let last = g.current.length - 1;
    while (last >= 0 && g.current[last] === null)
        last--;
    if (last < 0)
        return;
    g.current = g.current.map((c, i) => (i === last ? null : c));
    selectedSlot.value = last;
    persist();
}
function submit() {
    const g = game.value;
    if (!g || status.value !== 'playing' || !complete.value)
        return;
    if (!isValidGuess(g.current, g.puzzle.difficulty)) {
        showToast(t('codebreaker.play.repeatsNotAllowed'));
        return;
    }
    const guess = [...g.current];
    markStarted();
    g.guesses = [...g.guesses, guess];
    g.current = g.current.map(() => null);
    selectedSlot.value = 0;
    if (score(g.puzzle.code, guess).exact === params.value.positions)
        session.win();
    else if (g.guesses.length >= params.value.guesses)
        lose();
    else
        persist();
}
function onKeydown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || status.value !== 'playing')
        return;
    const target = event.target;
    if (target?.closest('dialog, input, textarea'))
        return;
    const n = Number(event.key);
    if (Number.isInteger(n) && n >= 1 && n <= params.value.colors) {
        event.preventDefault();
        pickColor(n - 1);
    }
    else if (event.key === 'Backspace') {
        event.preventDefault();
        clearLast();
    }
    else if (event.key === 'Enter' && complete.value && !target?.closest('button')) {
        event.preventDefault();
        submit();
    }
}
// --- Hints -----------------------------------------------------------------------------
function requestHint() {
    const g = game.value;
    if (!g || status.value !== 'playing')
        return;
    markStarted();
    g.current = consistentGuess(g.puzzle, g.guesses, randomSeed());
    g.hintsUsed += 1;
    selectedSlot.value = null;
    showToast(t('codebreaker.play.hintFilled'));
    persist();
}
// --- New code ------------------------------------------------------------------------
const confirmRestart = ref(false);
function confirmedRestart() {
    confirmRestart.value = false;
    void session.startNew(game.value?.puzzle.difficulty ?? 'easy');
}
// --- End -------------------------------------------------------------------------------
function lose() {
    stopwatch.pause();
    status.value = 'lost';
    saveSlot.clear();
    result.value = { timeMs: Math.round(stopwatch.elapsedMs.value), newBest: false };
    session.openResultSoon();
}
const resultRows = computed(() => {
    const g = game.value;
    if (!g || !result.value)
        return [];
    return [
        { label: t('common.difficulty'), value: t(`difficulty.${g.puzzle.difficulty}`) },
        { label: t('common.time'), value: formatDuration(result.value.timeMs), highlight: result.value.newBest },
        { label: t('codebreaker.result.guesses'), value: `${g.guesses.length} / ${params.value.guesses}` },
        { label: t('common.hints'), value: String(g.hintsUsed) },
    ];
});
session.init();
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
    status: {},
    stopwatch: {},
    game: {},
    possible: {},
    complete: {},
    confirmRestart: {},
    session: {},
    result: {},
});
const __VLS_template = () => {
    const { status, stopwatch, game, possible, complete, confirmRestart, session, result } = __VLS_dotValueBindings();
    void {};
    const __VLS_0 = PlayBar || PlayBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('codebreaker.name')),
        // @ts-ignore
        backTo: "/codebreaker",
        // @ts-ignore
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        // @ts-ignore
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        // @ts-ignore
        rulesTitle: (__VLS_unwrap(t, {})[0]('codebreaker.rules.title')),
        // @ts-ignore
        tutorial: ({ name: 'codebreaker-tutorial' }),
    }));
    const __VLS_2 = __VLS_1({
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        title: (__VLS_unwrap(t, {})[0]('codebreaker.name')),
        backTo: "/codebreaker",
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        rulesTitle: (__VLS_unwrap(t, {})[0]('codebreaker.rules.title')),
        tutorial: ({ name: 'codebreaker-tutorial' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    const __VLS_6 = CodeBreakerRules;
    // @ts-ignore
    const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new {}({}));
    const __VLS_8 = __VLS_7({}, ...__VLS_functionalComponentArgsRest(__VLS_7));
    // @ts-ignore
    [showRules, t, t, t, status, stopwatch,];
    if (game.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
            ...{ class: "puzzle-play" },
        });
        /** @type {__VLS_StyleScopedClasses['puzzle-play']} */ ;
        const __VLS_11 = GameBackdrop;
        // @ts-ignore
        const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new {}({
            // @ts-ignore
            game: "codebreaker",
        }));
        const __VLS_13 = __VLS_12({
            game: "codebreaker",
        }, ...__VLS_functionalComponentArgsRest(__VLS_12));
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "hud tabular" },
        });
        /** @type {__VLS_StyleScopedClasses['hud']} */ ;
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "hud__item" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__label" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
        (__VLS_unwrap(t, {})[0]('common.difficulty'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__value hud__value--level" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
        /** @type {__VLS_StyleScopedClasses['hud__value--level']} */ ;
        (__VLS_unwrap(levelLabel, {})[0]);
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "hud__item" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__label" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
        (__VLS_unwrap(t, {})[0]('codebreaker.play.guessesLeft'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__value" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
        (__VLS_unwrap(guessesLeft, {})[0]);
        if (possible.value !== null) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "hud__item" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "hud__label" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
            (__VLS_unwrap(t, {})[0]('codebreaker.play.possible'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "hud__value" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
            (possible.value);
        }
        const __VLS_16 = CodeBreakerBoard;
        // @ts-ignore
        const __VLS_17 = __VLS_asFunctionalComponent1(__VLS_16, new {}({
            // @ts-ignore
            ...{ 'onTapSlot': {} },
            // @ts-ignore
            ...{ 'onPick': {} },
            // @ts-ignore
            params: (__VLS_unwrap(params, {})[0]),
            // @ts-ignore
            code: (game.value.puzzle.code),
            // @ts-ignore
            revealed: (__VLS_unwrap(revealed, {})[0]),
            // @ts-ignore
            guesses: (game.value.guesses),
            // @ts-ignore
            current: (game.value.current),
            // @ts-ignore
            selectedSlot: (__VLS_unwrap(selectedSlot, {})[0]),
            // @ts-ignore
            playing: (status.value === 'playing'),
            // @ts-ignore
            contradicts: (__VLS_unwrap(contradicts, {})[0]),
        }));
        const __VLS_18 = __VLS_17({
            ...{ 'onTapSlot': {} },
            ...{ 'onPick': {} },
            params: (__VLS_unwrap(params, {})[0]),
            code: (game.value.puzzle.code),
            revealed: (__VLS_unwrap(revealed, {})[0]),
            guesses: (game.value.guesses),
            current: (game.value.current),
            selectedSlot: (__VLS_unwrap(selectedSlot, {})[0]),
            playing: (status.value === 'playing'),
            contradicts: (__VLS_unwrap(contradicts, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_17));
        let __VLS_21;
        const __VLS_22 = {
            /** @type {typeof __VLS_21.tapSlot} */
            onTapSlot: (tapSlot),
        };
        void __VLS_22;
        const __VLS_23 = {
            /** @type {typeof __VLS_21.pick} */
            onPick: (pickColor),
        };
        void __VLS_23;
        var __VLS_19;
        var __VLS_20;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "toolbar" },
        });
        /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
        const __VLS_24 = AppButton;
        // @ts-ignore
        const __VLS_25 = __VLS_asFunctionalComponent1(__VLS_24, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            ...{ class: "toolbar__icon" },
            // @ts-ignore
            icon: "eraser",
            // @ts-ignore
            disabled: (status.value !== 'playing'),
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0]('codebreaker.play.clear')),
        }));
        const __VLS_26 = __VLS_25({
            ...{ 'onClick': {} },
            ...{ class: "toolbar__icon" },
            icon: "eraser",
            disabled: (status.value !== 'playing'),
            label: (__VLS_unwrap(t, {})[0]('codebreaker.play.clear')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_25));
        let __VLS_29;
        const __VLS_30 = {
            /** @type {typeof __VLS_29.click} */
            onClick: (clear),
        };
        void __VLS_30;
        /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
        var __VLS_27;
        var __VLS_28;
        const __VLS_31 = AppButton;
        // @ts-ignore
        const __VLS_32 = __VLS_asFunctionalComponent1(__VLS_31, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            ...{ class: "toolbar__icon" },
            // @ts-ignore
            icon: "hint",
            // @ts-ignore
            disabled: (status.value !== 'playing'),
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0]('common.hint')),
        }));
        const __VLS_33 = __VLS_32({
            ...{ 'onClick': {} },
            ...{ class: "toolbar__icon" },
            icon: "hint",
            disabled: (status.value !== 'playing'),
            label: (__VLS_unwrap(t, {})[0]('common.hint')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_32));
        let __VLS_36;
        const __VLS_37 = {
            /** @type {typeof __VLS_36.click} */
            onClick: (requestHint),
        };
        void __VLS_37;
        /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
        var __VLS_34;
        var __VLS_35;
        const __VLS_38 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_39 = __VLS_asFunctionalComponent1(__VLS_38, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            icon: "check",
            // @ts-ignore
            disabled: (status.value !== 'playing' || !complete.value),
        }));
        const __VLS_40 = __VLS_39({
            ...{ 'onClick': {} },
            variant: "primary",
            icon: "check",
            disabled: (status.value !== 'playing' || !complete.value),
        }, ...__VLS_functionalComponentArgsRest(__VLS_39));
        let __VLS_43;
        const __VLS_44 = {
            /** @type {typeof __VLS_43.click} */
            onClick: (submit),
        };
        void __VLS_44;
        var __VLS_41;
        var __VLS_42;
        const { default: __VLS_45 } = __VLS_nonNull(__VLS_41.slots);
        (__VLS_unwrap(t, {})[0]('codebreaker.play.guess'));
        // @ts-ignore
        [t, t, t, t, t, t, status, status, status, status, game, game, game, game, levelLabel, guessesLeft, possible, possible, params, revealed, selectedSlot, contradicts, complete,];
        const __VLS_46 = AppButton;
        // @ts-ignore
        const __VLS_47 = __VLS_asFunctionalComponent1(__VLS_46, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            ...{ class: "toolbar__icon" },
            // @ts-ignore
            icon: "restart",
            // @ts-ignore
            disabled: (status.value !== 'playing'),
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0]('codebreaker.play.restart')),
        }));
        const __VLS_48 = __VLS_47({
            ...{ 'onClick': {} },
            ...{ class: "toolbar__icon" },
            icon: "restart",
            disabled: (status.value !== 'playing'),
            label: (__VLS_unwrap(t, {})[0]('codebreaker.play.restart')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_47));
        let __VLS_51;
        const __VLS_52 = {
            /** @type {typeof __VLS_51.click} */
            onClick: (...[$event]) => {
                void $event;
                if (!(game.value))
                    throw 0;
                return (confirmRestart.value = true);
                // @ts-ignore
                [t, status, confirmRestart,];
            },
        };
        void __VLS_52;
        /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
        var __VLS_49;
        var __VLS_50;
    }
    const __VLS_53 = ConfirmDialog;
    // @ts-ignore
    const __VLS_54 = __VLS_asFunctionalComponent1(__VLS_53, new {}({
        // @ts-ignore
        ...{ 'onConfirm': {} },
        // @ts-ignore
        ...{ 'onCancel': {} },
        // @ts-ignore
        open: (confirmRestart.value),
        // @ts-ignore
        message: (__VLS_unwrap(t, {})[0]('codebreaker.play.restartConfirm')),
        // @ts-ignore
        confirmLabel: (__VLS_unwrap(t, {})[0]('codebreaker.play.restart')),
        // @ts-ignore
        danger: true,
    }));
    const __VLS_55 = __VLS_54({
        ...{ 'onConfirm': {} },
        ...{ 'onCancel': {} },
        open: (confirmRestart.value),
        message: (__VLS_unwrap(t, {})[0]('codebreaker.play.restartConfirm')),
        confirmLabel: (__VLS_unwrap(t, {})[0]('codebreaker.play.restart')),
        danger: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_54));
    let __VLS_58;
    const __VLS_59 = {
        /** @type {typeof __VLS_58.confirm} */
        onConfirm: (confirmedRestart),
    };
    void __VLS_59;
    const __VLS_60 = {
        /** @type {typeof __VLS_58.cancel} */
        onCancel: (...[$event]) => {
            void $event;
            return (confirmRestart.value = false);
            // @ts-ignore
            [t, t, confirmRestart, confirmRestart,];
        },
    };
    void __VLS_60;
    var __VLS_56;
    var __VLS_57;
    const __VLS_61 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_62 = __VLS_asFunctionalComponent1(__VLS_61, new {}({
        // @ts-ignore
        onMenu: (session.value.goToMenu),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('codebreaker.play.toMenu')),
        // @ts-ignore
        onHome: (session.value.goHome),
        // @ts-ignore
        open: (__VLS_unwrap(showResult, {})[0]),
        // @ts-ignore
        title: (status.value === 'won' ? __VLS_unwrap(t, {})[0]('common.solved') : __VLS_unwrap(t, {})[0]('codebreaker.result.lostTitle')),
        // @ts-ignore
        subtitle: (status.value === 'won' ? __VLS_unwrap(t, {})[0]('codebreaker.result.solvedText') : __VLS_unwrap(t, {})[0]('codebreaker.result.lostText')),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
        // @ts-ignore
        icon: (status.value === 'won' ? 'trophy' : 'restart'),
        // @ts-ignore
        share: (status.value === 'won' && result.value && game.value ? { game: 'codebreaker', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
    }));
    const __VLS_63 = __VLS_62({
        onMenu: (session.value.goToMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('codebreaker.play.toMenu')),
        onHome: (session.value.goHome),
        open: (__VLS_unwrap(showResult, {})[0]),
        title: (status.value === 'won' ? __VLS_unwrap(t, {})[0]('common.solved') : __VLS_unwrap(t, {})[0]('codebreaker.result.lostTitle')),
        subtitle: (status.value === 'won' ? __VLS_unwrap(t, {})[0]('codebreaker.result.solvedText') : __VLS_unwrap(t, {})[0]('codebreaker.result.lostText')),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
        icon: (status.value === 'won' ? 'trophy' : 'restart'),
        share: (status.value === 'won' && result.value && game.value ? { game: 'codebreaker', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
    }, ...__VLS_functionalComponentArgsRest(__VLS_62));
    var __VLS_64;
    const { default: __VLS_66 } = __VLS_nonNull(__VLS_64.slots);
    {
        const { actions: __VLS_67 } = __VLS_nonNull(__VLS_64.slots);
        const __VLS_68 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_69 = __VLS_asFunctionalComponent1(__VLS_68, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            block: true,
        }));
        const __VLS_70 = __VLS_69({
            ...{ 'onClick': {} },
            variant: "primary",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_69));
        let __VLS_73;
        const __VLS_74 = {
            /** @type {typeof __VLS_73.click} */
            onClick: (session.value.playAgain),
        };
        void __VLS_74;
        var __VLS_71;
        var __VLS_72;
        const { default: __VLS_75 } = __VLS_nonNull(__VLS_71.slots);
        (status.value === 'won' ? __VLS_unwrap(t, {})[0]('common.newGame') : __VLS_unwrap(t, {})[0]('codebreaker.result.newCode'));
        // @ts-ignore
        [t, t, t, t, t, t, t, t, status, status, status, status, status, game, game, game, session, session, session, showResult, resultRows, result, result, result, result, formatDuration,];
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
