/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref } from 'vue';
import AppButton from '@/components/AppButton.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import LoadingOverlay from '@/components/LoadingOverlay.vue';
import PlayBar from '@/components/PlayBar.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import { formatDuration } from '@/core/format';
import { t } from '@/core/i18n';
import { motionEnabled } from '@/core/theme';
import { showToast } from '@/core/toast';
import { usePuzzleSession } from '@/core/usePuzzleSession';
import ArrowsBoard from './ArrowsBoard.vue';
import ArrowsRules from './ArrowsRules.vue';
import { descriptor, DIFFICULTIES, saveSlot } from './index';
import { arrowAt, hintArrow, tapArrow } from './logic/rules';
import { LIVES } from './logic/types';
import { arrowsPool } from './pool';
const { defineProps, } = {};
/** Duration of the slide-out animation (ms). */
const LEAVE_MS = 420;
const leaving = ref([]);
const bump = ref(null);
const highlight = ref(null);
function freshAttempt(next) {
    return { puzzle: next, removed: [], lives: LIVES, actions: 0, elapsedMs: 0, hintsUsed: 0 };
}
const props = defineProps();
const session = usePuzzleSession({
    gameId: 'arrows',
    slot: saveSlot,
    variants: DIFFICULTIES,
    newGame: () => props.newGame,
    seed: () => props.seed,
    seedOf: (save) => save.puzzle.seed,
    version: descriptor.seeded?.version,
    variantOf: (save) => save.puzzle.difficulty,
    create: async (difficulty, seed) => freshAttempt(await (seed === undefined ? arrowsPool.take(difficulty) : arrowsPool.make(difficulty, seed))),
    onShow: () => {
        leaving.value = [];
        bump.value = null;
        highlight.value = null;
    },
    // Let the last arrow slide out before the dialog covers the board.
    resultDelayMs: LEAVE_MS + 300,
});
const { status, game, stopwatch, result, showResult, showRules, later, markStarted, persist } = session;
const puzzle = computed(() => game.value?.puzzle ?? null);
const arrowsLeft = computed(() => game.value ? game.value.puzzle.arrows.length - game.value.removed.length : 0);
/** "Easy · 6×6" – shown in the HUD (the app bar is too narrow for it on phones). */
const levelLabel = computed(() => puzzle.value
    ? t('common.variantLabel', {
        difficulty: t(`difficulty.${puzzle.value.difficulty}`),
        size: t('arrows.sizeLabel', { size: puzzle.value.size }),
    })
    : '');
