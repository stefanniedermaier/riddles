/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref, shallowRef, toRaw, triggerRef } from 'vue';
import { dropLastStep, pushStep } from '@/core/history';
import AppButton from '@/components/AppButton.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import LoadingOverlay from '@/components/LoadingOverlay.vue';
import PlayBar from '@/components/PlayBar.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import { formatDuration } from '@/core/format';
import { t } from '@/core/i18n';
import { showToast } from '@/core/toast';
import { usePuzzleSession } from '@/core/usePuzzleSession';
import { descriptor, DIFFICULTIES, saveSlot } from './index';
import LinksBoard from './LinksBoard.vue';
import LinksRules from './LinksRules.vue';
import { applyHint, beginStroke, countMove, coveredCells, extendStroke, hintColor, isConnected, isSolved, samePath, strokePaths, } from './logic/rules';
import { colorLabel } from './palette';
import { linksPool } from './pool';
const { defineProps, } = {};
/** Upper bound of stored undo steps. */
const MAX_UNDO = 300;
const stroke = shallowRef(null);
const flash = ref(null);
const props = defineProps();
const session = usePuzzleSession({
    gameId: 'links',
    slot: saveSlot,
    variants: DIFFICULTIES,
    newGame: () => props.newGame,
    seed: () => props.seed,
    seedOf: (save) => save.puzzle.seed,
    version: descriptor.seeded?.version,
    variantOf: (save) => save.puzzle.difficulty,
    create: async (difficulty, seed) => {
        const next = await (seed === undefined ? linksPool.take(difficulty) : linksPool.make(difficulty, seed));
        return {
            puzzle: next,
            paths: next.endpoints.map(() => []),
            elapsedMs: 0,
            hintsUsed: 0,
            moves: 0,
            lastColor: null,
            undo: [],
        };
    },
    onShow: () => (stroke.value = null),
    onUndo: () => undo(),
    resultDelayMs: 700,
});
const { status, game, stopwatch, result, showResult, showRules, saveProgress } = session;
const puzzle = computed(() => game.value?.puzzle ?? null);
/** Lines shown on the board (live while a stroke is in progress). */
const shownPaths = computed(() => {
    if (stroke.value)
        return strokePaths(stroke.value);
    return game.value?.paths ?? [];
});
const connected = computed(() => puzzle.value ? shownPaths.value.map((path, color) => isConnected(puzzle.value, color, path)) : []);
const connectedCount = computed(() => connected.value.filter(Boolean).length);
const filledPercent = computed(() => puzzle.value ? Math.round((coveredCells(shownPaths.value) / (puzzle.value.size * puzzle.value.size)) * 100) : 0);
const title = computed(() => puzzle.value ? `${t('links.name')} · ${t(`difficulty.${puzzle.value.difficulty}`)}` : t('links.name'));
// --- Drawing ---------------------------------------------------------------------------
function onStart(cell) {
    if (!game.value || status.value !== 'playing')
        return;
    stroke.value = beginStroke(game.value.puzzle, game.value.paths, cell);
}
function onMove(cell) {
    if (!game.value || !stroke.value)
        return;
    if (extendStroke(game.value.puzzle, stroke.value, cell))
        triggerRef(stroke);
}
function changed(next) {
    return !game.value || next.some((path, color) => !samePath(path, game.value.paths[color]));
}
/** Stores a new board state as one undo step. */
function commit(next) {
    if (!game.value)
        return;
    game.value.undo = pushStep(game.value.undo, toRaw(game.value.paths), MAX_UNDO);
    game.value.paths = next;
}
/** Highlights a line that just got connected (the timer is cleared when leaving). */
function pulse(color) {
    flash.value = color;
    session.later(() => {
        if (flash.value === color)
            flash.value = null;
    }, 700);
}
function onEnd() {
    const current = stroke.value;
    stroke.value = null;
    if (!game.value || !current)
        return;
    const next = strokePaths(current);
    if (!changed(next))
        return;
    const wasConnected = isConnected(game.value.puzzle, current.color, game.value.paths[current.color]);
    commit(next);
    const counted = countMove(game.value.moves, game.value.lastColor, current.color);
    game.value.moves = counted.moves;
    game.value.lastColor = counted.lastColor;
    if (!wasConnected && isConnected(game.value.puzzle, current.color, next[current.color]))
        pulse(current.color);
    afterChange();
}
function afterChange() {
    saveProgress();
    checkWin();
}
const canUndo = computed(() => status.value === 'playing' && (game.value?.undo.length ?? 0) > 0);
function undo() {
    if (!game.value || !canUndo.value)
        return;
    const previous = game.value.undo[game.value.undo.length - 1];
    game.value.undo = dropLastStep(game.value.undo);
    game.value.paths = previous;
    saveProgress();
}
const confirmRestart = ref(false);
function restart() {
    confirmRestart.value = false;
    if (!game.value)
        return;
    const empty = game.value.paths.map(() => []);
    if (changed(empty)) {
        commit(empty);
        afterChange();
    }
}
// --- Hints -----------------------------------------------------------------------------
function requestHint() {
    if (!game.value || status.value !== 'playing')
        return;
    const color = hintColor(game.value.puzzle, game.value.paths);
    if (color === null) {
        showToast(t('links.play.noHint'));
        return;
    }
    commit(applyHint(game.value.puzzle, game.value.paths, color));
    game.value.hintsUsed += 1;
    pulse(color);
    showToast(t('links.play.hintShown', { color: colorLabel(color) }));
    afterChange();
}
// --- Win -------------------------------------------------------------------------------
function checkWin() {
    if (!game.value || !isSolved(game.value.puzzle, game.value.paths))
        return;
    session.win();
}
/** Solved with one move per colour and no hints (the board is frozen once won). */
const perfect = computed(() => !!result.value &&
    !!game.value &&
    game.value.moves === game.value.puzzle.endpoints.length &&
    game.value.hintsUsed === 0);
