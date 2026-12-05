/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppButton from '@/components/AppButton.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { gameName, t } from '@/core/i18n';
import { returnTo } from '@/core/navigation';
import { motionEnabled } from '@/core/theme';
import { afterMove, currentStep, markTutorialDone, nextStep, offerMove, startTutorial, } from '@/core/tutorial';
import CardTable from './CardTable.vue';
const { defineProps, } = {};
const __VLS_export = ((__VLS_props, __VLS_ctx, __VLS_exposed, __VLS_setup = (async () => {
    const props = defineProps();
    const router = useRouter();
    const state = shallowRef(props.start());
    const tutorial = ref(startTutorial());
    const step = computed(() => currentStep(props.script, tutorial.value));
    const piles = computed(() => props.game.layout(state.value, false));
    const deck = computed(() => props.game.deck(props.playVariant));
    const target = computed(() => (step.value?.target?.kind === 'piles' ? step.value.target : null));
    function finish() {
        if (tutorial.value.done)
            markTutorialDone(props.game.id);
    }
    function play(move) {
        const before = state.value;
        const offer = offerMove(props.script, tutorial.value, move, before);
        tutorial.value = offer.state;
        if (!offer.accept)
            return;
        const applied = props.game.rules.apply(before, move);
        if (!applied)
            return;
        state.value = applied.state;
        tutorial.value = afterMove(props.script, tutorial.value, move, before, applied.state);
        finish();
    }
    /** The move the current step expects from a tap on this card, if it can make it. */
    function expectedFrom(pile, index) {
        const current = step.value;
        if (current?.kind !== 'act')
            return null;
        for (const to of piles.value.map((p) => p.id)) {
            const move = props.game.dropMove(state.value, pile, index, to);
            if (move && current.expects(move, state.value))
                return move;
        }
        const tap = props.game.tapMove(state.value, pile, index);
        return tap && current.expects(tap, state.value) ? tap : null;
    }
    function onTap(pile, index) {
        const move = expectedFrom(pile, index) ?? props.game.tapMove(state.value, pile, index);
        if (move)
            play(move);
    }
    function onDrop(from, index, to) {
        const move = props.game.dropMove(state.value, from, index, to);
        if (move)
            play(move);
    }
    /** All cards uncovered: the game's own *Finish* plays the rest onto the foundations. */
    const finishMoves = computed(() => step.value?.kind === 'act' && props.game.autoFinish ? props.game.autoFinish(state.value) : null);
    let finishTimer;
    function autoFinish() {
        const moves = finishMoves.value;
        if (!moves)
            return;
        const next = (i) => {
            if (i >= moves.length || step.value?.kind !== 'act')
                return;
            play(moves[i]);
            finishTimer = setTimeout(() => next(i + 1), motionEnabled.value ? 110 : 0);
        };
        next(0);
    }
    onBeforeUnmount(() => clearTimeout(finishTimer));
    function onNext() {
        tutorial.value = nextStep(props.script, tutorial.value);
        finish();
    }
    function skip() {
        markTutorialDone(props.game.id);
        void returnTo(router, { name: props.game.id });
    }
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
    const __VLS_dotValueBindings = () => ({
        step: {},
        target: {},
        finishMoves: {},
        tutorial: {},
        router: {},
    });
    const __VLS_template = () => {
        const { step, target, finishMoves, tutorial, router } = __VLS_dotValueBindings();
        void {};
        /** @type {__VLS_StyleScopedClasses['play']} */ ;
        const __VLS_0 = AppBar;
        // @ts-ignore
        const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
            // @ts-ignore
            title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(gameName, {})[0](__VLS_ctx.game.id) })),
            // @ts-ignore
            backTo: ({ name: __VLS_ctx.game.id }),
        }));
        const __VLS_2 = __VLS_1({
            title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(gameName, {})[0](__VLS_ctx.game.id) })),
            backTo: ({ name: __VLS_ctx.game.id }),
        }, ...__VLS_functionalComponentArgsRest(__VLS_1));
        __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
            ...{ class: "play" },
            ...{ style: ({ '--card-back': `var(--game-${__VLS_ctx.game.id})`, '--game-text': `var(--game-${__VLS_ctx.game.id})` }) },
        });
        /** @type {__VLS_StyleScopedClasses['play']} */ ;
        const __VLS_5 = GameBackdrop;
        // @ts-ignore
        const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
            // @ts-ignore
            game: (__VLS_ctx.game.id),
        }));
        const __VLS_7 = __VLS_6({
            game: (__VLS_ctx.game.id),
        }, ...__VLS_functionalComponentArgsRest(__VLS_6));
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "table-area" },
        });
        /** @type {__VLS_StyleScopedClasses['table-area']} */ ;
        const __VLS_10 = CardTable;
        // @ts-ignore
        const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
            // @ts-ignore
            ...{ 'onTap': {} },
            // @ts-ignore
            ...{ 'onDrop': {} },
            // @ts-ignore
            piles: (__VLS_unwrap(piles, {})[0]),
            // @ts-ignore
            deck: (__VLS_unwrap(deck, {})[0]),
            // @ts-ignore
            columns: (__VLS_ctx.game.columns),
            // @ts-ignore
            canPick: ((pile, index) => step.value?.kind === 'act' && __VLS_ctx.game.canPick(__VLS_unwrap(state, {})[0], pile, index)),
            // @ts-ignore
            hint: (target.value?.ids ?? null),
            // @ts-ignore
            hintMoved: (target.value?.moved ?? null),
            // @ts-ignore
            disabled: (step.value?.kind !== 'act'),
        }));
        const __VLS_12 = __VLS_11({
            ...{ 'onTap': {} },
            ...{ 'onDrop': {} },
            piles: (__VLS_unwrap(piles, {})[0]),
            deck: (__VLS_unwrap(deck, {})[0]),
            columns: (__VLS_ctx.game.columns),
            canPick: ((pile, index) => step.value?.kind === 'act' && __VLS_ctx.game.canPick(__VLS_unwrap(state, {})[0], pile, index)),
            hint: (target.value?.ids ?? null),
            hintMoved: (target.value?.moved ?? null),
            disabled: (step.value?.kind !== 'act'),
        }, ...__VLS_functionalComponentArgsRest(__VLS_11));
        let __VLS_15;
        const __VLS_16 = {
            /** @type {typeof __VLS_15.tap} */
            onTap: (onTap),
        };
        void __VLS_16;
        const __VLS_17 = {
            /** @type {typeof __VLS_15.drop} */
            onDrop: (onDrop),
        };
        void __VLS_17;
        var __VLS_13;
        var __VLS_14;
        if (finishMoves.value) {
            const __VLS_18 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_19 = __VLS_asFunctionalComponent1(__VLS_18, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                ...{ class: "finish" },
                // @ts-ignore
                variant: "primary",
                // @ts-ignore
                icon: "check",
            }));
            const __VLS_20 = __VLS_19({
                ...{ 'onClick': {} },
                ...{ class: "finish" },
                variant: "primary",
                icon: "check",
            }, ...__VLS_functionalComponentArgsRest(__VLS_19));
            let __VLS_23;
            const __VLS_24 = {
                /** @type {typeof __VLS_23.click} */
                onClick: (autoFinish),
            };
            void __VLS_24;
            /** @type {__VLS_StyleScopedClasses['finish']} */ ;
            var __VLS_21;
            var __VLS_22;
            const { default: __VLS_25 } = __VLS_nonNull(__VLS_21.slots);
            (__VLS_unwrap(t, {})[0]('cards.play.autoFinish'));
            // @ts-ignore
            [t, t, gameName, game, game, game, game, game, game, game, piles, deck, step, step, state, target, target, finishMoves,];
        }
        const __VLS_26 = TutorialCoach;
        // @ts-ignore
        const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new {}({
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
            total: (__VLS_ctx.script.steps.length),
            // @ts-ignore
            text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
            // @ts-ignore
            nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
            // @ts-ignore
            praised: (tutorial.value.praised),
            // @ts-ignore
            canNext: (step.value?.kind === 'explain'),
            // @ts-ignore
            playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_ctx.game.variantLabel(__VLS_ctx.playVariant) })),
        }));
        const __VLS_28 = __VLS_27({
            ...{ 'onNext': {} },
            ...{ 'onSkip': {} },
            ...{ 'onPlay': {} },
            ...{ 'onMenu': {} },
            step: (tutorial.value.index + 1),
            total: (__VLS_ctx.script.steps.length),
            text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
            nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
            praised: (tutorial.value.praised),
            canNext: (step.value?.kind === 'explain'),
            playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_ctx.game.variantLabel(__VLS_ctx.playVariant) })),
        }, ...__VLS_functionalComponentArgsRest(__VLS_27));
        let __VLS_31;
        const __VLS_32 = {
            /** @type {typeof __VLS_31.next} */
            onNext: (onNext),
        };
        void __VLS_32;
        const __VLS_33 = {
            /** @type {typeof __VLS_31.skip} */
            onSkip: (skip),
        };
        void __VLS_33;
        const __VLS_34 = {
            /** @type {typeof __VLS_31.play} */
            onPlay: (...[$event]) => {
                void $event;
                return (router.value.replace({ name: `${__VLS_ctx.game.id}-play`, query: { new: __VLS_ctx.playVariant } }));
                // @ts-ignore
                [t, t, t, game, game, step, step, step, tutorial, tutorial, tutorial, tutorial, script, playVariant, playVariant, router,];
            },
        };
        void __VLS_34;
        const __VLS_35 = {
            /** @type {typeof __VLS_31.menu} */
            onMenu: (...[$event]) => {
                void $event;
                return (__VLS_unwrap(returnTo, {})[0](router.value, { name: __VLS_ctx.game.id }));
                // @ts-ignore
                [game, router, returnTo,];
            },
        };
        void __VLS_35;
        var __VLS_29;
        var __VLS_30;
        // @ts-ignore
        [];
        return {};
    };
    void [__VLS_template];
    return {};
})()) => ({}));
export default {};
