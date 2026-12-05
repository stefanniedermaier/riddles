/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import AppButton from '@/components/AppButton.vue';
import ArcadeBar from '@/components/ArcadeBar.vue';
import ArcadeHud from '@/components/ArcadeHud.vue';
import ArcadeMain from '@/components/ArcadeMain.vue';
import PauseMenu from '@/components/PauseMenu.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { randomSeed } from '@/core/rng';
import { motionEnabled } from '@/core/theme';
import { useArcadeSession } from '@/core/useArcadeSession';
import BlockPiece from './BlockPiece.vue';
import BlocksBoard from './BlocksBoard.vue';
import { CLEAR_BOARD_BONUS, SIZE, cellsOf, newRun, place, } from './logic/engine';
import { runSlot } from './store';
import BlocksRules from './BlocksRules.vue';
import { useBlocksBoard, useBlocksPlacement } from './useBlocksPlacement';
const { defineProps, } = {};
const props = defineProps();
// ---------------------------------------------------------------------------
// Session: a new run (`?new=1`) or the saved one; saved after every piece.
const session = useArcadeSession({
    gameId: 'blocks',
    variant: 'classic',
    slot: runSlot,
    newGame: props.newGame,
    create: () => newRun(randomSeed()),
    snapshot: () => (run.value && !run.value.over ? run.value : null),
    hasMoves: (current) => current.moves > 0,
    abandon: () => session.finish(run.value.score),
    restart,
    onKeydown: (event) => onWindowKeydown(event),
});
const { menuOpen, showRules, confirmNew, result } = session;
const run = shallowRef(session.initial);
const best = session.best(() => run.value?.score ?? 0);
// ---------------------------------------------------------------------------
// Dialogs
const finished = ref(false);
const locked = computed(() => !run.value || finished.value || menuOpen.value || showRules.value || confirmNew.value);
// ---------------------------------------------------------------------------
// Board geometry
const { setBoard, boardEl, cellPx, measure, trayCell } = useBlocksBoard();
// ---------------------------------------------------------------------------
// Selection, drag and preview (useBlocksPlacement.ts)
const { onKeydown, onWindowKeydown, selected, cursor, drag, dragBox, ghost, completing, fits, onTrayPointerDown, onTrayPointerMove, onTrayPointerUp, onTrayPointerCancel, onBoardTap, } = useBlocksPlacement({ run, boardEl, cellPx, measure, locked, commit: (slot, anchor) => commit(slot, anchor) });
// ---------------------------------------------------------------------------
// Placing, animations and announcements
const clearing = ref([]);
const clearKey = ref(0);
const placedCells = ref(null);
const scoreKey = ref(0);
const banner = ref(null);
let bannerKey = 0;
const announcement = ref('');
function describe(outcome) {
    const lines = outcome.clearedRows.length + outcome.clearedCols.length;
    if (outcome.boardCleared)
        return t('blocks.play.boardCleared', { bonus: CLEAR_BOARD_BONUS });
    if (outcome.combo >= 2)
        return t('blocks.play.combo', { n: outcome.combo });
    if (lines >= 2)
        return t('blocks.play.lines', { n: lines });
    return '';
}
function commit(slot, anchor) {
    const current = run.value;
    if (!current || locked.value)
        return;
    const outcome = place(current, slot, anchor);
    if (!outcome)
        return;
    session.countStart(current);
    run.value = outcome.run;
    selected.value = null;
    session.persist();
    const motion = motionEnabled.value;
    placedCells.value = new Set(outcome.placed.filter((cell) => outcome.run.board[cell] !== 0));
    scoreKey.value++;
    if (outcome.clearedCells.length > 0) {
        const centre = outcome.placed.reduce((acc, cell) => ({ r: acc.r + Math.floor(cell / SIZE), c: acc.c + (cell % SIZE) }), { r: 0, c: 0 });
        const r0 = centre.r / outcome.placed.length;
        const c0 = centre.c / outcome.placed.length;
        clearing.value = motion
            ? outcome.clearedCells.map(({ cell, color }) => ({
                cell,
                color,
                delay: Math.round((Math.abs(Math.floor(cell / SIZE) - r0) + Math.abs((cell % SIZE) - c0)) * 28),
            }))
            : [];
        clearKey.value++;
        session.later(() => (clearing.value = []), 900);
    }
    const text = describe(outcome);
    if (outcome.clearedCells.length > 0 || text) {
        banner.value = { key: ++bannerKey, points: `+${formatNumber(outcome.gained)}`, text };
        const key = bannerKey;
        session.later(() => {
            if (banner.value?.key === key)
                banner.value = null;
        }, 1100);
    }
    announcement.value = [`+${outcome.gained}`, text].filter(Boolean).join(' · ');
    if (outcome.run.over) {
        finished.value = true;
        announcement.value = t('blocks.play.noSpace');
        session.later(finishRun, motion ? 900 : 0);
    }
}
function finishRun() {
    const current = run.value;
    if (!current)
        return;
    runSlot.clear();
    const { newBest, best } = session.finish(current.score);
    result.value = { score: current.score, best, lines: current.lines, moves: current.moves, newBest };
}
const resultRows = computed(() => {
    const r = result.value;
    if (!r)
        return [];
    return [
        { label: t('common.score'), value: formatNumber(r.score), highlight: r.newBest },
        { label: t('common.best'), value: formatNumber(r.best) },
        { label: t('blocks.result.lines'), value: formatNumber(r.lines) },
        { label: t('blocks.result.moves'), value: formatNumber(r.moves) },
    ];
});
// ---------------------------------------------------------------------------
// New run
function restart(next) {
    finished.value = false;
    selected.value = null;
    clearing.value = [];
    banner.value = null;
    run.value = next;
}
const hud = computed(() => run.value
    ? [
        { label: t('common.score'), value: formatNumber(run.value.score), bump: scoreKey.value },
        { label: t('blocks.play.best'), value: formatNumber(best.value) },
    ]
    : []);
