/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppIcon from '@/components/AppIcon.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { t } from '@/core/i18n';
import { returnTo } from '@/core/navigation';
import { afterMove, currentStep, markTutorialDone, nextStep, offerMove, startTutorial, } from '@/core/tutorial';
import { MINI } from './logic/board';
import { applyMove, NOTES_STEP, SUDOKU_TUTORIAL, tutorialStart, } from './logic/tutorial';
import NumberPad from './NumberPad.vue';
import { sudokuSettings } from './settings';
import SudokuBoard from './SudokuBoard.vue';
/**
 * The Sudoku tutorial (plan 28): the real board, number pad and notes on a hand-made 6×6 mini
 * grid, guided step by step by the coach. Saves nothing – no game, no statistics, no time.
 */
const router = useRouter();
const game = ref(tutorialStart());
const tutorial = ref(startTutorial());
const selected = ref(null);
const notesMode = ref(false);
const step = computed(() => currentStep(SUDOKU_TUTORIAL, tutorial.value));
const target = computed(() => step.value?.target ?? null);
const markCells = computed(() => (target.value?.kind === 'cells' ? target.value.cells : []));
const spot = (id) => target.value?.kind === 'control' && target.value.id === id;
/** The Notes button is marked while it is in the wrong state for the step (on to note, off to fill in). */
const spotNotes = computed(() => step.value?.kind === 'act' && notesMode.value !== (tutorial.value.index === NOTES_STEP));
const digitCounts = computed(() => {
    const counts = new Array(10).fill(0);
    for (const digit of game.value.values)
        counts[digit]++;
    return counts;
});
function finish() {
    if (tutorial.value.done) {
        selected.value = null;
        markTutorialDone('sudoku');
    }
}
function play(move) {
    const current = game.value;
    if (current.puzzle.givens[move.cell] !== 0)
        return;
    const offer = offerMove(SUDOKU_TUTORIAL, tutorial.value, move, current);
    tutorial.value = offer.state;
    if (!offer.accept)
        return;
    const next = applyMove(current, move, sudokuSettings.value.autoCleanNotes);
    game.value = next;
    tutorial.value = afterMove(SUDOKU_TUTORIAL, tutorial.value, move, current, next);
    finish();
}
function select(cell) {
    if (!tutorial.value.done)
        selected.value = cell;
}
function input(digit) {
    if (selected.value === null || digit < 1 || digit > MINI.size)
        return;
    play({ cell: selected.value, digit, notes: notesMode.value });
}
function erase() {
    if (selected.value !== null)
        play({ cell: selected.value, digit: 0, notes: false });
}
function moveSelection(dRow, dCol) {
    const n = MINI.size;
    const current = selected.value ?? Math.floor(MINI.cellCount / 2);
    const row = (Math.floor(current / n) + dRow + n) % n;
    const col = ((current % n) + dCol + n) % n;
    select(row * n + col);
}
function onNext() {
    tutorial.value = nextStep(SUDOKU_TUTORIAL, tutorial.value);
    finish();
}
function skip() {
    markTutorialDone('sudoku');
    void returnTo(router, { name: 'sudoku' });
}
// The same keys as in a real game.
function onKeydown(event) {
    if (tutorial.value.done || event.metaKey || event.ctrlKey || event.altKey)
        return;
    const key = event.key;
    let handled = true;
    if (/^[1-9]$/.test(key))
        input(Number(key));
    else if (key === 'Backspace' || key === 'Delete' || key === '0')
        erase();
    else if (key === 'ArrowUp')
        moveSelection(-1, 0);
    else if (key === 'ArrowDown')
        moveSelection(1, 0);
    else if (key === 'ArrowLeft')
        moveSelection(0, -1);
    else if (key === 'ArrowRight')
        moveSelection(0, 1);
    else if (key === 'n' || key === 'N')
        notesMode.value = !notesMode.value;
    else
        handled = false;
    if (handled)
        event.preventDefault();
}
onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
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
const __VLS_dotValueBindings = () => ({
    game: {},
    sudokuSettings: {},
    tutorial: {},
    SUDOKU_TUTORIAL: {},
    step: {},
    router: {},
    notesMode: {},
    MINI: {},
});
const __VLS_template = () => {
    const { game, sudokuSettings, tutorial, SUDOKU_TUTORIAL, step, router, notesMode, MINI } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['tool']} */ ;
    /** @type {__VLS_StyleScopedClasses['tool--spot']} */ ;
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('sudoku.name') })),
        // @ts-ignore
        backTo: ({ name: 'sudoku' }),
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('sudoku.name') })),
        backTo: ({ name: 'sudoku' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "page play" },
    });
    /** @type {__VLS_StyleScopedClasses['page']} */ ;
    /** @type {__VLS_StyleScopedClasses['play']} */ ;
    const __VLS_5 = GameBackdrop;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        game: "sudoku",
    }));
    const __VLS_7 = __VLS_6({
        game: "sudoku",
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "board-wrap" },
    });
    /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
    const __VLS_10 = SudokuBoard;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        ...{ 'onSelect': {} },
        // @ts-ignore
        givens: (game.value.puzzle.givens),
        // @ts-ignore
        values: (game.value.values),
        // @ts-ignore
        notes: (game.value.notes),
        // @ts-ignore
        selected: (__VLS_unwrap(selected, {})[0]),
        // @ts-ignore
        highlightPeers: (sudokuSettings.value.highlightPeers),
        // @ts-ignore
        highlightSameDigits: (sudokuSettings.value.highlightSameDigits),
        // @ts-ignore
        markCells: (__VLS_unwrap(markCells, {})[0]),
    }));
    const __VLS_12 = __VLS_11({
        ...{ 'onSelect': {} },
        givens: (game.value.puzzle.givens),
        values: (game.value.values),
        notes: (game.value.notes),
        selected: (__VLS_unwrap(selected, {})[0]),
        highlightPeers: (sudokuSettings.value.highlightPeers),
        highlightSameDigits: (sudokuSettings.value.highlightSameDigits),
        markCells: (__VLS_unwrap(markCells, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    let __VLS_15;
    const __VLS_16 = {
        /** @type {typeof __VLS_15.select} */
        onSelect: (select),
    };
    void __VLS_16;
    var __VLS_13;
    var __VLS_14;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "controls" },
    });
    /** @type {__VLS_StyleScopedClasses['controls']} */ ;
    const __VLS_17 = TutorialCoach;
    // @ts-ignore
    const __VLS_18 = __VLS_asFunctionalComponent1(__VLS_17, new {}({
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
        total: (SUDOKU_TUTORIAL.value.steps.length),
        // @ts-ignore
        text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
        // @ts-ignore
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        // @ts-ignore
        praised: (tutorial.value.praised),
        // @ts-ignore
        canNext: (step.value?.kind === 'explain'),
        // @ts-ignore
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: `${__VLS_unwrap(t, {})[0]('sudoku.modes.miniShort')} · ${__VLS_unwrap(t, {})[0]('difficulty.easy')}` })),
    }));
    const __VLS_19 = __VLS_18({
        ...{ 'onNext': {} },
        ...{ 'onSkip': {} },
        ...{ 'onPlay': {} },
        ...{ 'onMenu': {} },
        step: (tutorial.value.index + 1),
        total: (SUDOKU_TUTORIAL.value.steps.length),
        text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        praised: (tutorial.value.praised),
        canNext: (step.value?.kind === 'explain'),
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: `${__VLS_unwrap(t, {})[0]('sudoku.modes.miniShort')} · ${__VLS_unwrap(t, {})[0]('difficulty.easy')}` })),
    }, ...__VLS_functionalComponentArgsRest(__VLS_18));
    let __VLS_22;
    const __VLS_23 = {
        /** @type {typeof __VLS_22.next} */
        onNext: (onNext),
    };
    void __VLS_23;
    const __VLS_24 = {
        /** @type {typeof __VLS_22.skip} */
        onSkip: (skip),
    };
    void __VLS_24;
    const __VLS_25 = {
        /** @type {typeof __VLS_22.play} */
        onPlay: (...[$event]) => {
            void $event;
            return (router.value.replace({ name: 'sudoku-play', query: { mode: 'mini', new: 'easy' } }));
            // @ts-ignore
            [t, t, t, t, t, t, t, game, game, game, selected, sudokuSettings, sudokuSettings, markCells, tutorial, tutorial, tutorial, tutorial, SUDOKU_TUTORIAL, step, step, step, router,];
        },
    };
    void __VLS_25;
    const __VLS_26 = {
        /** @type {typeof __VLS_22.menu} */
        onMenu: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(returnTo, {})[0](router.value, { name: 'sudoku' }));
            // @ts-ignore
            [router, returnTo,];
        },
    };
    void __VLS_26;
    var __VLS_20;
    var __VLS_21;
    if (!tutorial.value.done) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "tools" },
        });
        /** @type {__VLS_StyleScopedClasses['tools']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    void $event;
                    if (!(!tutorial.value.done))
                        throw 0;
                    return (notesMode.value = !notesMode.value);
                    // @ts-ignore
                    [tutorial, notesMode, notesMode,];
                } },
            type: "button",
            ...{ class: "tool" },
            ...{ class: ({ 'tool--active': notesMode.value, 'tool--spot': __VLS_unwrap(spotNotes, {})[0] }) },
            'aria-pressed': (notesMode.value),
        });
        /** @type {__VLS_StyleScopedClasses['tool']} */ ;
        /** @type {__VLS_StyleScopedClasses['tool--active']} */ ;
        /** @type {__VLS_StyleScopedClasses['tool--spot']} */ ;
        const __VLS_27 = AppIcon;
        // @ts-ignore
        const __VLS_28 = __VLS_asFunctionalComponent1(__VLS_27, new {}({
            // @ts-ignore
            name: "pencil",
            // @ts-ignore
            size: (22),
        }));
        const __VLS_29 = __VLS_28({
            name: "pencil",
            size: (22),
        }, ...__VLS_functionalComponentArgsRest(__VLS_28));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        (__VLS_unwrap(t, {})[0]('sudoku.play.notes'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (erase) },
            type: "button",
            ...{ class: "tool" },
        });
        /** @type {__VLS_StyleScopedClasses['tool']} */ ;
        const __VLS_32 = AppIcon;
        // @ts-ignore
        const __VLS_33 = __VLS_asFunctionalComponent1(__VLS_32, new {}({
            // @ts-ignore
            name: "eraser",
            // @ts-ignore
            size: (22),
        }));
        const __VLS_34 = __VLS_33({
            name: "eraser",
            size: (22),
        }, ...__VLS_functionalComponentArgsRest(__VLS_33));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        (__VLS_unwrap(t, {})[0]('sudoku.play.erase'));
        if (__VLS_unwrap(spot, {})[0]('help')) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "tool tool--spot" },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['tool']} */ ;
            /** @type {__VLS_StyleScopedClasses['tool--spot']} */ ;
            const __VLS_37 = AppIcon;
            // @ts-ignore
            const __VLS_38 = __VLS_asFunctionalComponent1(__VLS_37, new {}({
                // @ts-ignore
                name: "inspect",
                // @ts-ignore
                size: (22),
            }));
            const __VLS_39 = __VLS_38({
                name: "inspect",
                size: (22),
            }, ...__VLS_functionalComponentArgsRest(__VLS_38));
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            (__VLS_unwrap(t, {})[0]('common.checkShort'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "tool tool--spot" },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['tool']} */ ;
            /** @type {__VLS_StyleScopedClasses['tool--spot']} */ ;
            const __VLS_42 = AppIcon;
            // @ts-ignore
            const __VLS_43 = __VLS_asFunctionalComponent1(__VLS_42, new {}({
                // @ts-ignore
                name: "hint",
                // @ts-ignore
                size: (22),
            }));
            const __VLS_44 = __VLS_43({
                name: "hint",
                size: (22),
            }, ...__VLS_functionalComponentArgsRest(__VLS_43));
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            (__VLS_unwrap(t, {})[0]('sudoku.play.hint'));
        }
        const __VLS_47 = NumberPad;
        // @ts-ignore
        const __VLS_48 = __VLS_asFunctionalComponent1(__VLS_47, new {}({
            // @ts-ignore
            ...{ 'onInput': {} },
            // @ts-ignore
            counts: (__VLS_unwrap(digitCounts, {})[0]),
            // @ts-ignore
            notesMode: (notesMode.value),
            // @ts-ignore
            size: (MINI.value.size),
        }));
        const __VLS_49 = __VLS_48({
            ...{ 'onInput': {} },
            counts: (__VLS_unwrap(digitCounts, {})[0]),
            notesMode: (notesMode.value),
            size: (MINI.value.size),
        }, ...__VLS_functionalComponentArgsRest(__VLS_48));
        let __VLS_52;
        const __VLS_53 = {
            /** @type {typeof __VLS_52.input} */
            onInput: (input),
        };
        void __VLS_53;
        var __VLS_50;
        var __VLS_51;
    }
    // @ts-ignore
    [t, t, t, t, notesMode, notesMode, notesMode, spotNotes, spot, digitCounts, MINI,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
