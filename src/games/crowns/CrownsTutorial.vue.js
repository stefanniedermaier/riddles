/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppButton from '@/components/AppButton.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { t } from '@/core/i18n';
import { returnTo } from '@/core/navigation';
import { afterMove, currentStep, markTutorialDone, nextStep, offerMove, startTutorial, } from '@/core/tutorial';
import CrownsBoard from './CrownsBoard.vue';
import { createGeometry } from './logic/geometry';
import { blockedCells, countCrowns } from './logic/rules';
import { applyMove, CROWNS_TUTORIAL, isTutorialSolved, tapped, tutorialStart, } from './logic/tutorial';
import { crownsSettings } from './settings';
/**
 * The Stars tutorial (plan 28): the real board and rules on a hand-made 5×5 puzzle, guided step
 * by step by the coach. Tap and drag work as in a real game. Saves nothing – no game, no
 * statistics, no time.
 */
const router = useRouter();
const game = ref(tutorialStart());
const tutorial = ref(startTutorial());
const geo = createGeometry(game.value.puzzle.size, game.value.puzzle.regions);
const step = computed(() => currentStep(CROWNS_TUTORIAL, tutorial.value));
const target = computed(() => step.value?.target ?? null);
const mark = computed(() => (target.value?.kind === 'cells' ? target.value.cells : null));
const spot = (id) => target.value?.kind === 'control' && target.value.id === id;
const blocked = computed(() => (crownsSettings.value.autoMark ? blockedCells(geo, game.value.cells) : null));
const solved = computed(() => isTutorialSolved(game.value));
function play(move) {
    const current = game.value;
    if (current.cells[move.cell] === move.to)
        return;
    const offer = offerMove(CROWNS_TUTORIAL, tutorial.value, move, current);
    tutorial.value = offer.state;
    if (!offer.accept)
        return;
    const next = applyMove(current, move);
    game.value = next;
    tutorial.value = afterMove(CROWNS_TUTORIAL, tutorial.value, move, current, next);
    if (tutorial.value.done)
        markTutorialDone('crowns');
}
const onTap = (cell) => play({ cell, to: tapped(game.value.cells[cell]) });
const onPaint = (cell, to) => play({ cell, to });
function onNext() {
    tutorial.value = nextStep(CROWNS_TUTORIAL, tutorial.value);
    if (tutorial.value.done)
        markTutorialDone('crowns');
}
function skip() {
    markTutorialDone('crowns');
    void returnTo(router, { name: 'crowns' });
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
const __VLS_dotValueBindings = () => ({
    game: {},
    step: {},
    tutorial: {},
    CROWNS_TUTORIAL: {},
    router: {},
});
const __VLS_template = () => {
    const { game, step, tutorial, CROWNS_TUTORIAL, router } = __VLS_dotValueBindings();
    void {};
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('crowns.name') })),
        // @ts-ignore
        backTo: ({ name: 'crowns' }),
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('crowns.name') })),
        backTo: ({ name: 'crowns' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "puzzle-play" },
    });
    /** @type {__VLS_StyleScopedClasses['puzzle-play']} */ ;
    const __VLS_5 = GameBackdrop;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        game: "crowns",
    }));
    const __VLS_7 = __VLS_6({
        game: "crowns",
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "progress tabular" },
    });
    /** @type {__VLS_StyleScopedClasses['progress']} */ ;
    /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
    (__VLS_unwrap(t, {})[0]('crowns.play.crownsPlaced', { placed: __VLS_unwrap(countCrowns, {})[0](game.value.cells), total: game.value.puzzle.size }));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "board-wrap" },
    });
    /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
    const __VLS_10 = CrownsBoard;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        ...{ 'onTap': {} },
        // @ts-ignore
        ...{ 'onPaint': {} },
        // @ts-ignore
        size: (game.value.puzzle.size),
        // @ts-ignore
        regions: (game.value.puzzle.regions),
        // @ts-ignore
        cells: (game.value.cells),
        // @ts-ignore
        blocked: (__VLS_unwrap(blocked, {})[0]),
        // @ts-ignore
        mark: (__VLS_unwrap(mark, {})[0]),
        // @ts-ignore
        disabled: (step.value?.kind !== 'act'),
        // @ts-ignore
        solved: (__VLS_unwrap(solved, {})[0]),
    }));
    const __VLS_12 = __VLS_11({
        ...{ 'onTap': {} },
        ...{ 'onPaint': {} },
        size: (game.value.puzzle.size),
        regions: (game.value.puzzle.regions),
        cells: (game.value.cells),
        blocked: (__VLS_unwrap(blocked, {})[0]),
        mark: (__VLS_unwrap(mark, {})[0]),
        disabled: (step.value?.kind !== 'act'),
        solved: (__VLS_unwrap(solved, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    let __VLS_15;
    const __VLS_16 = {
        /** @type {typeof __VLS_15.tap} */
        onTap: (__VLS_unwrap(onTap, {})[0]),
    };
    void __VLS_16;
    const __VLS_17 = {
        /** @type {typeof __VLS_15.paint} */
        onPaint: (__VLS_unwrap(onPaint, {})[0]),
    };
    void __VLS_17;
    var __VLS_13;
    var __VLS_14;
    const __VLS_18 = TutorialCoach;
    // @ts-ignore
    const __VLS_19 = __VLS_asFunctionalComponent1(__VLS_18, new {}({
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
        total: (CROWNS_TUTORIAL.value.steps.length),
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
    const __VLS_20 = __VLS_19({
        ...{ 'onNext': {} },
        ...{ 'onSkip': {} },
        ...{ 'onPlay': {} },
        ...{ 'onMenu': {} },
        step: (tutorial.value.index + 1),
        total: (CROWNS_TUTORIAL.value.steps.length),
        text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        praised: (tutorial.value.praised),
        canNext: (step.value?.kind === 'explain'),
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('difficulty.easy') })),
    }, ...__VLS_functionalComponentArgsRest(__VLS_19));
    let __VLS_23;
    const __VLS_24 = {
        /** @type {typeof __VLS_23.next} */
        onNext: (onNext),
    };
    void __VLS_24;
    const __VLS_25 = {
        /** @type {typeof __VLS_23.skip} */
        onSkip: (skip),
    };
    void __VLS_25;
    const __VLS_26 = {
        /** @type {typeof __VLS_23.play} */
        onPlay: (...[$event]) => {
            void $event;
            return (router.value.replace({ name: 'crowns-play', query: { new: 'easy' } }));
            // @ts-ignore
            [t, t, t, t, t, t, t, countCrowns, game, game, game, game, game, blocked, mark, step, step, step, step, solved, onTap, onPaint, tutorial, tutorial, tutorial, tutorial, CROWNS_TUTORIAL, router,];
        },
    };
    void __VLS_26;
    const __VLS_27 = {
        /** @type {typeof __VLS_23.menu} */
        onMenu: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(returnTo, {})[0](router.value, { name: 'crowns' }));
            // @ts-ignore
            [router, returnTo,];
        },
    };
    void __VLS_27;
    var __VLS_21;
    var __VLS_22;
    if (__VLS_unwrap(spot, {})[0]('help')) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "toolbar" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
        const __VLS_28 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_29 = __VLS_asFunctionalComponent1(__VLS_28, new {}({
            // @ts-ignore
            icon: "inspect",
            // @ts-ignore
            ...{ class: "toolbar__spot" },
            // @ts-ignore
            tabindex: "-1",
        }));
        const __VLS_30 = __VLS_29({
            icon: "inspect",
            ...{ class: "toolbar__spot" },
            tabindex: "-1",
        }, ...__VLS_functionalComponentArgsRest(__VLS_29));
        /** @type {__VLS_StyleScopedClasses['toolbar__spot']} */ ;
        var __VLS_31;
        const { default: __VLS_33 } = __VLS_nonNull(__VLS_31.slots);
        (__VLS_unwrap(t, {})[0]('common.check'));
        // @ts-ignore
        [t, spot,];
        const __VLS_34 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_35 = __VLS_asFunctionalComponent1(__VLS_34, new {}({
            // @ts-ignore
            icon: "hint",
            // @ts-ignore
            ...{ class: "toolbar__spot" },
            // @ts-ignore
            tabindex: "-1",
        }));
        const __VLS_36 = __VLS_35({
            icon: "hint",
            ...{ class: "toolbar__spot" },
            tabindex: "-1",
        }, ...__VLS_functionalComponentArgsRest(__VLS_35));
        /** @type {__VLS_StyleScopedClasses['toolbar__spot']} */ ;
        var __VLS_37;
        const { default: __VLS_39 } = __VLS_nonNull(__VLS_37.slots);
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