// ---------------------------------------------------------------------------
// Lifecycle
let resizeObserver = null;
onMounted(() => {
    measure();
    if (typeof ResizeObserver !== 'undefined' && boardEl.value) {
        resizeObserver = new ResizeObserver(measure);
        resizeObserver.observe(boardEl.value);
    }
});
onBeforeUnmount(() => {
    resizeObserver?.disconnect();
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
const __VLS_dotValueBindings = () => ({
    run: {},
    menuOpen: {},
    banner: {},
    selected: {},
    drag: {},
    fits: {},
    dragBox: {},
    session: {},
    result: {},
});
const __VLS_template = () => {
    const { run, menuOpen, banner, selected, drag, fits, dragBox, session, result } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['hint']} */ ;
    /** @type {__VLS_StyleScopedClasses['banner']} */ ;
    const __VLS_0 = ArcadeBar || ArcadeBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        ...{ 'onPause': {} },
        // @ts-ignore
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('blocks.name')),
        // @ts-ignore
        backTo: ({ name: 'blocks' }),
        // @ts-ignore
        tutorial: ({ name: 'blocks-tutorial' }),
        // @ts-ignore
        canPause: (run.value !== null),
        // @ts-ignore
        pauseDisabled: (__VLS_unwrap(finished, {})[0]),
    }));
    const __VLS_2 = __VLS_1({
        ...{ 'onPause': {} },
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        title: (__VLS_unwrap(t, {})[0]('blocks.name')),
        backTo: ({ name: 'blocks' }),
        tutorial: ({ name: 'blocks-tutorial' }),
        canPause: (run.value !== null),
        pauseDisabled: (__VLS_unwrap(finished, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    let __VLS_5;
    const __VLS_6 = {
        /** @type {typeof __VLS_5.pause} */
        onPause: (...[$event]) => {
            void $event;
            return (menuOpen.value = true);
            // @ts-ignore
            [showRules, t, run, finished, menuOpen,];
        },
    };
    void __VLS_6;
    var __VLS_3;
    var __VLS_4;
    const { default: __VLS_7 } = __VLS_nonNull(__VLS_3.slots);
    const __VLS_8 = BlocksRules;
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
            backdrop: "blocks",
        }));
        const __VLS_15 = __VLS_14({
            backdrop: "blocks",
        }, ...__VLS_functionalComponentArgsRest(__VLS_14));
        var __VLS_16;
        const { default: __VLS_18 } = __VLS_nonNull(__VLS_16.slots);
        const __VLS_19 = ArcadeHud;
        // @ts-ignore
        const __VLS_20 = __VLS_asFunctionalComponent1(__VLS_19, new {}({
            // @ts-ignore
            game: "blocks",
            // @ts-ignore
            stats: (__VLS_unwrap(hud, {})[0]),
            // @ts-ignore
            maxWidth: "480px",
        }));
        const __VLS_21 = __VLS_20({
            game: "blocks",
            stats: (__VLS_unwrap(hud, {})[0]),
            maxWidth: "480px",
        }, ...__VLS_functionalComponentArgsRest(__VLS_20));
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "board-wrap" },
        });
        /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
        const __VLS_24 = BlocksBoard;
        // @ts-ignore
        const __VLS_25 = __VLS_asFunctionalComponent1(__VLS_24, new {}({
            // @ts-ignore
            ...{ 'onTap': {} },
            // @ts-ignore
            ...{ 'onKeydown': {} },
            // @ts-ignore
            ref: (__VLS_unwrap(setBoard, {})[0]),
            // @ts-ignore
            board: (run.value.board),
            // @ts-ignore
            ghost: (__VLS_unwrap(ghost, {})[0]),
            // @ts-ignore
            completing: (__VLS_unwrap(completing, {})[0]),
            // @ts-ignore
            clearing: (__VLS_unwrap(clearing, {})[0]),
            // @ts-ignore
            clearKey: (__VLS_unwrap(clearKey, {})[0]),
            // @ts-ignore
            placed: (__VLS_unwrap(placedCells, {})[0]),
            // @ts-ignore
            cursor: (__VLS_unwrap(cursor, {})[0]),
        }));
        const __VLS_26 = __VLS_25({
            ...{ 'onTap': {} },
            ...{ 'onKeydown': {} },
            ref: (__VLS_unwrap(setBoard, {})[0]),
            board: (run.value.board),
            ghost: (__VLS_unwrap(ghost, {})[0]),
            completing: (__VLS_unwrap(completing, {})[0]),
            clearing: (__VLS_unwrap(clearing, {})[0]),
            clearKey: (__VLS_unwrap(clearKey, {})[0]),
            placed: (__VLS_unwrap(placedCells, {})[0]),
            cursor: (__VLS_unwrap(cursor, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_25));
        let __VLS_29;
        const __VLS_30 = {
            /** @type {typeof __VLS_29.tap} */
            onTap: (__VLS_unwrap(onBoardTap, {})[0]),
        };
        void __VLS_30;
        const __VLS_31 = {
            /** @type {typeof __VLS_29.keydown} */
            onKeydown: (__VLS_unwrap(onKeydown, {})[0]),
        };
        void __VLS_31;
        var __VLS_27;
        var __VLS_28;
        if (banner.value) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                key: (banner.value.key),
                ...{ class: "banner" },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['banner']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
                ...{ class: "banner__points tabular" },
            });
            /** @type {__VLS_StyleScopedClasses['banner__points']} */ ;
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            (banner.value.points);
            if (banner.value.text) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                    ...{ class: "banner__text" },
                });
                /** @type {__VLS_StyleScopedClasses['banner__text']} */ ;
                (banner.value.text);
            }
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.ul, __VLS_intrinsics.ul)({
            ...{ class: "tray" },
            'aria-label': (__VLS_unwrap(t, {})[0]('blocks.play.tray')),
        });
        /** @type {__VLS_StyleScopedClasses['tray']} */ ;
        const __VLS_32 = __VLS_tryAsConstant((run.value.tray));
        for (const [piece, slot] of __VLS_vFor(__VLS_nonNull(__VLS_32))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
                key: (slot),
                ...{ class: "tray__slot" },
            });
            /** @type {__VLS_StyleScopedClasses['tray__slot']} */ ;
            if (piece) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                    ...{ onPointerdown: (...[$event]) => {
                            void $event;
                            if (!(run.value))
                                throw 0;
                            return (__VLS_unwrap(onTrayPointerDown, {})[0](slot, $event));
                            // @ts-ignore
                            [t, run, run, run, hud, setBoard, ghost, completing, clearing, clearKey, placedCells, cursor, onBoardTap, onKeydown, banner, banner, banner, banner, banner, onTrayPointerDown,];
                        } },
                    ...{ onPointermove: (__VLS_unwrap(onTrayPointerMove, {})[0]) },
                    ...{ onPointerup: (__VLS_unwrap(onTrayPointerUp, {})[0]) },
                    ...{ onPointercancel: (__VLS_unwrap(onTrayPointerCancel, {})[0]) },
                    ...{ onLostpointercapture: (__VLS_unwrap(onTrayPointerCancel, {})[0]) },
                    ...{ onKeydown: (...[$event]) => {
                            void $event;
                            if (!(run.value))
                                throw 0;
                            return (selected.value = slot);
                            // @ts-ignore
                            [onTrayPointerMove, onTrayPointerUp, onTrayPointerCancel, onTrayPointerCancel, selected,];
                        } },
                    type: "button",
                    ...{ class: "tray__piece" },
                    ...{ class: ({
                            'tray__piece--selected': selected.value === slot,
                            'tray__piece--dragging': drag.value?.slot === slot && drag.value.moved,
                            'tray__piece--blocked': !fits.value[slot],
                        }) },
                    'aria-label': (__VLS_unwrap(t, {})[0]('blocks.play.piece', { n: slot + 1, cells: __VLS_unwrap(cellsOf, {})[0](piece).length })),
                    'aria-pressed': (selected.value === slot),
                    disabled: (__VLS_unwrap(finished, {})[0]),
                });
                /** @type {__VLS_StyleScopedClasses['tray__piece']} */ ;
                /** @type {__VLS_StyleScopedClasses['tray__piece--selected']} */ ;
                /** @type {__VLS_StyleScopedClasses['tray__piece--dragging']} */ ;
                /** @type {__VLS_StyleScopedClasses['tray__piece--blocked']} */ ;
                const __VLS_33 = BlockPiece;
                // @ts-ignore
                const __VLS_34 = __VLS_asFunctionalComponent1(__VLS_33, new {}({
                    // @ts-ignore
                    piece: (piece),
                    // @ts-ignore
                    cell: (__VLS_unwrap(trayCell, {})[0]),
                }));
                const __VLS_35 = __VLS_34({
                    piece: (piece),
                    cell: (__VLS_unwrap(trayCell, {})[0]),
                }, ...__VLS_functionalComponentArgsRest(__VLS_34));
            }
            else {
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                    ...{ class: "tray__empty" },
                });
                /** @type {__VLS_StyleScopedClasses['tray__empty']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                    ...{ class: "visually-hidden" },
                });
                /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
                (__VLS_unwrap(t, {})[0]('blocks.play.piecePlaced', { n: slot + 1 }));
            }
            // @ts-ignore
            [t, t, finished, selected, selected, drag, drag, fits, cellsOf, trayCell,];
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "hint muted" },
        });
        /** @type {__VLS_StyleScopedClasses['hint']} */ ;
        /** @type {__VLS_StyleScopedClasses['muted']} */ ;
        (__VLS_unwrap(t, {})[0]('blocks.play.keyboardHint'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "visually-hidden" },
            'aria-live': "polite",
        });
        /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
        (__VLS_unwrap(announcement, {})[0]);
        // @ts-ignore
        [t, announcement,];
    }
    if (dragBox.value && drag.value?.moved) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "floating" },
            ...{ style: ({ transform: `translate3d(${dragBox.value.left}px, ${dragBox.value.top}px, 0)` }) },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['floating']} */ ;
        const __VLS_38 = BlockPiece;
        // @ts-ignore
        const __VLS_39 = __VLS_asFunctionalComponent1(__VLS_38, new {}({
            // @ts-ignore
            piece: (dragBox.value.piece),
            // @ts-ignore
            cell: (__VLS_unwrap(cellPx, {})[0]),
        }));
        const __VLS_40 = __VLS_39({
            piece: (dragBox.value.piece),
            cell: (__VLS_unwrap(cellPx, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_39));
    }
    const __VLS_43 = PauseMenu;
    // @ts-ignore
    const __VLS_44 = __VLS_asFunctionalComponent1(__VLS_43, new {}({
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
        confirmMessage: (__VLS_unwrap(t, {})[0]('blocks.pause.confirmNew')),
    }));
    const __VLS_45 = __VLS_44({
        ...{ 'onNew': {} },
        ...{ 'onConfirmed': {} },
        ...{ 'onQuit': {} },
        open: (menuOpen.value),
        confirm: (__VLS_unwrap(confirmNew, {})[0]),
        confirmMessage: (__VLS_unwrap(t, {})[0]('blocks.pause.confirmNew')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_44));
    let __VLS_48;
    const __VLS_49 = {
        /** @type {typeof __VLS_48.new} */
        onNew: (session.value.requestNew),
    };
    void __VLS_49;
    const __VLS_50 = {
        /** @type {typeof __VLS_48.confirmed} */
        onConfirmed: (session.value.startNew),
    };
    void __VLS_50;
    const __VLS_51 = {
        /** @type {typeof __VLS_48.quit} */
        onQuit: (session.value.toMenu),
    };
    void __VLS_51;
    var __VLS_46;
    var __VLS_47;
    const __VLS_52 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_53 = __VLS_asFunctionalComponent1(__VLS_52, new {}({
        // @ts-ignore
        onMenu: (session.value.toMenu),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('blocks.result.menu')),
        // @ts-ignore
        onHome: (session.value.toHome),
        // @ts-ignore
        open: (result.value !== null),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('blocks.result.gameOver')),
        // @ts-ignore
        share: (result.value ? { game: 'blocks', variant: 'classic', result: __VLS_unwrap(formatNumber, {})[0](result.value.score), kind: 'score', newBest: result.value.newBest } : undefined),
        // @ts-ignore
        celebrate: (result.value?.newBest ?? false),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }));
    const __VLS_54 = __VLS_53({
        onMenu: (session.value.toMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('blocks.result.menu')),
        onHome: (session.value.toHome),
        open: (result.value !== null),
        title: (__VLS_unwrap(t, {})[0]('blocks.result.gameOver')),
        share: (result.value ? { game: 'blocks', variant: 'classic', result: __VLS_unwrap(formatNumber, {})[0](result.value.score), kind: 'score', newBest: result.value.newBest } : undefined),
        celebrate: (result.value?.newBest ?? false),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
    }, ...__VLS_functionalComponentArgsRest(__VLS_53));
    var __VLS_55;
    const { default: __VLS_57 } = __VLS_nonNull(__VLS_55.slots);
    {
        const { actions: __VLS_58 } = __VLS_nonNull(__VLS_55.slots);
        const __VLS_59 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_60 = __VLS_asFunctionalComponent1(__VLS_59, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            block: true,
        }));
        const __VLS_61 = __VLS_60({
            ...{ 'onClick': {} },
            variant: "primary",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_60));
        let __VLS_64;
        const __VLS_65 = {
            /** @type {typeof __VLS_64.click} */
            onClick: (session.value.startNew),
        };
        void __VLS_65;
        var __VLS_62;
        var __VLS_63;
        const { default: __VLS_66 } = __VLS_nonNull(__VLS_62.slots);
        (__VLS_unwrap(t, {})[0]('common.arcade.playAgain'));
        // @ts-ignore
        [t, t, t, t, t, menuOpen, drag, dragBox, dragBox, dragBox, dragBox, cellPx, confirmNew, session, session, session, session, session, session, result, result, result, result, result, result, formatNumber, resultRows,];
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
