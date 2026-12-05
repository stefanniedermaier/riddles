/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppButton from '@/components/AppButton.vue';
import AppIcon from '@/components/AppIcon.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import SegmentedControl from '@/components/SegmentedControl.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { t } from '@/core/i18n';
import { returnTo } from '@/core/navigation';
import { afterMove, currentStep, markTutorialDone, nextStep, offerMove, startTutorial, } from '@/core/tutorial';
import { applyStroke, beginStroke, isSolved, lineSatisfied, moveStroke, strokeCells } from './logic/rules';
import { CROSS_STEP, FINISH_STEP, NONOGRAM_TUTORIAL, tutorialStart, } from './logic/tutorial';
import NonogramBoard from './NonogramBoard.vue';
/**
 * The Nonogram tutorial (plan 28): the real board, tools and rules on a hand-made picture,
 * guided step by step by the coach. A stroke is offered when it starts (the wrong tool is
 * refused at once) and when it ends; a refused stroke is taken back. Saves nothing – no game,
 * no statistics, no time.
 */
const router = useRouter();
const game = ref(tutorialStart());
const tutorial = ref(startTutorial());
const tool = ref('fill');
const toolOptions = computed(() => [
    { value: 'fill', label: t('nonogram.play.fill') },
    { value: 'cross', label: t('nonogram.play.cross') },
]);
const stroke = shallowRef(null);
const focusCell = ref(null);
const puzzle = computed(() => game.value.puzzle);
const step = computed(() => currentStep(NONOGRAM_TUTORIAL, tutorial.value));
const target = computed(() => step.value?.target ?? null);
const markCells = computed(() => (target.value?.kind === 'cells' ? target.value.cells : null));
/** The line whose clue the step is about: the row or column all its cells lie in. */
const markLine = computed(() => {
    const cells = markCells.value;
    if (!cells?.length)
        return null;
    const { width } = puzzle.value;
    const row = Math.floor(cells[0] / width);
    if (cells.every((cell) => Math.floor(cell / width) === row))
        return { kind: 'row', index: row };
    const col = cells[0] % width;
    return cells.every((cell) => cell % width === col) ? { kind: 'col', index: col } : null;
});
const spot = (id) => target.value?.kind === 'control' && target.value.id === id;
/** The tool switch is marked while the step needs the other tool. */
const spotTool = computed(() => (step.value?.text === CROSS_STEP && tool.value === 'fill') || (step.value?.text === FINISH_STEP && tool.value === 'cross'));
const shownCells = computed(() => stroke.value ? applyStroke(game.value.cells, stroke.value, puzzle.value.width) : game.value.cells);
const rowsDone = computed(() => puzzle.value.rowClues.map((_, index) => lineSatisfied(puzzle.value, shownCells.value, { kind: 'row', index })));
const colsDone = computed(() => puzzle.value.colClues.map((_, index) => lineSatisfied(puzzle.value, shownCells.value, { kind: 'col', index })));
/** F / X pick the tool, as in a real game. */
function onKeydown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey)
        return;
    const key = event.key.toLowerCase();
    if (key === 'f')
        tool.value = 'fill';
    else if (key === 'x')
        tool.value = 'cross';
}
onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
function onStart(cell) {
    if (step.value?.kind !== 'act')
        return;
    focusCell.value = cell;
    const next = beginStroke(game.value.cells, cell, tool.value);
    const offer = offerMove(NONOGRAM_TUTORIAL, tutorial.value, { cells: [cell], mark: next.to }, game.value);
    tutorial.value = offer.state;
    stroke.value = offer.accept ? next : null;
}
function onMove(cell) {
    if (!stroke.value)
        return;
    focusCell.value = cell;
    stroke.value = moveStroke(stroke.value, cell, puzzle.value.width);
}
function onEnd() {
    const current = stroke.value;
    stroke.value = null;
    if (!current)
        return;
    const before = game.value;
    const cells = applyStroke(before.cells, current, puzzle.value.width);
    const move = {
        cells: strokeCells(current, puzzle.value.width).filter((cell) => cells[cell] !== before.cells[cell]),
        mark: current.to,
    };
    if (move.cells.length === 0)
        return;
    const offer = offerMove(NONOGRAM_TUTORIAL, tutorial.value, move, before);
    tutorial.value = offer.state;
    // A refused stroke is taken back: the marks are as before it.
    if (!offer.accept)
        return;
    const next = { ...before, cells };
    game.value = next;
    tutorial.value = afterMove(NONOGRAM_TUTORIAL, tutorial.value, move, before, next);
    if (tutorial.value.done)
        markTutorialDone('nonogram');
}
function onNext() {
    tutorial.value = nextStep(NONOGRAM_TUTORIAL, tutorial.value);
    if (tutorial.value.done)
        markTutorialDone('nonogram');
}
function skip() {
    markTutorialDone('nonogram');
    void returnTo(router, { name: 'nonogram' });
}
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
const __VLS_dotValueBindings = () => ({
    puzzle: {},
    nonogramSettings: {},
    step: {},
    game: {},
    tutorial: {},
    NONOGRAM_TUTORIAL: {},
    router: {},
});
const __VLS_template = () => {
    const { puzzle, nonogramSettings, step, game, tutorial, NONOGRAM_TUTORIAL, router } = __VLS_dotValueBindings();
    void {};
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('nonogram.name') })),
        // @ts-ignore
        backTo: "/nonogram",
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('nonogram.name') })),
        backTo: "/nonogram",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "puzzle-play" },
    });
    /** @type {__VLS_StyleScopedClasses['puzzle-play']} */ ;
    const __VLS_5 = GameBackdrop;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        game: "nonogram",
    }));
    const __VLS_7 = __VLS_6({
        game: "nonogram",
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "board-area" },
    });
    /** @type {__VLS_StyleScopedClasses['board-area']} */ ;
    const __VLS_10 = NonogramBoard;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        ...{ 'onStart': {} },
        // @ts-ignore
        ...{ 'onMove': {} },
        // @ts-ignore
        ...{ 'onEnd': {} },
        // @ts-ignore
        width: (puzzle.value.width),
        // @ts-ignore
        height: (puzzle.value.height),
        // @ts-ignore
        rowClues: (puzzle.value.rowClues),
        // @ts-ignore
        colClues: (puzzle.value.colClues),
        // @ts-ignore
        cells: (__VLS_unwrap(shownCells, {})[0]),
        // @ts-ignore
        rowsDone: (__VLS_unwrap(rowsDone, {})[0]),
        // @ts-ignore
        colsDone: (__VLS_unwrap(colsDone, {})[0]),
        // @ts-ignore
        markCells: (__VLS_unwrap(markCells, {})[0]),
        // @ts-ignore
        markLine: (__VLS_unwrap(markLine, {})[0]),
        // @ts-ignore
        focusCell: (nonogramSettings.value.highlightLines ? __VLS_unwrap(focusCell, {})[0] : null),
        // @ts-ignore
        disabled: (step.value?.kind !== 'act'),
        // @ts-ignore
        solved: (__VLS_unwrap(isSolved, {})[0](puzzle.value, game.value.cells)),
    }));
    const __VLS_12 = __VLS_11({
        ...{ 'onStart': {} },
        ...{ 'onMove': {} },
        ...{ 'onEnd': {} },
        width: (puzzle.value.width),
        height: (puzzle.value.height),
        rowClues: (puzzle.value.rowClues),
        colClues: (puzzle.value.colClues),
        cells: (__VLS_unwrap(shownCells, {})[0]),
        rowsDone: (__VLS_unwrap(rowsDone, {})[0]),
        colsDone: (__VLS_unwrap(colsDone, {})[0]),
        markCells: (__VLS_unwrap(markCells, {})[0]),
        markLine: (__VLS_unwrap(markLine, {})[0]),
        focusCell: (nonogramSettings.value.highlightLines ? __VLS_unwrap(focusCell, {})[0] : null),
        disabled: (step.value?.kind !== 'act'),
        solved: (__VLS_unwrap(isSolved, {})[0](puzzle.value, game.value.cells)),
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    let __VLS_15;
    const __VLS_16 = {
        /** @type {typeof __VLS_15.start} */
        onStart: (onStart),
    };
    void __VLS_16;
    const __VLS_17 = {
        /** @type {typeof __VLS_15.move} */
        onMove: (onMove),
    };
    void __VLS_17;
    const __VLS_18 = {
        /** @type {typeof __VLS_15.end} */
        onEnd: (onEnd),
    };
    void __VLS_18;
    var __VLS_13;
    var __VLS_14;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "toolbar" },
    });
    /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
    const __VLS_19 = SegmentedControl || SegmentedControl;
    // @ts-ignore
    const __VLS_20 = __VLS_asFunctionalComponent1(__VLS_19, new {}({
        // @ts-ignore
        modelValue: (__VLS_unwrap(tool, {})[0]),
        // @ts-ignore
        ...{ class: ({ 'tool--spot': __VLS_unwrap(spotTool, {})[0] }) },
        // @ts-ignore
        options: (__VLS_unwrap(toolOptions, {})[0]),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('nonogram.play.tool')),
    }));
    const __VLS_21 = __VLS_20({
        modelValue: (__VLS_unwrap(tool, {})[0]),
        ...{ class: ({ 'tool--spot': __VLS_unwrap(spotTool, {})[0] }) },
        options: (__VLS_unwrap(toolOptions, {})[0]),
        label: (__VLS_unwrap(t, {})[0]('nonogram.play.tool')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_20));
    /** @type {__VLS_StyleScopedClasses['tool--spot']} */ ;
    var __VLS_22;
    const { default: __VLS_24 } = __VLS_nonNull(__VLS_22.slots);
    {
        const { icon: __VLS_25 } = __VLS_nonNull(__VLS_22.slots);
        const [{ value }] = __VLS_vSlot(__VLS_nonNull(__VLS_25));
        if (value === 'fill') {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                ...{ class: "tool__swatch" },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['tool__swatch']} */ ;
        }
        else {
            const __VLS_26 = AppIcon;
            // @ts-ignore
            const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new {}({
                // @ts-ignore
                name: "close",
                // @ts-ignore
                size: (16),
            }));
            const __VLS_28 = __VLS_27({
                name: "close",
                size: (16),
            }, ...__VLS_functionalComponentArgsRest(__VLS_27));
        }
        // @ts-ignore
        [t, t, t, puzzle, puzzle, puzzle, puzzle, puzzle, shownCells, rowsDone, colsDone, markCells, markLine, nonogramSettings, focusCell, step, isSolved, game, tool, spotTool, toolOptions,];
    }
    // @ts-ignore
    [];
    const __VLS_31 = TutorialCoach;
    // @ts-ignore
    const __VLS_32 = __VLS_asFunctionalComponent1(__VLS_31, new {}({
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
        total: (NONOGRAM_TUTORIAL.value.steps.length),
        // @ts-ignore
        text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
        // @ts-ignore
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        // @ts-ignore
        praised: (tutorial.value.praised),
        // @ts-ignore
        canNext: (step.value?.kind === 'explain'),
        // @ts-ignore
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('difficulty.easy') })),
    }));
    const __VLS_33 = __VLS_32({
        ...{ 'onNext': {} },
        ...{ 'onSkip': {} },
        ...{ 'onPlay': {} },
        ...{ 'onMenu': {} },
        step: (tutorial.value.index + 1),
        total: (NONOGRAM_TUTORIAL.value.steps.length),
        text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        praised: (tutorial.value.praised),
        canNext: (step.value?.kind === 'explain'),
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('difficulty.easy') })),
    }, ...__VLS_functionalComponentArgsRest(__VLS_32));
    let __VLS_36;
    const __VLS_37 = {
        /** @type {typeof __VLS_36.next} */
        onNext: (onNext),
    };
    void __VLS_37;
    const __VLS_38 = {
        /** @type {typeof __VLS_36.skip} */
        onSkip: (skip),
    };
    void __VLS_38;
    const __VLS_39 = {
        /** @type {typeof __VLS_36.play} */
        onPlay: (...[$event]) => {
            void $event;
            return (router.value.replace({ name: 'nonogram-play', query: { new: 'easy' } }));
            // @ts-ignore
            [t, t, t, t, step, step, step, tutorial, tutorial, tutorial, tutorial, NONOGRAM_TUTORIAL, router,];
        },
    };
    void __VLS_39;
    const __VLS_40 = {
        /** @type {typeof __VLS_36.menu} */
        onMenu: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(returnTo, {})[0](router.value, { name: 'nonogram' }));
            // @ts-ignore
            [router, returnTo,];
        },
    };
    void __VLS_40;
    var __VLS_34;
    var __VLS_35;
    if (__VLS_unwrap(spot, {})[0]('tools')) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "toolbar toolbar--spot" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
        /** @type {__VLS_StyleScopedClasses['toolbar--spot']} */ ;
        const __VLS_41 = AppButton;
        // @ts-ignore
        const __VLS_42 = __VLS_asFunctionalComponent1(__VLS_41, new {}({
            // @ts-ignore
            ...{ class: "toolbar__icon" },
            // @ts-ignore
            icon: "undo",
            // @ts-ignore
            tabindex: "-1",
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0]('nonogram.play.undo')),
        }));
        const __VLS_43 = __VLS_42({
            ...{ class: "toolbar__icon" },
            icon: "undo",
            tabindex: "-1",
            label: (__VLS_unwrap(t, {})[0]('nonogram.play.undo')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_42));
        /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
        const __VLS_46 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_47 = __VLS_asFunctionalComponent1(__VLS_46, new {}({
            // @ts-ignore
            icon: "inspect",
            // @ts-ignore
            tabindex: "-1",
        }));
        const __VLS_48 = __VLS_47({
            icon: "inspect",
            tabindex: "-1",
        }, ...__VLS_functionalComponentArgsRest(__VLS_47));
        var __VLS_49;
        const { default: __VLS_51 } = __VLS_nonNull(__VLS_49.slots);
        (__VLS_unwrap(t, {})[0]('common.check'));
        // @ts-ignore
        [t, t, spot,];
        const __VLS_52 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_53 = __VLS_asFunctionalComponent1(__VLS_52, new {}({
            // @ts-ignore
            icon: "hint",
            // @ts-ignore
            tabindex: "-1",
        }));
        const __VLS_54 = __VLS_53({
            icon: "hint",
            tabindex: "-1",
        }, ...__VLS_functionalComponentArgsRest(__VLS_53));
        var __VLS_55;
        const { default: __VLS_57 } = __VLS_nonNull(__VLS_55.slots);
        (__VLS_unwrap(t, {})[0]('common.hint'));
        // @ts-ignore
        [t,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