const resultRows = computed(() => {
    if (!game.value || !result.value)
        return [];
    const p = game.value.puzzle;
    const moves = `${game.value.moves}${perfect.value ? ` · ${t('links.result.perfect')}` : ''}`;
    return [
        { label: t('common.difficulty'), value: t(`difficulty.${p.difficulty}`) },
        { label: t('common.size'), value: t('links.sizeLabel', { size: p.size }) },
        { label: t('common.time'), value: formatDuration(result.value.timeMs), highlight: result.value.newBest },
        { label: t('links.result.moves'), value: moves, highlight: perfect.value },
        { label: t('common.hints'), value: String(game.value.hintsUsed) },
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
const __VLS_dotValueBindings = () => ({
    status: {},
    stopwatch: {},
    game: {},
    linksSettings: {},
    canUndo: {},
    confirmRestart: {},
    session: {},
    result: {},
    perfect: {},
});
const __VLS_template = () => {
    const { status, stopwatch, game, linksSettings, canUndo, confirmRestart, session, result, perfect } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
    const __VLS_0 = PlayBar || PlayBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(title, {})[0]),
        // @ts-ignore
        backTo: "/links",
        // @ts-ignore
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        // @ts-ignore
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        // @ts-ignore
        rulesTitle: (__VLS_unwrap(t, {})[0]('links.rules.title')),
        // @ts-ignore
        tutorial: ({ name: 'links-tutorial' }),
    }));
    const __VLS_2 = __VLS_1({
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        title: (__VLS_unwrap(title, {})[0]),
        backTo: "/links",
        elapsedMs: (status.value === 'loading' ? null : stopwatch.value.elapsedMs.value),
        rulesLabel: (__VLS_unwrap(t, {})[0]('common.rules')),
        rulesTitle: (__VLS_unwrap(t, {})[0]('links.rules.title')),
        tutorial: ({ name: 'links-tutorial' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    const __VLS_6 = LinksRules;
    // @ts-ignore
    const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new {}({}));
    const __VLS_8 = __VLS_7({}, ...__VLS_functionalComponentArgsRest(__VLS_7));
    // @ts-ignore
    [showRules, title, status, stopwatch, t, t,];
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "puzzle-play" },
    });
    /** @type {__VLS_StyleScopedClasses['puzzle-play']} */ ;
    const __VLS_11 = GameBackdrop;
    // @ts-ignore
    const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new {}({
        // @ts-ignore
        game: "links",
    }));
    const __VLS_13 = __VLS_12({
        game: "links",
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
        __VLS_asFunctionalElement1(__VLS_intrinsics.dl, __VLS_intrinsics.dl)({
            ...{ class: "hud tabular" },
        });
        /** @type {__VLS_StyleScopedClasses['hud']} */ ;
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({});
        (__VLS_unwrap(t, {})[0]('links.play.connected'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({});
        (__VLS_unwrap(connectedCount, {})[0]);
        (game.value.puzzle.endpoints.length);
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({});
        (__VLS_unwrap(t, {})[0]('links.play.filled'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({});
        (__VLS_unwrap(filledPercent, {})[0]);
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
        __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({});
        (__VLS_unwrap(t, {})[0]('links.play.moves'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({});
        (game.value.moves);
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "board-wrap" },
        });
        /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
        const __VLS_21 = LinksBoard;
        // @ts-ignore
        const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new {}({
            // @ts-ignore
            ...{ 'onStart': {} },
            // @ts-ignore
            ...{ 'onMove': {} },
            // @ts-ignore
            ...{ 'onEnd': {} },
            // @ts-ignore
            size: (game.value.puzzle.size),
            // @ts-ignore
            endpoints: (game.value.puzzle.endpoints),
            // @ts-ignore
            paths: (__VLS_unwrap(shownPaths, {})[0]),
            // @ts-ignore
            connected: (__VLS_unwrap(connected, {})[0]),
            // @ts-ignore
            showLabels: (linksSettings.value.showLabels),
            // @ts-ignore
            flash: (__VLS_unwrap(flash, {})[0]),
            // @ts-ignore
            disabled: (status.value !== 'playing'),
        }));
        const __VLS_23 = __VLS_22({
            ...{ 'onStart': {} },
            ...{ 'onMove': {} },
            ...{ 'onEnd': {} },
            size: (game.value.puzzle.size),
            endpoints: (game.value.puzzle.endpoints),
            paths: (__VLS_unwrap(shownPaths, {})[0]),
            connected: (__VLS_unwrap(connected, {})[0]),
            showLabels: (linksSettings.value.showLabels),
            flash: (__VLS_unwrap(flash, {})[0]),
            disabled: (status.value !== 'playing'),
        }, ...__VLS_functionalComponentArgsRest(__VLS_22));
        let __VLS_26;
        const __VLS_27 = {
            /** @type {typeof __VLS_26.start} */
            onStart: (onStart),
        };
        void __VLS_27;
        const __VLS_28 = {
            /** @type {typeof __VLS_26.move} */
            onMove: (onMove),
        };
        void __VLS_28;
        const __VLS_29 = {
            /** @type {typeof __VLS_26.end} */
            onEnd: (onEnd),
        };
        void __VLS_29;
        var __VLS_24;
        var __VLS_25;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "toolbar" },
        });
        /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
        const __VLS_30 = AppButton;
        // @ts-ignore
        const __VLS_31 = __VLS_asFunctionalComponent1(__VLS_30, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            ...{ class: "toolbar__undo" },
            // @ts-ignore
            icon: "undo",
            // @ts-ignore
            disabled: (!canUndo.value),
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0]('links.play.undo')),
        }));
        const __VLS_32 = __VLS_31({
            ...{ 'onClick': {} },
            ...{ class: "toolbar__undo" },
            icon: "undo",
            disabled: (!canUndo.value),
            label: (__VLS_unwrap(t, {})[0]('links.play.undo')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_31));
        let __VLS_35;
        const __VLS_36 = {
            /** @type {typeof __VLS_35.click} */
            onClick: (undo),
        };
        void __VLS_36;
        /** @type {__VLS_StyleScopedClasses['toolbar__undo']} */ ;
        var __VLS_33;
        var __VLS_34;
        const __VLS_37 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_38 = __VLS_asFunctionalComponent1(__VLS_37, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            icon: "hint",
            // @ts-ignore
            disabled: (status.value !== 'playing'),
        }));
        const __VLS_39 = __VLS_38({
            ...{ 'onClick': {} },
            icon: "hint",
            disabled: (status.value !== 'playing'),
        }, ...__VLS_functionalComponentArgsRest(__VLS_38));
        let __VLS_42;
        const __VLS_43 = {
            /** @type {typeof __VLS_42.click} */
            onClick: (requestHint),
        };
        void __VLS_43;
        var __VLS_40;
        var __VLS_41;
        const { default: __VLS_44 } = __VLS_nonNull(__VLS_40.slots);
        (__VLS_unwrap(t, {})[0]('common.hint'));
        // @ts-ignore
        [status, status, status, t, t, t, t, t, t, game, game, game, game, game, connectedCount, filledPercent, shownPaths, connected, linksSettings, flash, canUndo,];
        const __VLS_45 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_46 = __VLS_asFunctionalComponent1(__VLS_45, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            icon: "restart",
            // @ts-ignore
            disabled: (status.value !== 'playing'),
        }));
        const __VLS_47 = __VLS_46({
            ...{ 'onClick': {} },
            icon: "restart",
            disabled: (status.value !== 'playing'),
        }, ...__VLS_functionalComponentArgsRest(__VLS_46));
        let __VLS_50;
        const __VLS_51 = {
            /** @type {typeof __VLS_50.click} */
            onClick: (...[$event]) => {
                void $event;
                if (!!(status.value === 'loading' || !game.value))
                    throw 0;
                return (confirmRestart.value = true);
                // @ts-ignore
                [status, confirmRestart,];
            },
        };
        void __VLS_51;
        var __VLS_48;
        var __VLS_49;
        const { default: __VLS_52 } = __VLS_nonNull(__VLS_48.slots);
        (__VLS_unwrap(t, {})[0]('links.play.restart'));
        // @ts-ignore
        [t,];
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
        message: (__VLS_unwrap(t, {})[0]('links.play.restartConfirm')),
        // @ts-ignore
        confirmLabel: (__VLS_unwrap(t, {})[0]('links.play.restart')),
        // @ts-ignore
        danger: true,
    }));
    const __VLS_55 = __VLS_54({
        ...{ 'onConfirm': {} },
        ...{ 'onCancel': {} },
        open: (confirmRestart.value),
        message: (__VLS_unwrap(t, {})[0]('links.play.restartConfirm')),
        confirmLabel: (__VLS_unwrap(t, {})[0]('links.play.restart')),
        danger: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_54));
    let __VLS_58;
    const __VLS_59 = {
        /** @type {typeof __VLS_58.confirm} */
        onConfirm: (restart),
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
        menuLabel: (__VLS_unwrap(t, {})[0]('links.play.toMenu')),
        // @ts-ignore
        onHome: (session.value.goHome),
        // @ts-ignore
        open: (__VLS_unwrap(showResult, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.solved')),
        // @ts-ignore
        share: (result.value && game.value ? { game: 'links', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
        // @ts-ignore
        subtitle: (perfect.value ? __VLS_unwrap(t, {})[0]('links.result.perfectText') : __VLS_unwrap(t, {})[0]('links.result.solvedText')),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }));
    const __VLS_63 = __VLS_62({
        onMenu: (session.value.goToMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('links.play.toMenu')),
        onHome: (session.value.goHome),
        open: (__VLS_unwrap(showResult, {})[0]),
        title: (__VLS_unwrap(t, {})[0]('common.solved')),
        share: (result.value && game.value ? { game: 'links', variant: game.value.puzzle.difficulty, seed: game.value.puzzle.seed, result: __VLS_unwrap(formatDuration, {})[0](result.value.timeMs), kind: 'time', newBest: result.value.newBest } : undefined),
        subtitle: (perfect.value ? __VLS_unwrap(t, {})[0]('links.result.perfectText') : __VLS_unwrap(t, {})[0]('links.result.solvedText')),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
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
        (__VLS_unwrap(t, {})[0]('common.newGame'));
        // @ts-ignore
        [t, t, t, t, t, t, game, game, game, session, session, session, showResult, result, result, result, result, formatDuration, perfect, resultRows,];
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
