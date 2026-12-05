/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppButton from '@/components/AppButton.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import SegmentedControl from '@/components/SegmentedControl.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { t } from '@/core/i18n';
import { returnTo } from '@/core/navigation';
import { afterMove, currentStep, markTutorialDone, nextStep, offerMove, startTutorial, } from '@/core/tutorial';
import { puzzleInfo } from './logic/board';
import { chord, flagAllMines, isSolved, minesLeft, reveal, toggleFlag } from './logic/rules';
import { MINES_TUTORIAL, tutorialStart } from './logic/tutorial';
import { FLAGGED, REVEALED } from './logic/types';
import MinesBoard from './MinesBoard.vue';
/**
 * The Mines tutorial (plan 28): the real board, input and rules on a hand-made board, guided
 * step by step by the coach. Saves nothing – no game, no statistics, no time. A tap on a mine
 * is refused with a nudge instead of ending the game.
 */
const router = useRouter();
const tool = ref('reveal');
const toolOptions = computed(() => [
    { value: 'reveal', label: t('mines.play.reveal') },
    { value: 'flag', label: t('mines.play.flag') },
]);
const game = ref(tutorialStart());
const tutorial = ref(startTutorial());
const step = computed(() => currentStep(MINES_TUTORIAL, tutorial.value));
const target = computed(() => step.value?.target ?? null);
const mark = computed(() => (target.value?.kind === 'cells' ? target.value.cells : null));
const spot = (id) => target.value?.kind === 'control' && target.value.id === id;
const counts = computed(() => puzzleInfo(game.value.puzzle).counts);
const left = computed(() => minesLeft(game.value.puzzle, game.value.cells));
const solved = computed(() => isSolved(game.value.puzzle, game.value.cells));
/** What the player's input does on this board – the same as in the real game. */
function resolve(cell, action) {
    const { puzzle, cells } = game.value;
    if (cells[cell] === REVEALED) {
        const result = chord(puzzle, cells, cell);
        return result.kind === 'none' ? null : { move: { kind: 'chord', cell }, result };
    }
    if (action === 'reveal') {
        const result = reveal(puzzle, cells, cell);
        return result.kind === 'none' ? null : { move: { kind: 'reveal', cell }, result };
    }
    const next = toggleFlag(cells, cell);
    if (!next)
        return null;
    return { move: { kind: next[cell] === FLAGGED ? 'flag' : 'unflag', cell }, result: next };
}
function act(cell, action) {
    const resolved = resolve(cell, action);
    // A tap that changes nothing (an open cell, a number without enough flags) does nothing.
    if (!resolved)
        return;
    const { move, result } = resolved;
    const current = game.value;
    const offer = offerMove(MINES_TUTORIAL, tutorial.value, move, current);
    const hit = !Array.isArray(result) && result.kind === 'hit';
    tutorial.value = offer.accept || !hit ? offer.state : { ...offer.state, nudge: 'mines.tutorial.mine' };
    if (!offer.accept || hit)
        return;
    const cells = Array.isArray(result) ? result : result.kind === 'ok' ? result.cells : current.cells;
    const next = { ...current, cells };
    tutorial.value = afterMove(MINES_TUTORIAL, tutorial.value, move, current, next);
    // Solved: every mine gets its flag, as in the real game.
    game.value = isSolved(next.puzzle, next.cells) ? { ...next, cells: flagAllMines(next.puzzle, next.cells) } : next;
    if (tutorial.value.done)
        markTutorialDone('mines');
}
const other = (action) => (action === 'reveal' ? 'flag' : 'reveal');
function onNext() {
    tutorial.value = nextStep(MINES_TUTORIAL, tutorial.value);
    if (tutorial.value.done)
        markTutorialDone('mines');
}
function skip() {
    markTutorialDone('mines');
    void returnTo(router, { name: 'mines' });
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
const __VLS_dotValueBindings = () => ({
    game: {},
    minesSettings: {},
    step: {},
    tutorial: {},
    MINES_TUTORIAL: {},
    router: {},
});
const __VLS_template = () => {
    const { game, minesSettings, step, tutorial, MINES_TUTORIAL, router } = __VLS_dotValueBindings();
    void {};
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('mines.name') })),
        // @ts-ignore
        backTo: "/mines",
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('mines.name') })),
        backTo: "/mines",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "puzzle-play" },
    });
    /** @type {__VLS_StyleScopedClasses['puzzle-play']} */ ;
    const __VLS_5 = GameBackdrop;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        game: "mines",
    }));
    const __VLS_7 = __VLS_6({
        game: "mines",
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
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
    (__VLS_unwrap(t, {})[0]('common.tutorial.title'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "hud__item" },
        'aria-label': (__VLS_unwrap(t, {})[0]('mines.play.minesLeftValue', { count: __VLS_unwrap(left, {})[0] })),
    });
    /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "hud__label" },
    });
    /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
    (__VLS_unwrap(t, {})[0]('mines.play.minesLeft'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "hud__value" },
    });
    /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
    (__VLS_unwrap(left, {})[0]);
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "board-wrap" },
        ...{ style: ({ '--ratio': game.value.puzzle.width / game.value.puzzle.height }) },
    });
    /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
    const __VLS_10 = MinesBoard;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        ...{ 'onTap': {} },
        // @ts-ignore
        ...{ 'onAlt': {} },
        // @ts-ignore
        ...{ 'onFlag': {} },
        // @ts-ignore
        width: (game.value.puzzle.width),
        // @ts-ignore
        height: (game.value.puzzle.height),
        // @ts-ignore
        cells: (game.value.cells),
        // @ts-ignore
        counts: (__VLS_unwrap(counts, {})[0]),
        // @ts-ignore
        mark: (__VLS_unwrap(mark, {})[0]),
        // @ts-ignore
        longPress: (minesSettings.value.longPress),
        // @ts-ignore
        disabled: (step.value?.kind !== 'act'),
        // @ts-ignore
        solved: (__VLS_unwrap(solved, {})[0]),
    }));
    const __VLS_12 = __VLS_11({
        ...{ 'onTap': {} },
        ...{ 'onAlt': {} },
        ...{ 'onFlag': {} },
        width: (game.value.puzzle.width),
        height: (game.value.puzzle.height),
        cells: (game.value.cells),
        counts: (__VLS_unwrap(counts, {})[0]),
        mark: (__VLS_unwrap(mark, {})[0]),
        longPress: (minesSettings.value.longPress),
        disabled: (step.value?.kind !== 'act'),
        solved: (__VLS_unwrap(solved, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    let __VLS_15;
    const __VLS_16 = {
        /** @type {typeof __VLS_15.tap} */
        onTap: (...[$event]) => {
            void $event;
            return (act($event, __VLS_unwrap(tool, {})[0]));
            // @ts-ignore
            [t, t, t, t, t, t, left, left, game, game, game, game, game, counts, mark, minesSettings, step, solved, tool,];
        },
    };
    void __VLS_16;
    const __VLS_17 = {
        /** @type {typeof __VLS_15.alt} */
        onAlt: (...[$event]) => {
            void $event;
            return (act($event, __VLS_unwrap(other, {})[0](__VLS_unwrap(tool, {})[0])));
            // @ts-ignore
            [tool, other,];
        },
    };
    void __VLS_17;
    const __VLS_18 = {
        /** @type {typeof __VLS_15.flag} */
        onFlag: (...[$event]) => {
            void $event;
            return (act($event, 'flag'));
            // @ts-ignore
            [];
        },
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
        options: (__VLS_unwrap(toolOptions, {})[0]),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('mines.play.tool')),
    }));
    const __VLS_21 = __VLS_20({
        modelValue: (__VLS_unwrap(tool, {})[0]),
        options: (__VLS_unwrap(toolOptions, {})[0]),
        label: (__VLS_unwrap(t, {})[0]('mines.play.tool')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_20));
    var __VLS_22;
    const { default: __VLS_24 } = __VLS_nonNull(__VLS_22.slots);
    {
        const { icon: __VLS_25 } = __VLS_nonNull(__VLS_22.slots);
        const [{ value }] = __VLS_vSlot(__VLS_nonNull(__VLS_25));
        if (value === 'reveal') {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                ...{ class: "tool__swatch" },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['tool__swatch']} */ ;
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
                ...{ class: "tool__flag" },
                viewBox: "0 0 24 24",
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['tool__flag']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M7 3.5v17M4.5 20.5h7",
            });
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                ...{ class: "tool__cloth" },
                d: "M8 4.2l10 4.3-10 4.3z",
            });
            /** @type {__VLS_StyleScopedClasses['tool__cloth']} */ ;
        }
        // @ts-ignore
        [t, tool, toolOptions,];
    }
    // @ts-ignore
    [];
    if (__VLS_unwrap(spot, {})[0]('hint')) {
        const __VLS_26 = AppButton;
        // @ts-ignore
        const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new {}({
            // @ts-ignore
            icon: "hint",
            // @ts-ignore
            ...{ class: "toolbar__icon toolbar__spot" },
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0]('common.hint')),
            // @ts-ignore
            tabindex: "-1",
            // @ts-ignore
            'aria-hidden': "true",
        }));
        const __VLS_28 = __VLS_27({
            icon: "hint",
            ...{ class: "toolbar__icon toolbar__spot" },
            label: (__VLS_unwrap(t, {})[0]('common.hint')),
            tabindex: "-1",
            'aria-hidden': "true",
        }, ...__VLS_functionalComponentArgsRest(__VLS_27));
        /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
        /** @type {__VLS_StyleScopedClasses['toolbar__spot']} */ ;
    }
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
        total: (MINES_TUTORIAL.value.steps.length),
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
        total: (MINES_TUTORIAL.value.steps.length),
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
            return (router.value.replace({ name: 'mines-play', query: { new: 'easy' } }));
            // @ts-ignore
            [t, t, t, t, t, step, step, step, spot, tutorial, tutorial, tutorial, tutorial, MINES_TUTORIAL, router,];
        },
    };
    void __VLS_39;
    const __VLS_40 = {
        /** @type {typeof __VLS_36.menu} */
        onMenu: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(returnTo, {})[0](router.value, { name: 'mines' }));
            // @ts-ignore
            [router, returnTo,];
        },
    };
    void __VLS_40;
    var __VLS_34;
    var __VLS_35;
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
