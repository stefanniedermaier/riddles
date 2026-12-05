/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, ref, shallowRef, triggerRef } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppButton from '@/components/AppButton.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { t } from '@/core/i18n';
import { returnTo } from '@/core/navigation';
import { afterMove, currentStep, markTutorialDone, nextStep, offerMove, startTutorial, } from '@/core/tutorial';
import LinksBoard from './LinksBoard.vue';
import { beginStroke, coveredCells, extendStroke, isConnected, samePath, strokePaths } from './logic/rules';
import { LINKS_TUTORIAL, tutorialStart } from './logic/tutorial';
/**
 * The Links tutorial (plan 28): the real board and drawing rules on a hand-made puzzle, guided
 * step by step by the coach. A stroke is offered when it starts (a stroke on another colour is
 * refused at once, `startable`) and when it ends; a refused stroke is taken back. Saves nothing – no game,
 * no statistics, no time.
 */
const router = useRouter();
const game = ref(tutorialStart());
const tutorial = ref(startTutorial());
const stroke = shallowRef(null);
const flash = ref(null);
let flashTimer;
onBeforeUnmount(() => clearTimeout(flashTimer));
const step = computed(() => currentStep(LINKS_TUTORIAL, tutorial.value));
const target = computed(() => step.value?.target ?? null);
const mark = computed(() => (target.value?.kind === 'cells' ? target.value.cells : null));
const spot = (id) => target.value?.kind === 'control' && target.value.id === id;
const puzzle = computed(() => game.value.puzzle);
const shownPaths = computed(() => (stroke.value ? strokePaths(stroke.value) : game.value.paths));
const connected = computed(() => shownPaths.value.map((path, color) => isConnected(puzzle.value, color, path)));
const connectedCount = computed(() => connected.value.filter(Boolean).length);
const filledPercent = computed(() => Math.round((coveredCells(shownPaths.value) / (puzzle.value.size * puzzle.value.size)) * 100));
const moveOf = (current) => ({ color: current.color, path: current.path.slice() });
/**
 * May a stroke start on `cell`? A tap on an empty cell starts nothing (and is no mistake); a
 * stroke on a colour the step does not ask for is refused with the nudge.
 */
