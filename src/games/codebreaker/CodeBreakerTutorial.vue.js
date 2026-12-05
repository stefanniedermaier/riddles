/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppButton from '@/components/AppButton.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { t } from '@/core/i18n';
import { returnTo } from '@/core/navigation';
import { randomSeed } from '@/core/rng';
import { showToast } from '@/core/toast';
import { afterMove, currentStep, markTutorialDone, nextStep, offerMove, startTutorial, } from '@/core/tutorial';
import CodeBreakerBoard from './CodeBreakerBoard.vue';
import { consistentGuess, isConsistent, isValidGuess, possibleCodes, score } from './logic/logic';
import { CODEBREAKER_TUTORIAL, finishIfSolved, isCracked, isRevealed, tutorialStart, } from './logic/tutorial';
import { PARAMS } from './logic/types';
/**
 * The Code Breaker tutorial (plan 28): the real board and scoring on a fixed code, guided step
 * by step by the coach. Entering colours is the row being filled; only a submitted guess is
 * checked by the script. Saves nothing – no game, no statistics, no time.
 */
const router = useRouter();
const game = ref(tutorialStart());
const tutorial = ref(startTutorial());
const params = PARAMS[game.value.puzzle.difficulty];
const current = ref(new Array(params.positions).fill(null));
const selectedSlot = ref(0);
const step = computed(() => currentStep(CODEBREAKER_TUTORIAL, tutorial.value));
const acting = computed(() => step.value?.kind === 'act' && !isCracked(game.value));
const target = computed(() => step.value?.target ?? null);
const spot = (id) => target.value?.kind === 'control' && target.value.id === id;
const mark = computed(() => ({
    secret: spot('secret'),
    entry: spot('entry'),
    dots: target.value?.kind === 'item' ? target.value.id : null,
}));
const guessesLeft = computed(() => Math.max(0, params.guesses - game.value.guesses.length));
const possible = computed(() => possibleCodes(game.value.puzzle, game.value.guesses));
const complete = computed(() => current.value.every((color) => color !== null));
/** The tutorial always warns about a guess that contradicts the dots (a setting in real games). */
const contradicts = computed(() => complete.value && !isConsistent(current.value, game.value.guesses, game.value.puzzle.code));
const coachText = computed(() => {
    const s = step.value;
    if (!s)
        return null;
    if (s.kind === 'act' && isRevealed(game.value) && !isCracked(game.value))
        return t('codebreaker.tutorial.revealed');
    const first = game.value.guesses[0];
    return t(s.text, first ? { ...score(game.value.puzzle.code, first) } : {});
});
onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
// --- Entering a guess (as in a real game) ----------------------------------------------
function pickColor(color) {
    if (!acting.value)
        return;
    const slot = selectedSlot.value ?? current.value.indexOf(null);
    if (slot < 0)
        return;
    current.value = current.value.map((c, i) => (i === slot ? color : c));
    const after = current.value.findIndex((c, i) => i > slot && c === null);
    const next = after >= 0 ? after : current.value.indexOf(null);
    selectedSlot.value = next >= 0 ? next : null;
}
function tapSlot(slot) {
    if (!acting.value)
        return;
    if (selectedSlot.value === slot && current.value[slot] !== null) {
        current.value = current.value.map((c, i) => (i === slot ? null : c));
    }
    selectedSlot.value = slot;
}
function clear() {
    current.value = current.value.map(() => null);
    selectedSlot.value = 0;
}
function clearLast() {
    let last = current.value.length - 1;
    while (last >= 0 && current.value[last] === null)
        last--;
    if (last < 0)
        return;
    current.value = current.value.map((c, i) => (i === last ? null : c));
    selectedSlot.value = last;
}
function submit() {
    if (!acting.value || !complete.value)
        return;
    if (!isValidGuess(current.value, game.value.puzzle.difficulty)) {
        showToast(t('codebreaker.play.repeatsNotAllowed'));
        return;
    }
    const guess = [...current.value];
    const before = game.value;
    const offer = offerMove(CODEBREAKER_TUTORIAL, tutorial.value, guess, before);
    tutorial.value = offer.state;
    if (!offer.accept)
        return;
    const next = { ...before, guesses: [...before.guesses, guess] };
    game.value = next;
    clear();
    tutorial.value = finishIfSolved(afterMove(CODEBREAKER_TUTORIAL, tutorial.value, guess, before, next), next);
    if (tutorial.value.done)
        markTutorialDone('codebreaker');
}
function onKeydown(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || !acting.value)
        return;
    const el = event.target;
    if (el?.closest('dialog, input, textarea'))
        return;
    const n = Number(event.key);
    if (Number.isInteger(n) && n >= 1 && n <= params.colors) {
        event.preventDefault();
        pickColor(n - 1);
    }
    else if (event.key === 'Backspace') {
        event.preventDefault();
        clearLast();
    }
    else if (event.key === 'Enter' && complete.value && !el?.closest('button')) {
        event.preventDefault();
        submit();
    }
}
/** The game's Hint: fills in a code that fits every dot so far (after the first guess). */
const canHint = computed(() => acting.value && game.value.guesses.length > 0);
function requestHint() {
    if (!canHint.value)
        return;
    current.value = consistentGuess(game.value.puzzle, game.value.guesses, randomSeed());
    selectedSlot.value = null;
    showToast(t('codebreaker.play.hintFilled'));
}
function onNext() {
    tutorial.value = nextStep(CODEBREAKER_TUTORIAL, tutorial.value);
    if (tutorial.value.done)
        markTutorialDone('codebreaker');
}
function skip() {
    markTutorialDone('codebreaker');
    void returnTo(router, { name: 'codebreaker' });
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
    acting: {},
    canHint: {},
    complete: {},
    tutorial: {},
    CODEBREAKER_TUTORIAL: {},
    step: {},
    router: {},
});
const __VLS_template = () => {
    const { game, acting, canHint, complete, tutorial, CODEBREAKER_TUTORIAL, step, router } = __VLS_dotValueBindings();
    void {};
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('codebreaker.name') })),
        // @ts-ignore
        backTo: "/codebreaker",
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('codebreaker.name') })),
        backTo: "/codebreaker",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "puzzle-play" },
    });
    /** @type {__VLS_StyleScopedClasses['puzzle-play']} */ ;
    const __VLS_5 = GameBackdrop;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        game: "codebreaker",
    }));
    const __VLS_7 = __VLS_6({
        game: "codebreaker",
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
    });
    /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "hud__label" },
    });
    /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
    (__VLS_unwrap(t, {})[0]('codebreaker.play.guessesLeft'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "hud__value" },
    });
    /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
    (__VLS_unwrap(guessesLeft, {})[0]);
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "hud__item" },
        ...{ class: ({ 'spot': __VLS_unwrap(spot, {})[0]('possible') }) },
    });
    /** @type {__VLS_StyleScopedClasses['hud__item']} */ ;
    /** @type {__VLS_StyleScopedClasses['spot']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "hud__label" },
    });
    /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
    (__VLS_unwrap(t, {})[0]('codebreaker.play.possible'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "hud__value" },
    });
    /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
    (__VLS_unwrap(possible, {})[0]);
    const __VLS_10 = CodeBreakerBoard;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        ...{ 'onTapSlot': {} },
        // @ts-ignore
        ...{ 'onPick': {} },
        // @ts-ignore
        params: (__VLS_unwrap(params, {})[0]),
        // @ts-ignore
        code: (game.value.puzzle.code),
        // @ts-ignore
        revealed: (__VLS_unwrap(isRevealed, {})[0](game.value)),
        // @ts-ignore
        guesses: (game.value.guesses),
        // @ts-ignore
        current: (__VLS_unwrap(current, {})[0]),
        // @ts-ignore
        selectedSlot: (__VLS_unwrap(selectedSlot, {})[0]),
        // @ts-ignore
        playing: (!__VLS_unwrap(isCracked, {})[0](game.value)),
        // @ts-ignore
        contradicts: (__VLS_unwrap(contradicts, {})[0]),
        // @ts-ignore
        mark: (__VLS_unwrap(mark, {})[0]),
    }));
    const __VLS_12 = __VLS_11({
        ...{ 'onTapSlot': {} },
        ...{ 'onPick': {} },
        params: (__VLS_unwrap(params, {})[0]),
        code: (game.value.puzzle.code),
        revealed: (__VLS_unwrap(isRevealed, {})[0](game.value)),
        guesses: (game.value.guesses),
        current: (__VLS_unwrap(current, {})[0]),
        selectedSlot: (__VLS_unwrap(selectedSlot, {})[0]),
        playing: (!__VLS_unwrap(isCracked, {})[0](game.value)),
        contradicts: (__VLS_unwrap(contradicts, {})[0]),
        mark: (__VLS_unwrap(mark, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    let __VLS_15;
    const __VLS_16 = {
        /** @type {typeof __VLS_15.tapSlot} */
        onTapSlot: (tapSlot),
    };
    void __VLS_16;
    const __VLS_17 = {
        /** @type {typeof __VLS_15.pick} */
        onPick: (pickColor),
    };
    void __VLS_17;
    var __VLS_13;
    var __VLS_14;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "toolbar" },
    });
    /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
    const __VLS_18 = AppButton;
    // @ts-ignore
    const __VLS_19 = __VLS_asFunctionalComponent1(__VLS_18, new {}({
        // @ts-ignore
        ...{ 'onClick': {} },
        // @ts-ignore
        ...{ class: "toolbar__icon" },
        // @ts-ignore
        icon: "eraser",
        // @ts-ignore
        disabled: (!acting.value),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('codebreaker.play.clear')),
    }));
    const __VLS_20 = __VLS_19({
        ...{ 'onClick': {} },
        ...{ class: "toolbar__icon" },
        icon: "eraser",
        disabled: (!acting.value),
        label: (__VLS_unwrap(t, {})[0]('codebreaker.play.clear')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_19));
    let __VLS_23;
    const __VLS_24 = {
        /** @type {typeof __VLS_23.click} */
        onClick: (clear),
    };
    void __VLS_24;
    /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
    var __VLS_21;
    var __VLS_22;
    const __VLS_25 = AppButton;
    // @ts-ignore
    const __VLS_26 = __VLS_asFunctionalComponent1(__VLS_25, new {}({
        // @ts-ignore
        ...{ 'onClick': {} },
        // @ts-ignore
        ...{ class: "toolbar__icon" },
        // @ts-ignore
        ...{ class: ({ 'spot': __VLS_unwrap(spot, {})[0]('hint') }) },
        // @ts-ignore
        icon: "hint",
        // @ts-ignore
        disabled: (!canHint.value),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('common.hint')),
    }));
    const __VLS_27 = __VLS_26({
        ...{ 'onClick': {} },
        ...{ class: "toolbar__icon" },
        ...{ class: ({ 'spot': __VLS_unwrap(spot, {})[0]('hint') }) },
        icon: "hint",
        disabled: (!canHint.value),
        label: (__VLS_unwrap(t, {})[0]('common.hint')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_26));
    let __VLS_30;
    const __VLS_31 = {
        /** @type {typeof __VLS_30.click} */
        onClick: (requestHint),
    };
    void __VLS_31;
    /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
    /** @type {__VLS_StyleScopedClasses['spot']} */ ;
    var __VLS_28;
    var __VLS_29;
    const __VLS_32 = AppButton || AppButton;
    // @ts-ignore
    const __VLS_33 = __VLS_asFunctionalComponent1(__VLS_32, new {}({
        // @ts-ignore
        ...{ 'onClick': {} },
        // @ts-ignore
        variant: "primary",
        // @ts-ignore
        icon: "check",
        // @ts-ignore
        disabled: (!acting.value || !complete.value),
    }));
    const __VLS_34 = __VLS_33({
        ...{ 'onClick': {} },
        variant: "primary",
        icon: "check",
        disabled: (!acting.value || !complete.value),
    }, ...__VLS_functionalComponentArgsRest(__VLS_33));
    let __VLS_37;
    const __VLS_38 = {
        /** @type {typeof __VLS_37.click} */
        onClick: (submit),
    };
    void __VLS_38;
    var __VLS_35;
    var __VLS_36;
    const { default: __VLS_39 } = __VLS_nonNull(__VLS_35.slots);
    (__VLS_unwrap(t, {})[0]('codebreaker.play.guess'));
    // @ts-ignore
    [t, t, t, t, t, t, t, t, t, guessesLeft, spot, spot, possible, params, game, game, game, game, isRevealed, current, selectedSlot, isCracked, contradicts, mark, acting, acting, canHint, complete,];
    const __VLS_40 = TutorialCoach;
    // @ts-ignore
    const __VLS_41 = __VLS_asFunctionalComponent1(__VLS_40, new {}({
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
        total: (CODEBREAKER_TUTORIAL.value.steps.length),
        // @ts-ignore
        text: (__VLS_unwrap(coachText, {})[0]),
        // @ts-ignore
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        // @ts-ignore
        praised: (tutorial.value.praised),
        // @ts-ignore
        canNext: (step.value?.kind === 'explain'),
        // @ts-ignore
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('difficulty.easy') })),
    }));
    const __VLS_42 = __VLS_41({
        ...{ 'onNext': {} },
        ...{ 'onSkip': {} },
        ...{ 'onPlay': {} },
        ...{ 'onMenu': {} },
        step: (tutorial.value.index + 1),
        total: (CODEBREAKER_TUTORIAL.value.steps.length),
        text: (__VLS_unwrap(coachText, {})[0]),
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        praised: (tutorial.value.praised),
        canNext: (step.value?.kind === 'explain'),
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0]('difficulty.easy') })),
    }, ...__VLS_functionalComponentArgsRest(__VLS_41));
    let __VLS_45;
    const __VLS_46 = {
        /** @type {typeof __VLS_45.next} */
        onNext: (onNext),
    };
    void __VLS_46;
    const __VLS_47 = {
        /** @type {typeof __VLS_45.skip} */
        onSkip: (skip),
    };
    void __VLS_47;
    const __VLS_48 = {
        /** @type {typeof __VLS_45.play} */
        onPlay: (...[$event]) => {
            void $event;
            return (router.value.replace({ name: 'codebreaker-play', query: { new: 'easy' } }));
            // @ts-ignore
            [t, t, t, tutorial, tutorial, tutorial, tutorial, CODEBREAKER_TUTORIAL, coachText, step, router,];
        },
    };
    void __VLS_48;
    const __VLS_49 = {
        /** @type {typeof __VLS_45.menu} */
        onMenu: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(returnTo, {})[0](router.value, { name: 'codebreaker' }));
            // @ts-ignore
            [router, returnTo,];
        },
    };
    void __VLS_49;
    var __VLS_43;
    var __VLS_44;
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
