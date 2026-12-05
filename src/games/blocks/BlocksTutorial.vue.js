/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppIcon from '@/components/AppIcon.vue';
import ArcadeHud from '@/components/ArcadeHud.vue';
import ArcadeMain from '@/components/ArcadeMain.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { returnTo } from '@/core/navigation';
import { motionEnabled } from '@/core/theme';
import { afterMove, currentStep, markTutorialDone, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import BlockPiece from './BlockPiece.vue';
import BlocksBoard from './BlocksBoard.vue';
import { cellsOf } from './logic/engine';
import { BLOCKS_TUTORIAL, tutorialPlace, tutorialStart } from './logic/tutorial';
import { loadRun } from './store';
import { useBlocksBoard, useBlocksPlacement } from './useBlocksPlacement';
/**
 * The Blocks tutorial (plan 28): the real board, tray, drag and tap-to-place on a hand-made
 * board with fixed trays. A placement the step does not ask for is not made (the coach says
 * why); while only *Next* is possible, a pause sign lies on the board. Saves nothing (no run,
 * no score, no statistics).
 */
const router = useRouter();
const run = shallowRef(tutorialStart());
const tutorial = ref(startTutorial());
const step = computed(() => currentStep(BLOCKS_TUTORIAL, tutorial.value));
const announcement = ref('');
/** Nothing to do until *Next* (or the end): the board is frozen. */
const frozen = computed(() => step.value?.kind !== 'act');
const { setBoard, boardEl, cellPx, measure, trayCell } = useBlocksBoard();
const { onKeydown, onWindowKeydown, selected, cursor, drag, dragBox, ghost, completing, fits, onTrayPointerDown, onTrayPointerMove, onTrayPointerUp, onTrayPointerCancel, onBoardTap, } = useBlocksPlacement({ run, boardEl, cellPx, measure, locked: frozen, commit });
const marks = computed(() => (step.value?.target?.kind === 'cells' ? step.value.target.cells : []));
const markedSlot = computed(() => (step.value?.target?.kind === 'item' ? step.value.target.id : null));
// ---------------------------------------------------------------------------
// Placing (through the tutorial) and the clearing animation
const clearing = ref([]);
const clearKey = ref(0);
const placedCells = ref(null);
const timers = new Set();
function later(fn, ms) {
    const id = setTimeout(() => {
        timers.delete(id);
        fn();
    }, ms);
    timers.add(id);
}
function commit(slot, anchor) {
    const current = run.value;
    if (!current || frozen.value)
        return;
    const move = { slot, anchor };
    const offer = offerMove(BLOCKS_TUTORIAL, tutorial.value, move, current);
    tutorial.value = offer.state;
    if (!offer.accept) {
        announcement.value = tutorial.value.nudge ? t(tutorial.value.nudge) : '';
        return;
    }
    const outcome = tutorialPlace(current, move);
    if (!outcome)
        return;
    selected.value = null;
    if (outcome.run.over) {
        // No piece would fit any more: this piece goes back, to be tried elsewhere.
        tutorial.value = { ...tutorial.value, nudge: 'blocks.tutorial.stuck', praised: false };
        return;
    }
    run.value = outcome.run;
    placedCells.value = new Set(outcome.placed.filter((cell) => outcome.run.board[cell] !== 0));
    if (outcome.clearedCells.length > 0 && motionEnabled.value) {
        clearing.value = outcome.clearedCells.map(({ cell, color }, i) => ({ cell, color, delay: i * 28 }));
        clearKey.value++;
        later(() => (clearing.value = []), 900);
    }
    announcement.value = `+${outcome.gained}`;
    tutorial.value = afterMove(BLOCKS_TUTORIAL, tutorial.value, move, current, outcome.run);
    if (tutorial.value.done)
        markTutorialDone('blocks');
}
let resizeObserver = null;
onMounted(() => {
    measure();
    window.addEventListener('keydown', onWindowKeydown);
    if (typeof ResizeObserver !== 'undefined' && boardEl.value) {
        resizeObserver = new ResizeObserver(measure);
        resizeObserver.observe(boardEl.value);
    }
});
onBeforeUnmount(() => {
    window.removeEventListener('keydown', onWindowKeydown);
    resizeObserver?.disconnect();
    timers.forEach(clearTimeout);
});
// ---------------------------------------------------------------------------
// Coach
function onNext() {
    tutorial.value = nextStep(BLOCKS_TUTORIAL, tutorial.value);
    if (tutorial.value.done)
        markTutorialDone('blocks');
}
function skip() {
    markTutorialDone('blocks');
    void returnTo(router, { name: 'blocks' });
}
/** *Play*: as the lobby opens the game (a saved game is resumed, never replaced). */
function play() {
    void router.replace({ name: 'blocks-play', query: loadRun() ? {} : { new: '1' } });
}
const hud = computed(() => [
    { label: t('common.score'), value: formatNumber(run.value?.score ?? 0) },
    { label: t('blocks.result.lines'), value: formatNumber(run.value?.lines ?? 0) },
]);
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
    frozen: {},
    selected: {},
    drag: {},
    fits: {},
    markedSlot: {},
    tutorial: {},
    BLOCKS_TUTORIAL: {},
    step: {},
    dragBox: {},
});
const __VLS_template = () => {
    const { run, frozen, selected, drag, fits, markedSlot, tutorial, BLOCKS_TUTORIAL, step, dragBox } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['frozen']} */ ;
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('blocks.name') })),
        // @ts-ignore
        backTo: ({ name: 'blocks' }),
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('blocks.name') })),
        backTo: ({ name: 'blocks' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    if (run.value) {
        const __VLS_5 = ArcadeMain || ArcadeMain;
        // @ts-ignore
        const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
            // @ts-ignore
            backdrop: "blocks",
        }));
        const __VLS_7 = __VLS_6({
            backdrop: "blocks",
        }, ...__VLS_functionalComponentArgsRest(__VLS_6));
        var __VLS_8;
        const { default: __VLS_10 } = __VLS_nonNull(__VLS_8.slots);
        const __VLS_11 = ArcadeHud;
        // @ts-ignore
        const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new {}({
            // @ts-ignore
            game: "blocks",
            // @ts-ignore
            stats: (__VLS_unwrap(hud, {})[0]),
            // @ts-ignore
            maxWidth: "480px",
        }));
        const __VLS_13 = __VLS_12({
            game: "blocks",
            stats: (__VLS_unwrap(hud, {})[0]),
            maxWidth: "480px",
        }, ...__VLS_functionalComponentArgsRest(__VLS_12));
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "board-wrap" },
        });
        /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
        const __VLS_16 = BlocksBoard;
        // @ts-ignore
        const __VLS_17 = __VLS_asFunctionalComponent1(__VLS_16, new {}({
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
            // @ts-ignore
            marks: (__VLS_unwrap(marks, {})[0]),
        }));
        const __VLS_18 = __VLS_17({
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
            marks: (__VLS_unwrap(marks, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_17));
        let __VLS_21;
        const __VLS_22 = {
            /** @type {typeof __VLS_21.tap} */
            onTap: (__VLS_unwrap(onBoardTap, {})[0]),
        };
        void __VLS_22;
        const __VLS_23 = {
            /** @type {typeof __VLS_21.keydown} */
            onKeydown: (__VLS_unwrap(onKeydown, {})[0]),
        };
        void __VLS_23;
        var __VLS_19;
        var __VLS_20;
        if (frozen.value) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "frozen" },
                role: "img",
                'aria-label': (__VLS_unwrap(t, {})[0]('common.paused')),
            });
            /** @type {__VLS_StyleScopedClasses['frozen']} */ ;
            const __VLS_24 = AppIcon;
            // @ts-ignore
            const __VLS_25 = __VLS_asFunctionalComponent1(__VLS_24, new {}({
                // @ts-ignore
                name: "pause",
                // @ts-ignore
                size: (64),
            }));
            const __VLS_26 = __VLS_25({
                name: "pause",
                size: (64),
            }, ...__VLS_functionalComponentArgsRest(__VLS_25));
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.ul, __VLS_intrinsics.ul)({
            ...{ class: "tray" },
            'aria-label': (__VLS_unwrap(t, {})[0]('blocks.play.tray')),
        });
        /** @type {__VLS_StyleScopedClasses['tray']} */ ;
        const __VLS_29 = __VLS_tryAsConstant((run.value.tray));
        for (const [piece, slot] of __VLS_vFor(__VLS_nonNull(__VLS_29))) {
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
                            [t, t, t, t, run, run, run, hud, setBoard, ghost, completing, clearing, clearKey, placedCells, cursor, marks, onBoardTap, onKeydown, frozen, onTrayPointerDown,];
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
                            'tray__piece--mark': markedSlot.value === slot,
                        }) },
                    'aria-label': (__VLS_unwrap(t, {})[0]('blocks.play.piece', { n: slot + 1, cells: __VLS_unwrap(cellsOf, {})[0](piece).length })),
                    'aria-pressed': (selected.value === slot),
                });
                /** @type {__VLS_StyleScopedClasses['tray__piece']} */ ;
                /** @type {__VLS_StyleScopedClasses['tray__piece--selected']} */ ;
                /** @type {__VLS_StyleScopedClasses['tray__piece--dragging']} */ ;
                /** @type {__VLS_StyleScopedClasses['tray__piece--blocked']} */ ;
                /** @type {__VLS_StyleScopedClasses['tray__piece--mark']} */ ;
                const __VLS_30 = BlockPiece;
                // @ts-ignore
                const __VLS_31 = __VLS_asFunctionalComponent1(__VLS_30, new {}({
                    // @ts-ignore
                    piece: (piece),
                    // @ts-ignore
                    cell: (__VLS_unwrap(trayCell, {})[0]),
                }));
                const __VLS_32 = __VLS_31({
                    piece: (piece),
                    cell: (__VLS_unwrap(trayCell, {})[0]),
                }, ...__VLS_functionalComponentArgsRest(__VLS_31));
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
            [t, t, selected, selected, drag, drag, fits, markedSlot, cellsOf, trayCell,];
        }
        const __VLS_35 = TutorialCoach;
        // @ts-ignore
        const __VLS_36 = __VLS_asFunctionalComponent1(__VLS_35, new {}({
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
            total: (BLOCKS_TUTORIAL.value.steps.length),
            // @ts-ignore
            text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
            // @ts-ignore
            nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
            // @ts-ignore
            praised: (tutorial.value.praised),
            // @ts-ignore
            canNext: (step.value?.kind === 'explain'),
            // @ts-ignore
            playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('blocks.variants.classic') })),
        }));
        const __VLS_37 = __VLS_36({
            ...{ 'onNext': {} },
            ...{ 'onSkip': {} },
            ...{ 'onPlay': {} },
            ...{ 'onMenu': {} },
            step: (tutorial.value.index + 1),
            total: (BLOCKS_TUTORIAL.value.steps.length),
            text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
            nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
            praised: (tutorial.value.praised),
            canNext: (step.value?.kind === 'explain'),
            playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('blocks.variants.classic') })),
        }, ...__VLS_functionalComponentArgsRest(__VLS_36));
        let __VLS_40;
        const __VLS_41 = {
            /** @type {typeof __VLS_40.next} */
            onNext: (onNext),
        };
        void __VLS_41;
        const __VLS_42 = {
            /** @type {typeof __VLS_40.skip} */
            onSkip: (skip),
        };
        void __VLS_42;
        const __VLS_43 = {
            /** @type {typeof __VLS_40.play} */
            onPlay: (play),
        };
        void __VLS_43;
        const __VLS_44 = {
            /** @type {typeof __VLS_40.menu} */
            onMenu: (...[$event]) => {
                void $event;
                if (!(run.value))
                    throw 0;
                return (__VLS_unwrap(returnTo, {})[0](__VLS_unwrap(router, {})[0], { name: 'blocks' }));
                // @ts-ignore
                [t, t, t, t, tutorial, tutorial, tutorial, tutorial, BLOCKS_TUTORIAL, step, step, step, returnTo, router,];
            },
        };
        void __VLS_44;
        var __VLS_38;
        var __VLS_39;
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "visually-hidden" },
            'aria-live': "polite",
        });
        /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
        (__VLS_unwrap(announcement, {})[0]);
        // @ts-ignore
        [announcement,];
    }
    if (dragBox.value && drag.value?.moved) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "floating" },
            ...{ style: ({ transform: `translate3d(${dragBox.value.left}px, ${dragBox.value.top}px, 0)` }) },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['floating']} */ ;
        const __VLS_45 = BlockPiece;
        // @ts-ignore
        const __VLS_46 = __VLS_asFunctionalComponent1(__VLS_45, new {}({
            // @ts-ignore
            piece: (dragBox.value.piece),
            // @ts-ignore
            cell: (__VLS_unwrap(cellPx, {})[0]),
        }));
        const __VLS_47 = __VLS_46({
            piece: (dragBox.value.piece),
            cell: (__VLS_unwrap(cellPx, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_46));
    }
    // @ts-ignore
    [drag, dragBox, dragBox, dragBox, dragBox, cellPx,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