// --- Playing -----------------------------------------------------------------------
let animationKey = 0;
function onTap(cell) {
    const current = game.value;
    if (!current || status.value !== 'playing')
        return;
    const id = arrowAt(current.puzzle, current.removed, cell);
    if (id < 0)
        return;
    const outcome = tapArrow(current.puzzle, current, id);
    if (outcome.kind === 'none')
        return;
    markStarted();
    current.actions += 1;
    highlight.value = null;
    if (outcome.kind === 'exit') {
        current.removed = outcome.state.removed;
        const key = ++animationKey;
        leaving.value = [...leaving.value, { id, key }];
        later(() => (leaving.value = leaving.value.filter((entry) => entry.key !== key)), motionEnabled.value ? LEAVE_MS : 0);
        if (outcome.solved)
            session.win();
        else
            persist();
        return;
    }
    current.lives = outcome.state.lives;
    bump.value = { arrow: id, blocker: outcome.blocker, key: ++animationKey };
    const bumpKey = bump.value.key;
    later(() => {
        if (bump.value?.key === bumpKey)
            bump.value = null;
    }, 900);
    if (outcome.failed)
        fail();
    else {
        showToast(t('arrows.play.blocked'));
        persist();
    }
}
// --- Hints -----------------------------------------------------------------------------
function requestHint() {
    if (!game.value || status.value !== 'playing')
        return;
    const id = hintArrow(game.value.puzzle, game.value.removed);
    if (id === null)
        return;
    highlight.value = id;
    game.value.hintsUsed += 1;
    showToast(t('arrows.play.hintShown'));
    persist();
}
// --- Restart -------------------------------------------------------------------------
const confirmRestart = ref(false);
/** Starts the same puzzle again (after a failure or via Restart). */
function restartAttempt() {
    if (game.value)
        session.restart(freshAttempt(game.value.puzzle));
}
function confirmedRestart() {
    confirmRestart.value = false;
    restartAttempt();
}
// --- End of an attempt ------------------------------------------------------------
function fail() {
    if (!game.value)
        return;
    stopwatch.pause();
    status.value = 'lost';
    saveSlot.clear();
    result.value = { timeMs: Math.round(stopwatch.elapsedMs.value), newBest: false };
    later(() => (showResult.value = true), motionEnabled.value ? 700 : 0);
}
const resultRows = computed(() => {
    if (!game.value || !result.value)
        return [];
    const p = game.value.puzzle;
    const rows = [
        { label: t('common.difficulty'), value: t(`difficulty.${p.difficulty}`) },
        { label: t('common.size'), value: t('arrows.sizeLabel', { size: p.size }) },
        { label: t('common.time'), value: formatDuration(result.value.timeMs), highlight: result.value.newBest },
    ];
    if (status.value === 'won') {
        rows.push({ label: t('arrows.result.livesLeft'), value: `${game.value.lives} / ${LIVES}`, highlight: false });
    }
    else {
        rows.push({ label: t('arrows.result.arrowsLeft'), value: String(arrowsLeft.value), highlight: false });
    }
    rows.push({ label: t('common.hints'), value: String(game.value.hintsUsed), highlight: false });
    return rows;
});
function tryAgain() {
    showResult.value = false;
    restartAttempt();
}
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
    arrowsSettings: {},
    confirmRestart: {},
    session: {},
    result: {},
});
const __VLS_template = () => {
    const { status, stopwatch, game, arrowsSettings, confirmRestart, session, result } = __VLS_dotValueBindings();
    void {};
    const __VLS_0 = PlayBar || PlayBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('arrows.name')),
        // @ts-ignore
        backTo: "/arrows",
        // @ts-ignore
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        // @ts-ignore
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        // @ts-ignore
        rulesTitle: (__VLS_unwrap(t, {})[0]('arrows.rules.title')),
        // @ts-ignore
        tutorial: ({ name: 'arrows-tutorial' }),
    }));
    const __VLS_2 = __VLS_1({
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        title: (__VLS_unwrap(t, {})[0]('arrows.name')),
        backTo: "/arrows",
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        rulesTitle: (__VLS_unwrap(t, {})[0]('arrows.rules.title')),
        tutorial: ({ name: 'arrows-tutorial' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    const __VLS_6 = ArrowsRules;
    // @ts-ignore
    const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new {}({}));
    const __VLS_8 = __VLS_7({}, ...__VLS_functionalComponentArgsRest(__VLS_7));
    // @ts-ignore
    [showRules, t, t, t, status, stopwatch,];
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "puzzle-play" },
    });
    /** @type {__VLS_StyleScopedClasses['puzzle-play']} */ ;
    const __VLS_11 = GameBackdrop;
    // @ts-ignore
    const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new {}({
        // @ts-ignore
        game: "arrows",
    }));
    const __VLS_13 = __VLS_12({
        game: "arrows",
    }, ...__VLS_functionalComponentArgsRest(__VLS_12));
    if (status.value === 'loading' || !game.value) {
        const __VLS_16 = LoadingOverlay;
        // @ts-ignore
        const __VLS_17 = __VLS_asFunctionalComponent1(__VLS_16, new {}({
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0]('common.generating')),
        }));
        const __VLS_18 = __VLS_17({
            label: (__VLS_unwrap(t, {})[0]('common.generating')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_17));
    }
    else {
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
            'aria-label': (__VLS_unwrap(t, {})[0]('arrows.play.livesValue', { lives: game.value.lives, max: __VLS_unwrap(LIVES, {})[0] })),
        });
        /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__label" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
        (__VLS_unwrap(t, {})[0]('arrows.play.lives'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hearts" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['hearts']} */ ;
        const __VLS_21 = __VLS_tryAsConstant((__VLS_unwrap(LIVES, {})[0]));
        for (const [i] of __VLS_vFor(__VLS_nonNull(__VLS_21))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
                key: (i),
                ...{ class: "heart" },
                ...{ class: ({ 'heart--lost': i > game.value.lives }) },
                viewBox: "0 0 24 24",
            });
            /** @type {__VLS_StyleScopedClasses['heart']} */ ;
            /** @type {__VLS_StyleScopedClasses['heart--lost']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 4 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.2 0 5.6 3.1 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z",
            });
            // @ts-ignore
            [t, t, t, t, status, game, game, game, levelLabel, LIVES, LIVES,];
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "hud__item" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__label" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
        (__VLS_unwrap(t, {})[0]('arrows.play.left'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__value" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
        (__VLS_unwrap(arrowsLeft, {})[0]);
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "board-wrap" },
        });
        /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
        const __VLS_22 = ArrowsBoard;
        // @ts-ignore
        const __VLS_23 = __VLS_asFunctionalComponent1(__VLS_22, new {}({
            // @ts-ignore
            ...{ 'onTap': {} },
            // @ts-ignore
            size: (game.value.puzzle.size),
            // @ts-ignore
            arrows: (game.value.puzzle.arrows),
            // @ts-ignore
            removed: (game.value.removed),
            // @ts-ignore
            leaving: (__VLS_unwrap(leaving, {})[0]),
            // @ts-ignore
            bump: (__VLS_unwrap(bump, {})[0]),
            // @ts-ignore
            highlight: (__VLS_unwrap(highlight, {})[0]),
            // @ts-ignore
            showBlockedPath: (arrowsSettings.value.showBlockedPath),
            // @ts-ignore
            disabled: (status.value !== 'playing'),
        }));
        const __VLS_24 = __VLS_23({
            ...{ 'onTap': {} },
            size: (game.value.puzzle.size),
            arrows: (game.value.puzzle.arrows),
            removed: (game.value.removed),
            leaving: (__VLS_unwrap(leaving, {})[0]),
            bump: (__VLS_unwrap(bump, {})[0]),
            highlight: (__VLS_unwrap(highlight, {})[0]),
            showBlockedPath: (arrowsSettings.value.showBlockedPath),
            disabled: (status.value !== 'playing'),
        }, ...__VLS_functionalComponentArgsRest(__VLS_23));
        let __VLS_27;
        const __VLS_28 = {
            /** @type {typeof __VLS_27.tap} */
            onTap: (onTap),
        };
        void __VLS_28;
        var __VLS_25;
        var __VLS_26;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "toolbar" },
        });
        /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
        const __VLS_29 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_30 = __VLS_asFunctionalComponent1(__VLS_29, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            icon: "hint",
            // @ts-ignore
            disabled: (status.value !== 'playing'),
        }));
        const __VLS_31 = __VLS_30({
            ...{ 'onClick': {} },
            icon: "hint",
            disabled: (status.value !== 'playing'),
        }, ...__VLS_functionalComponentArgsRest(__VLS_30));
        let __VLS_34;
        const __VLS_35 = {
            /** @type {typeof __VLS_34.click} */
            onClick: (requestHint),
        };
        void __VLS_35;
        var __VLS_32;
        var __VLS_33;
        const { default: __VLS_36 } = __VLS_nonNull(__VLS_32.slots);
        (__VLS_unwrap(t, {})[0]('common.hint'));
        // @ts-ignore
        [t, t, status, status, game, game, game, arrowsLeft, leaving, bump, highlight, arrowsSettings,];
        const __VLS_37 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_38 = __VLS_asFunctionalComponent1(__VLS_37, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            icon: "restart",
            // @ts-ignore
            disabled: (status.value !== 'playing'),
        }));
        const __VLS_39 = __VLS_38({
            ...{ 'onClick': {} },
            icon: "restart",
            disabled: (status.value !== 'playing'),
        }, ...__VLS_functionalComponentArgsRest(__VLS_38));
        let __VLS_42;
        const __VLS_43 = {
            /** @type {typeof __VLS_42.click} */
            onClick: (...[$event]) => {
                void $event;
                if (!!(status.value === 'loading' || !game.value))
                    throw 0;
                return (confirmRestart.value = true);
                // @ts-ignore
                [status, confirmRestart,];
            },
        };
        void __VLS_43;
        var __VLS_40;
        var __VLS_41;
        const { default: __VLS_44 } = __VLS_nonNull(__VLS_40.slots);
        (__VLS_unwrap(t, {})[0]('arrows.play.restart'));
        // @ts-ignore
        [t,];
    }
    const __VLS_45 = ConfirmDialog;
    // @ts-ignore
    const __VLS_46 = __VLS_asFunctionalComponent1(__VLS_45, new {}({
        // @ts-ignore
        ...{ 'onConfirm': {} },
        // @ts-ignore
        ...{ 'onCancel': {} },
        // @ts-ignore
        open: (confirmRestart.value),
        // @ts-ignore
        message: (__VLS_unwrap(t, {})[0]('arrows.play.restartConfirm')),
        // @ts-ignore
        confirmLabel: (__VLS_unwrap(t, {})[0]('arrows.play.restart')),
        // @ts-ignore
        danger: true,
    }));
    const __VLS_47 = __VLS_46({
        ...{ 'onConfirm': {} },
        ...{ 'onCancel': {} },
        open: (confirmRestart.value),
        message: (__VLS_unwrap(t, {})[0]('arrows.play.restartConfirm')),
        confirmLabel: (__VLS_unwrap(t, {})[0]('arrows.play.restart')),
        danger: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_46));
    let __VLS_50;
    const __VLS_51 = {
        /** @type {typeof __VLS_50.confirm} */
        onConfirm: (confirmedRestart),
    };
    void __VLS_51;
    const __VLS_52 = {
        /** @type {typeof __VLS_50.cancel} */
        onCancel: (...[$event]) => {
            void $event;
            return (confirmRestart.value = false);
            // @ts-ignore
            [t, t, confirmRestart, confirmRestart,];
        },
    };
    void __VLS_52;
    var __VLS_48;
    var __VLS_49;
    const __VLS_53 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_54 = __VLS_asFunctionalComponent1(__VLS_53, new {}({
        // @ts-ignore
        onMenu: (session.value.goToMenu),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('arrows.play.toMenu')),
        // @ts-ignore
        onHome: (session.value.goHome),
        // @ts-ignore
        open: (__VLS_unwrap(showResult, {})[0]),
        // @ts-ignore
        title: (status.value === 'won' ? __VLS_unwrap(t, {})[0]('common.solved') : __VLS_unwrap(t, {})[0]('arrows.result.failedTitle')),
        // @ts-ignore
        subtitle: (status.value === 'won' ? __VLS_unwrap(t, {})[0]('arrows.result.solvedText') : __VLS_unwrap(t, {})[0]('arrows.result.failedText')),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
        // @ts-ignore
        icon: (status.value === 'won' ? 'trophy' : 'restart'),
        // @ts-ignore
        share: (status.value === 'won' && result.value && game.value ? { game: 'arrows', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
    }));
    const __VLS_55 = __VLS_54({
        onMenu: (session.value.goToMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('arrows.play.toMenu')),
        onHome: (session.value.goHome),
        open: (__VLS_unwrap(showResult, {})[0]),
        title: (status.value === 'won' ? __VLS_unwrap(t, {})[0]('common.solved') : __VLS_unwrap(t, {})[0]('arrows.result.failedTitle')),
        subtitle: (status.value === 'won' ? __VLS_unwrap(t, {})[0]('arrows.result.solvedText') : __VLS_unwrap(t, {})[0]('arrows.result.failedText')),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
        icon: (status.value === 'won' ? 'trophy' : 'restart'),
        share: (status.value === 'won' && result.value && game.value ? { game: 'arrows', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
    }, ...__VLS_functionalComponentArgsRest(__VLS_54));
    var __VLS_56;
    const { default: __VLS_58 } = __VLS_nonNull(__VLS_56.slots);
    {
        const { actions: __VLS_59 } = __VLS_nonNull(__VLS_56.slots);
        if (status.value === 'won') {
            const __VLS_60 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_61 = __VLS_asFunctionalComponent1(__VLS_60, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                variant: "primary",
                // @ts-ignore
                block: true,
            }));
            const __VLS_62 = __VLS_61({
                ...{ 'onClick': {} },
                variant: "primary",
                block: true,
            }, ...__VLS_functionalComponentArgsRest(__VLS_61));
            let __VLS_65;
            const __VLS_66 = {
                /** @type {typeof __VLS_65.click} */
                onClick: (session.value.playAgain),
            };
            void __VLS_66;
            var __VLS_63;
            var __VLS_64;
            const { default: __VLS_67 } = __VLS_nonNull(__VLS_63.slots);
            (__VLS_unwrap(t, {})[0]('common.newGame'));
            // @ts-ignore
            [t, t, t, t, t, t, t, status, status, status, status, status, game, game, game, session, session, session, showResult, resultRows, result, result, result, result, formatDuration,];
        }
        else {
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
                onClick: (tryAgain),
            };
            void __VLS_74;
            var __VLS_71;
            var __VLS_72;
            const { default: __VLS_75 } = __VLS_nonNull(__VLS_71.slots);
            (__VLS_unwrap(t, {})[0]('arrows.result.tryAgain'));
            // @ts-ignore
            [t,];
            const __VLS_76 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_77 = __VLS_asFunctionalComponent1(__VLS_76, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                block: true,
            }));
            const __VLS_78 = __VLS_77({
                ...{ 'onClick': {} },
                block: true,
            }, ...__VLS_functionalComponentArgsRest(__VLS_77));
            let __VLS_81;
            const __VLS_82 = {
                /** @type {typeof __VLS_81.click} */
                onClick: (session.value.playAgain),
            };
            void __VLS_82;
            var __VLS_79;
            var __VLS_80;
            const { default: __VLS_83 } = __VLS_nonNull(__VLS_79.slots);
            (__VLS_unwrap(t, {})[0]('arrows.result.newPuzzle'));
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
