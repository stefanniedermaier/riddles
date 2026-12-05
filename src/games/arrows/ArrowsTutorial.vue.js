/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppButton from '@/components/AppButton.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { t } from '@/core/i18n';
import { motionEnabled } from '@/core/theme';
import { returnTo } from '@/core/navigation';
import { afterMove, currentStep, markTutorialDone, nextStep, offerMove, startTutorial, } from '@/core/tutorial';
import ArrowsBoard from './ArrowsBoard.vue';
import { arrowAt, tapArrow } from './logic/rules';
import { ARROWS_TUTORIAL, tutorialStart } from './logic/tutorial';
import { LIVES } from './logic/types';
/**
 * The Arrows tutorial (plan 28): the real board and rules on a hand-made puzzle, guided step
 * by step by the coach. Saves nothing – no game, no statistics, no time.
 */
const router = useRouter();
const LEAVE_MS = 420;
const game = ref(tutorialStart());
const tutorial = ref(startTutorial());
const leaving = ref([]);
const bump = ref(null);
let animationKey = 0;
const timers = new Set();
function later(fn, ms) {
    const id = setTimeout(() => {
        timers.delete(id);
        fn();
    }, ms);
    timers.add(id);
}
onBeforeUnmount(() => timers.forEach(clearTimeout));
const step = computed(() => currentStep(ARROWS_TUTORIAL, tutorial.value));
const target = computed(() => step.value?.target ?? null);
const highlight = computed(() => (target.value?.kind === 'item' ? target.value.id : null));
const spot = (id) => target.value?.kind === 'control' && target.value.id === id;
const arrowsLeft = computed(() => game.value.puzzle.arrows.length - game.value.removed.length);
function onTap(cell) {
    const current = game.value;
    const id = arrowAt(current.puzzle, current.removed, cell);
    if (id < 0)
        return;
    const offer = offerMove(ARROWS_TUTORIAL, tutorial.value, id, current);
    tutorial.value = offer.state;
    if (!offer.accept)
        return;
    const outcome = tapArrow(current.puzzle, current, id);
    if (outcome.kind === 'none')
        return;
    const next = { ...current, ...outcome.state };
    if (outcome.kind === 'exit') {
        const key = ++animationKey;
        leaving.value = [...leaving.value, { id, key }];
        later(() => (leaving.value = leaving.value.filter((entry) => entry.key !== key)), motionEnabled.value ? LEAVE_MS : 0);
    }
    else {
        const key = ++animationKey;
        bump.value = { arrow: id, blocker: outcome.blocker, key };
        later(() => {
            if (bump.value?.key === key)
                bump.value = null;
        }, 900);
    }
    game.value = next;
    tutorial.value = afterMove(ARROWS_TUTORIAL, tutorial.value, id, current, next);
    if (tutorial.value.done)
        markTutorialDone('arrows');
}
function onNext() {
    tutorial.value = nextStep(ARROWS_TUTORIAL, tutorial.value);
    if (tutorial.value.done)
        markTutorialDone('arrows');
}
function skip() {
    markTutorialDone('arrows');
    void returnTo(router, { name: 'arrows' });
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
    arrowsSettings: {},
    step: {},
    tutorial: {},
    ARROWS_TUTORIAL: {},
    router: {},
});
const __VLS_template = () => {
    const { game, arrowsSettings, step, tutorial, ARROWS_TUTORIAL, router } = __VLS_dotValueBindings();
    void {};
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('arrows.name') })),
        // @ts-ignore
        backTo: "/arrows",
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('arrows.name') })),
        backTo: "/arrows",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "puzzle-play" },
    });
    /** @type {__VLS_StyleScopedClasses['puzzle-play']} */ ;
    const __VLS_5 = GameBackdrop;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        game: "arrows",
    }));
    const __VLS_7 = __VLS_6({
        game: "arrows",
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
        ...{ class: ({ 'hud__item--spot': __VLS_unwrap(spot, {})[0]('lives') }) },
        'aria-label': (__VLS_unwrap(t, {})[0]('arrows.play.livesValue', { lives: game.value.lives, max: __VLS_unwrap(LIVES, {})[0] })),
    });
    /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud__item--spot']} */ ;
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
    const __VLS_10 = __VLS_tryAsConstant((__VLS_unwrap(LIVES, {})[0]));
    for (const [i] of __VLS_vFor(__VLS_nonNull(__VLS_10))) {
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
        [t, t, t, t, t, t, spot, game, game, LIVES, LIVES,];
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
    const __VLS_11 = ArrowsBoard;
    // @ts-ignore
    const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new {}({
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
        disabled: (step.value?.kind !== 'act'),
    }));
    const __VLS_13 = __VLS_12({
        ...{ 'onTap': {} },
        size: (game.value.puzzle.size),
        arrows: (game.value.puzzle.arrows),
        removed: (game.value.removed),
        leaving: (__VLS_unwrap(leaving, {})[0]),
        bump: (__VLS_unwrap(bump, {})[0]),
        highlight: (__VLS_unwrap(highlight, {})[0]),
        showBlockedPath: (arrowsSettings.value.showBlockedPath),
        disabled: (step.value?.kind !== 'act'),
    }, ...__VLS_functionalComponentArgsRest(__VLS_12));
    let __VLS_16;
    const __VLS_17 = {
        /** @type {typeof __VLS_16.tap} */
        onTap: (onTap),
    };
    void __VLS_17;
    var __VLS_14;
    var __VLS_15;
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
        total: (ARROWS_TUTORIAL.value.steps.length),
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
        total: (ARROWS_TUTORIAL.value.steps.length),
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
            return (router.value.replace({ name: 'arrows-play', query: { new: 'easy' } }));
            // @ts-ignore
            [t, t, t, t, t, game, game, game, arrowsLeft, leaving, bump, highlight, arrowsSettings, step, step, step, step, tutorial, tutorial, tutorial, tutorial, ARROWS_TUTORIAL, router,];
        },
    };
    void __VLS_26;
    const __VLS_27 = {
        /** @type {typeof __VLS_23.menu} */
        onMenu: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(returnTo, {})[0](router.value, { name: 'arrows' }));
            // @ts-ignore
            [router, returnTo,];
        },
    };
    void __VLS_27;
    var __VLS_21;
    var __VLS_22;
    if (__VLS_unwrap(spot, {})[0]('hint')) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "toolbar" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
        const __VLS_28 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_29 = __VLS_asFunctionalComponent1(__VLS_28, new {}({
            // @ts-ignore
            icon: "hint",
            // @ts-ignore
            ...{ class: "toolbar__spot" },
            // @ts-ignore
            tabindex: "-1",
        }));
        const __VLS_30 = __VLS_29({
            icon: "hint",
            ...{ class: "toolbar__spot" },
            tabindex: "-1",
        }, ...__VLS_functionalComponentArgsRest(__VLS_29));
        /** @type {__VLS_StyleScopedClasses['toolbar__spot']} */ ;
        var __VLS_31;
        const { default: __VLS_33 } = __VLS_nonNull(__VLS_31.slots);
        (__VLS_unwrap(t, {})[0]('common.hint'));
        // @ts-ignore
        [t, spot,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