function startable(cell) {
    if (step.value?.kind !== 'act')
        return false;
    const next = beginStroke(puzzle.value, game.value.paths, cell);
    if (!next)
        return true;
    const offer = offerMove(LINKS_TUTORIAL, tutorial.value, moveOf(next), game.value);
    tutorial.value = offer.state;
    return offer.accept;
}
function onStart(cell) {
    stroke.value = beginStroke(puzzle.value, game.value.paths, cell);
}
function onMove(cell) {
    if (stroke.value && extendStroke(puzzle.value, stroke.value, cell))
        triggerRef(stroke);
}
function pulse(color) {
    flash.value = color;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => (flash.value = null), 700);
}
function onEnd() {
    const current = stroke.value;
    stroke.value = null;
    if (!current)
        return;
    const before = game.value;
    const paths = strokePaths(current);
    if (paths.every((path, color) => samePath(path, before.paths[color])))
        return;
    const move = moveOf(current);
    const offer = offerMove(LINKS_TUTORIAL, tutorial.value, move, before);
    tutorial.value = offer.state;
    // A refused stroke is taken back: the lines are as before it.
    if (!offer.accept)
        return;
    const next = { ...before, paths };
    game.value = next;
    const wasConnected = isConnected(puzzle.value, current.color, before.paths[current.color]);
    if (!wasConnected && isConnected(puzzle.value, current.color, paths[current.color]))
        pulse(current.color);
    tutorial.value = afterMove(LINKS_TUTORIAL, tutorial.value, move, before, next);
    if (tutorial.value.done)
        markTutorialDone('links');
}
function onNext() {
    tutorial.value = nextStep(LINKS_TUTORIAL, tutorial.value);
    if (tutorial.value.done)
        markTutorialDone('links');
}
function skip() {
    markTutorialDone('links');
    void returnTo(router, { name: 'links' });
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
const __VLS_dotValueBindings = () => ({
    puzzle: {},
    linksSettings: {},
    step: {},
    tutorial: {},
    LINKS_TUTORIAL: {},
    router: {},
});
const __VLS_template = () => {
    const { puzzle, linksSettings, step, tutorial, LINKS_TUTORIAL, router } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('links.name') })),
        // @ts-ignore
        backTo: "/links",
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('links.name') })),
        backTo: "/links",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "puzzle-play" },
    });
    /** @type {__VLS_StyleScopedClasses['puzzle-play']} */ ;
    const __VLS_5 = GameBackdrop;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        game: "links",
    }));
    const __VLS_7 = __VLS_6({
        game: "links",
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    __VLS_asFunctionalElement1(__VLS_intrinsics.dl, __VLS_intrinsics.dl)({
        ...{ class: "hud tabular" },
    });
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({});
    (__VLS_unwrap(t, {})[0]('common.difficulty'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({
        ...{ class: "hud__level" },
    });
    /** @type {__VLS_StyleScopedClasses['hud__level']} */ ;
    (__VLS_unwrap(t, {})[0]('common.tutorial.title'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({});
    (__VLS_unwrap(t, {})[0]('links.play.connected'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({});
    (__VLS_unwrap(connectedCount, {})[0]);
    (puzzle.value.endpoints.length);
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({});
    (__VLS_unwrap(t, {})[0]('links.play.filled'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({});
    (__VLS_unwrap(filledPercent, {})[0]);
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "board-wrap" },
    });
    /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
    const __VLS_10 = LinksBoard;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        ...{ 'onStart': {} },
        // @ts-ignore
        ...{ 'onMove': {} },
        // @ts-ignore
        ...{ 'onEnd': {} },
        // @ts-ignore
        size: (puzzle.value.size),
        // @ts-ignore
        endpoints: (puzzle.value.endpoints),
        // @ts-ignore
        paths: (__VLS_unwrap(shownPaths, {})[0]),
        // @ts-ignore
        connected: (__VLS_unwrap(connected, {})[0]),
        // @ts-ignore
        showLabels: (linksSettings.value.showLabels),
        // @ts-ignore
        flash: (__VLS_unwrap(flash, {})[0]),
        // @ts-ignore
        mark: (__VLS_unwrap(mark, {})[0]),
        // @ts-ignore
        startable: (startable),
        // @ts-ignore
        disabled: (step.value?.kind !== 'act'),
    }));
    const __VLS_12 = __VLS_11({
        ...{ 'onStart': {} },
        ...{ 'onMove': {} },
        ...{ 'onEnd': {} },
        size: (puzzle.value.size),
        endpoints: (puzzle.value.endpoints),
        paths: (__VLS_unwrap(shownPaths, {})[0]),
        connected: (__VLS_unwrap(connected, {})[0]),
        showLabels: (linksSettings.value.showLabels),
        flash: (__VLS_unwrap(flash, {})[0]),
        mark: (__VLS_unwrap(mark, {})[0]),
        startable: (startable),
        disabled: (step.value?.kind !== 'act'),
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
    const __VLS_19 = TutorialCoach;
    // @ts-ignore
    const __VLS_20 = __VLS_asFunctionalComponent1(__VLS_19, new {}({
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
        total: (LINKS_TUTORIAL.value.steps.length),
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
    const __VLS_21 = __VLS_20({
        ...{ 'onNext': {} },
        ...{ 'onSkip': {} },
        ...{ 'onPlay': {} },
        ...{ 'onMenu': {} },
        step: (tutorial.value.index + 1),
        total: (LINKS_TUTORIAL.value.steps.length),
        text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        praised: (tutorial.value.praised),
        canNext: (step.value?.kind === 'explain'),
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('difficulty.easy') })),
    }, ...__VLS_functionalComponentArgsRest(__VLS_20));
    let __VLS_24;
    const __VLS_25 = {
        /** @type {typeof __VLS_24.next} */
        onNext: (onNext),
    };
    void __VLS_25;
    const __VLS_26 = {
        /** @type {typeof __VLS_24.skip} */
        onSkip: (skip),
    };
    void __VLS_26;
    const __VLS_27 = {
        /** @type {typeof __VLS_24.play} */
        onPlay: (...[$event]) => {
            void $event;
            return (router.value.replace({ name: 'links-play', query: { new: 'easy' } }));
            // @ts-ignore
            [t, t, t, t, t, t, t, t, t, t, connectedCount, puzzle, puzzle, puzzle, filledPercent, shownPaths, connected, linksSettings, flash, mark, step, step, step, step, tutorial, tutorial, tutorial, tutorial, LINKS_TUTORIAL, router,];
        },
    };
    void __VLS_27;
    const __VLS_28 = {
        /** @type {typeof __VLS_24.menu} */
        onMenu: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(returnTo, {})[0](router.value, { name: 'links' }));
            // @ts-ignore
            [router, returnTo,];
        },
    };
    void __VLS_28;
    var __VLS_22;
    var __VLS_23;
    if (__VLS_unwrap(spot, {})[0]('tools')) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "toolbar toolbar--spot" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
        /** @type {__VLS_StyleScopedClasses['toolbar--spot']} */ ;
        const __VLS_29 = AppButton;
        // @ts-ignore
        const __VLS_30 = __VLS_asFunctionalComponent1(__VLS_29, new {}({
            // @ts-ignore
            ...{ class: "toolbar__undo" },
            // @ts-ignore
            icon: "undo",
            // @ts-ignore
            tabindex: "-1",
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0]('links.play.undo')),
        }));
        const __VLS_31 = __VLS_30({
            ...{ class: "toolbar__undo" },
            icon: "undo",
            tabindex: "-1",
            label: (__VLS_unwrap(t, {})[0]('links.play.undo')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_30));
        /** @type {__VLS_StyleScopedClasses['toolbar__undo']} */ ;
        const __VLS_34 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_35 = __VLS_asFunctionalComponent1(__VLS_34, new {}({
            // @ts-ignore
            icon: "hint",
            // @ts-ignore
            tabindex: "-1",
        }));
        const __VLS_36 = __VLS_35({
            icon: "hint",
            tabindex: "-1",
        }, ...__VLS_functionalComponentArgsRest(__VLS_35));
        var __VLS_37;
        const { default: __VLS_39 } = __VLS_nonNull(__VLS_37.slots);
        (__VLS_unwrap(t, {})[0]('common.hint'));
        // @ts-ignore
        [t, t, spot,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
