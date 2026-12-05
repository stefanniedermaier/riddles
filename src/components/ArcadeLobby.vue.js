/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import ChoiceList from '@/components/ChoiceList.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import ContinueButton from '@/components/ContinueButton.vue';
import GameSettingsButton from '@/components/GameSettingsButton.vue';
import LobbyHero from '@/components/LobbyHero.vue';
import RulesCard from '@/components/RulesCard.vue';
import TutorialOffer from '@/components/TutorialOffer.vue';
import { useLobbyTutorial } from '@/components/useLobbyTutorial';
import ShareRecordsButton from '@/components/ShareRecordsButton.vue';
import { gameName, t } from '@/core/i18n';
import { useChallengeVariant } from '@/core/share';
import { getVariantStats } from '@/core/stats';
const { defineProps, defineSlots, withDefaults, } = {};
const __VLS_export = ((__VLS_props, __VLS_ctx, __VLS_exposed, __VLS_setup = (async () => {
    const props = withDefaults(defineProps(), { continueWith: undefined, played: false, tint: true, param: 'variant', replaceSaved: false });
    const __VLS_slots = defineSlots();
    void __VLS_slots;
    const router = useRouter();
    const challenge = useChallengeVariant();
    // Storage is not reactive; the lobby remounts on every visit, so reading once is enough.
    const saved = Object.fromEntries(props.variants.map((variant) => [variant, props.load(variant)]));
    /** Players who already played see the instructions below the list instead of above. */
    const hasPlayed = props.played || props.variants.some((variant) => getVariantStats(props.game, variant).started > 0 || saved[variant] !== null);
    const accent = `var(--game-${props.game})`;
    const { route: tutorial, pendingStart, beforeFirstGame, acceptOffer, declineOffer } = useLobbyTutorial(props.game, hasPlayed);
    const items = computed(() => props.variants.map((variant) => ({ id: variant, ...props.item(variant, saved[variant]) })));
    const resumable = computed(() => props.continueWith?.(saved) ?? null);
    function open(variant, fresh) {
        void router.push({
            name: `${props.game}-play`,
            params: props.param ? { [props.param]: variant } : {},
            query: fresh ? { new: '1' } : {},
        });
    }
    const pending = ref(null);
    function select(id) {
        const variant = id;
        if (!saved[variant])
            beforeFirstGame(() => open(variant, true));
        else if (props.replaceSaved)
            pending.value = variant;
        else
            open(variant, false);
    }
    function confirmReplace() {
        const variant = pending.value;
        pending.value = null;
        if (variant)
            open(variant, true);
    }
    const __VLS_defaults = { continueWith: undefined, played: false, tint: true, param: 'variant', replaceSaved: false };
    void __VLS_defaults;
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
    const __VLS_dotValueBindings = () => ({
        resumable: {},
        pending: {},
        pendingStart: {},
    });
    const __VLS_template = () => {
        const { resumable, pending, pendingStart } = __VLS_dotValueBindings();
        void {};
        const __VLS_1 = __VLS_asFunctionalSlot(__VLS_slots.backdrop);
        __VLS_1({});
        const __VLS_2 = AppBar || AppBar;
        // @ts-ignore
        const __VLS_3 = __VLS_asFunctionalComponent1(__VLS_2, new {}({
            // @ts-ignore
            title: (__VLS_unwrap(gameName, {})[0](__VLS_ctx.game)),
            // @ts-ignore
            backTo: "/",
        }));
        const __VLS_4 = __VLS_3({
            title: (__VLS_unwrap(gameName, {})[0](__VLS_ctx.game)),
            backTo: "/",
        }, ...__VLS_functionalComponentArgsRest(__VLS_3));
        var __VLS_5;
        const { default: __VLS_7 } = __VLS_nonNull(__VLS_5.slots);
        {
            const { actions: __VLS_8 } = __VLS_nonNull(__VLS_5.slots);
            const __VLS_9 = ShareRecordsButton;
            // @ts-ignore
            const __VLS_10 = __VLS_asFunctionalComponent1(__VLS_9, new {}({
                // @ts-ignore
                game: (__VLS_ctx.game),
            }));
            const __VLS_11 = __VLS_10({
                game: (__VLS_ctx.game),
            }, ...__VLS_functionalComponentArgsRest(__VLS_10));
            const __VLS_14 = GameSettingsButton;
            // @ts-ignore
            const __VLS_15 = __VLS_asFunctionalComponent1(__VLS_14, new {}({
                // @ts-ignore
                game: (__VLS_ctx.game),
            }));
            const __VLS_16 = __VLS_15({
                game: (__VLS_ctx.game),
            }, ...__VLS_functionalComponentArgsRest(__VLS_15));
            // @ts-ignore
            [gameName, game, game, game,];
        }
        // @ts-ignore
        [];
        __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
            ...{ class: "page lobby" },
            ...{ style: ({ '--lobby-accent': __VLS_unwrap(accent, {})[0] }) },
            ...{ class: ({ 'lobby--played': __VLS_unwrap(hasPlayed, {})[0] }) },
        });
        /** @type {__VLS_StyleScopedClasses['page']} */ ;
        /** @type {__VLS_StyleScopedClasses['lobby']} */ ;
        /** @type {__VLS_StyleScopedClasses['lobby--played']} */ ;
        const __VLS_19 = LobbyHero;
        // @ts-ignore
        const __VLS_20 = __VLS_asFunctionalComponent1(__VLS_19, new {}({
            // @ts-ignore
            game: (__VLS_ctx.game),
            // @ts-ignore
            tint: (__VLS_ctx.tint),
        }));
        const __VLS_21 = __VLS_20({
            game: (__VLS_ctx.game),
            tint: (__VLS_ctx.tint),
        }, ...__VLS_functionalComponentArgsRest(__VLS_20));
        const __VLS_24 = RulesCard || RulesCard;
        // @ts-ignore
        const __VLS_25 = __VLS_asFunctionalComponent1(__VLS_24, new {}({
            // @ts-ignore
            ...{ class: "intro" },
            // @ts-ignore
            title: (__VLS_unwrap(t, {})[0]('common.arcade.howToPlay')),
            // @ts-ignore
            accent: (__VLS_unwrap(accent, {})[0]),
            // @ts-ignore
            tutorial: (__VLS_unwrap(tutorial, {})[0]),
        }));
        const __VLS_26 = __VLS_25({
            ...{ class: "intro" },
            title: (__VLS_unwrap(t, {})[0]('common.arcade.howToPlay')),
            accent: (__VLS_unwrap(accent, {})[0]),
            tutorial: (__VLS_unwrap(tutorial, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_25));
        /** @type {__VLS_StyleScopedClasses['intro']} */ ;
        var __VLS_27;
        const { default: __VLS_29 } = __VLS_nonNull(__VLS_27.slots);
        const __VLS_31 = __VLS_asFunctionalSlot(__VLS_slots.rules);
        __VLS_31({});
        // @ts-ignore
        [game, accent, accent, hasPlayed, tint, t, tutorial,];
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "choices" },
        });
        /** @type {__VLS_StyleScopedClasses['choices']} */ ;
        if (resumable.value) {
            const __VLS_32 = ContinueButton;
            // @ts-ignore
            const __VLS_33 = __VLS_asFunctionalComponent1(__VLS_32, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                label: (resumable.value.label),
                // @ts-ignore
                detail: (resumable.value.detail),
            }));
            const __VLS_34 = __VLS_33({
                ...{ 'onClick': {} },
                label: (resumable.value.label),
                detail: (resumable.value.detail),
            }, ...__VLS_functionalComponentArgsRest(__VLS_33));
            let __VLS_37;
            const __VLS_38 = {
                /** @type {typeof __VLS_37.click} */
                onClick: (...[$event]) => {
                    void $event;
                    if (!(resumable.value))
                        throw 0;
                    return (open(resumable.value.variant, false));
                    // @ts-ignore
                    [resumable, resumable, resumable, resumable,];
                },
            };
            void __VLS_38;
            var __VLS_35;
            var __VLS_36;
        }
        const __VLS_39 = ChoiceList;
        // @ts-ignore
        const __VLS_40 = __VLS_asFunctionalComponent1(__VLS_39, new {}({
            // @ts-ignore
            ...{ 'onSelect': {} },
            // @ts-ignore
            items: (__VLS_unwrap(items, {})[0]),
            // @ts-ignore
            highlight: (__VLS_unwrap(challenge, {})[0]),
        }));
        const __VLS_41 = __VLS_40({
            ...{ 'onSelect': {} },
            items: (__VLS_unwrap(items, {})[0]),
            highlight: (__VLS_unwrap(challenge, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_40));
        let __VLS_44;
        const __VLS_45 = {
            /** @type {typeof __VLS_44.select} */
            onSelect: (select),
        };
        void __VLS_45;
        var __VLS_42;
        var __VLS_43;
        const __VLS_46 = ConfirmDialog;
        // @ts-ignore
        const __VLS_47 = __VLS_asFunctionalComponent1(__VLS_46, new {}({
            // @ts-ignore
            ...{ 'onConfirm': {} },
            // @ts-ignore
            ...{ 'onCancel': {} },
            // @ts-ignore
            open: (pending.value !== null),
            // @ts-ignore
            title: (__VLS_unwrap(t, {})[0]('common.confirmNewTitle')),
            // @ts-ignore
            message: (__VLS_unwrap(t, {})[0]('common.confirmNew')),
            // @ts-ignore
            confirmLabel: (__VLS_unwrap(t, {})[0]('common.start')),
        }));
        const __VLS_48 = __VLS_47({
            ...{ 'onConfirm': {} },
            ...{ 'onCancel': {} },
            open: (pending.value !== null),
            title: (__VLS_unwrap(t, {})[0]('common.confirmNewTitle')),
            message: (__VLS_unwrap(t, {})[0]('common.confirmNew')),
            confirmLabel: (__VLS_unwrap(t, {})[0]('common.start')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_47));
        let __VLS_51;
        const __VLS_52 = {
            /** @type {typeof __VLS_51.confirm} */
            onConfirm: (confirmReplace),
        };
        void __VLS_52;
        const __VLS_53 = {
            /** @type {typeof __VLS_51.cancel} */
            onCancel: (...[$event]) => {
                void $event;
                return (pending.value = null);
                // @ts-ignore
                [t, t, t, items, challenge, pending, pending,];
            },
        };
        void __VLS_53;
        var __VLS_49;
        var __VLS_50;
        const __VLS_54 = TutorialOffer;
        // @ts-ignore
        const __VLS_55 = __VLS_asFunctionalComponent1(__VLS_54, new {}({
            // @ts-ignore
            ...{ 'onStart': {} },
            // @ts-ignore
            ...{ 'onSkip': {} },
            // @ts-ignore
            open: (pendingStart.value !== null),
            // @ts-ignore
            game: (__VLS_ctx.game),
        }));
        const __VLS_56 = __VLS_55({
            ...{ 'onStart': {} },
            ...{ 'onSkip': {} },
            open: (pendingStart.value !== null),
            game: (__VLS_ctx.game),
        }, ...__VLS_functionalComponentArgsRest(__VLS_55));
        let __VLS_59;
        const __VLS_60 = {
            /** @type {typeof __VLS_59.start} */
            onStart: (__VLS_unwrap(acceptOffer, {})[0]),
        };
        void __VLS_60;
        const __VLS_61 = {
            /** @type {typeof __VLS_59.skip} */
            onSkip: (__VLS_unwrap(declineOffer, {})[0]),
        };
        void __VLS_61;
        var __VLS_57;
        var __VLS_58;
        // @ts-ignore
        [game, pendingStart, acceptOffer, declineOffer,];
        return {};
    };
    void [__VLS_template];
    return {};
})()) => ({}));
export default {};
