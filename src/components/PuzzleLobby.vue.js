/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import ChoiceList from '@/components/ChoiceList.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import ContinueButton from '@/components/ContinueButton.vue';
import GameSettingsButton from '@/components/GameSettingsButton.vue';
import ShareRecordsButton from '@/components/ShareRecordsButton.vue';
import LobbyHero from '@/components/LobbyHero.vue';
import RulesCard from '@/components/RulesCard.vue';
import TutorialOffer from '@/components/TutorialOffer.vue';
import { useLobbyTutorial } from '@/components/useLobbyTutorial';
import { formatDuration } from '@/core/format';
import { gameName, t } from '@/core/i18n';
import { useChallengeVariant } from '@/core/share';
import { getStats, getVariantStats } from '@/core/stats';
const { defineProps, defineSlots, withDefaults, } = {};
const __VLS_export = ((__VLS_props, __VLS_ctx, __VLS_exposed, __VLS_setup = (async () => {
    const props = withDefaults(defineProps(), { bestMeta: true, statsVariant: undefined, playQuery: undefined, highlight: undefined, warm: undefined });
    const __VLS_slots = defineSlots();
    void __VLS_slots;
    const router = useRouter();
    const challenge = useChallengeVariant();
    const highlighted = computed(() => props.highlight ?? challenge.value);
    const saved = computed(() => props.save.load());
    /** First-time players see the rules first; afterwards they move below the menu. */
    const hasPlayed = saved.value !== null || Object.values(getStats(props.game)).some((s) => s.started > 0);
    const { route: tutorial, pendingStart, beforeFirstGame, acceptOffer, declineOffer } = useLobbyTutorial(props.game, hasPlayed);
    const accent = `var(--game-${props.game})`;
    const name = computed(() => gameName(props.game));
    const rulesTitle = computed(() => t(`${props.game}.rules.title`));
    const continueLabel = computed(() => (saved.value ? props.savedLabel(saved.value) : ''));
    const items = computed(() => props.variants.map((variant) => {
        const best = getVariantStats(props.game, props.statsVariant?.(variant) ?? variant).bestTimeMs;
        return {
            id: variant,
            label: t(`difficulty.${variant}`),
            detail: props.variantDetail(variant, best),
            meta: props.bestMeta && best !== undefined ? `${t('common.best')} ${formatDuration(best)}` : undefined,
        };
    }));
    const pending = ref(null);
    function start(variant) {
        pending.value = null;
        void router.push({ name: `${props.game}-play`, query: { ...props.playQuery, new: variant } });
    }
    function onSelect(id) {
        const variant = id;
        if (saved.value)
            pending.value = variant;
        else
            beforeFirstGame(() => start(variant));
    }
    function resume() {
        void router.push({ name: `${props.game}-play`, query: { ...props.playQuery } });
    }
    onMounted(() => props.warm?.());
    const __VLS_defaults = { bestMeta: true, statsVariant: undefined, playQuery: undefined, highlight: undefined, warm: undefined };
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
    void {};
    const __VLS_dotValueBindings = () => ({
        hasPlayed: {},
        saved: {},
        pending: {},
        pendingStart: {},
    });
    const __VLS_template = () => {
        const { hasPlayed, saved, pending, pendingStart } = __VLS_dotValueBindings();
        void {};
        const __VLS_0 = AppBar || AppBar;
        // @ts-ignore
        const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
            // @ts-ignore
            title: (__VLS_unwrap(name, {})[0]),
            // @ts-ignore
            backTo: "/",
        }));
        const __VLS_2 = __VLS_1({
            title: (__VLS_unwrap(name, {})[0]),
            backTo: "/",
        }, ...__VLS_functionalComponentArgsRest(__VLS_1));
        var __VLS_3;
        const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
        {
            const { actions: __VLS_6 } = __VLS_nonNull(__VLS_3.slots);
            const __VLS_7 = ShareRecordsButton;
            // @ts-ignore
            const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new {}({
                // @ts-ignore
                game: (__VLS_ctx.game),
            }));
            const __VLS_9 = __VLS_8({
                game: (__VLS_ctx.game),
            }, ...__VLS_functionalComponentArgsRest(__VLS_8));
            const __VLS_12 = GameSettingsButton;
            // @ts-ignore
            const __VLS_13 = __VLS_asFunctionalComponent1(__VLS_12, new {}({
                // @ts-ignore
                game: (__VLS_ctx.game),
            }));
            const __VLS_14 = __VLS_13({
                game: (__VLS_ctx.game),
            }, ...__VLS_functionalComponentArgsRest(__VLS_13));
            // @ts-ignore
            [name, game, game,];
        }
        // @ts-ignore
        [];
        __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
            ...{ class: "page lobby" },
            ...{ style: ({ '--lobby-accent': __VLS_unwrap(accent, {})[0] }) },
        });
        /** @type {__VLS_StyleScopedClasses['page']} */ ;
        /** @type {__VLS_StyleScopedClasses['lobby']} */ ;
        const __VLS_17 = LobbyHero;
        // @ts-ignore
        const __VLS_18 = __VLS_asFunctionalComponent1(__VLS_17, new {}({
            // @ts-ignore
            game: (__VLS_ctx.game),
        }));
        const __VLS_19 = __VLS_18({
            game: (__VLS_ctx.game),
        }, ...__VLS_functionalComponentArgsRest(__VLS_18));
        if (!hasPlayed.value) {
            const __VLS_22 = RulesCard || RulesCard;
            // @ts-ignore
            const __VLS_23 = __VLS_asFunctionalComponent1(__VLS_22, new {}({
                // @ts-ignore
                title: (__VLS_unwrap(rulesTitle, {})[0]),
                // @ts-ignore
                accent: (__VLS_unwrap(accent, {})[0]),
                // @ts-ignore
                tutorial: (__VLS_unwrap(tutorial, {})[0]),
            }));
            const __VLS_24 = __VLS_23({
                title: (__VLS_unwrap(rulesTitle, {})[0]),
                accent: (__VLS_unwrap(accent, {})[0]),
                tutorial: (__VLS_unwrap(tutorial, {})[0]),
            }, ...__VLS_functionalComponentArgsRest(__VLS_23));
            var __VLS_25;
            const { default: __VLS_27 } = __VLS_nonNull(__VLS_25.slots);
            const __VLS_29 = __VLS_asFunctionalSlot(__VLS_slots.rules);
            __VLS_29({});
            // @ts-ignore
            [game, accent, accent, hasPlayed, rulesTitle, tutorial,];
        }
        const __VLS_31 = __VLS_asFunctionalSlot(__VLS_slots.continue);
        __VLS_31({});
        if (saved.value) {
            const __VLS_32 = ContinueButton;
            // @ts-ignore
            const __VLS_33 = __VLS_asFunctionalComponent1(__VLS_32, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                detail: (__VLS_unwrap(continueLabel, {})[0]),
            }));
            const __VLS_34 = __VLS_33({
                ...{ 'onClick': {} },
                detail: (__VLS_unwrap(continueLabel, {})[0]),
            }, ...__VLS_functionalComponentArgsRest(__VLS_33));
            let __VLS_37;
            const __VLS_38 = {
                /** @type {typeof __VLS_37.click} */
                onClick: (resume),
            };
            void __VLS_38;
            var __VLS_35;
            var __VLS_36;
        }
        if (__VLS_ctx.$slots.header) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "lobby__header" },
            });
            /** @type {__VLS_StyleScopedClasses['lobby__header']} */ ;
            const __VLS_40 = __VLS_asFunctionalSlot(__VLS_slots.header);
            __VLS_40({});
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
            ...{ class: "section-title" },
        });
        /** @type {__VLS_StyleScopedClasses['section-title']} */ ;
        (__VLS_unwrap(t, {})[0]('common.newGame'));
        const __VLS_41 = ChoiceList;
        // @ts-ignore
        const __VLS_42 = __VLS_asFunctionalComponent1(__VLS_41, new {}({
            // @ts-ignore
            ...{ 'onSelect': {} },
            // @ts-ignore
            items: (__VLS_unwrap(items, {})[0]),
            // @ts-ignore
            highlight: (__VLS_unwrap(highlighted, {})[0]),
        }));
        const __VLS_43 = __VLS_42({
            ...{ 'onSelect': {} },
            items: (__VLS_unwrap(items, {})[0]),
            highlight: (__VLS_unwrap(highlighted, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_42));
        let __VLS_46;
        const __VLS_47 = {
            /** @type {typeof __VLS_46.select} */
            onSelect: (onSelect),
        };
        void __VLS_47;
        var __VLS_44;
        var __VLS_45;
        if (hasPlayed.value) {
            const __VLS_48 = RulesCard || RulesCard;
            // @ts-ignore
            const __VLS_49 = __VLS_asFunctionalComponent1(__VLS_48, new {}({
                // @ts-ignore
                ...{ class: "rules--bottom" },
                // @ts-ignore
                title: (__VLS_unwrap(rulesTitle, {})[0]),
                // @ts-ignore
                accent: (__VLS_unwrap(accent, {})[0]),
                // @ts-ignore
                tutorial: (__VLS_unwrap(tutorial, {})[0]),
            }));
            const __VLS_50 = __VLS_49({
                ...{ class: "rules--bottom" },
                title: (__VLS_unwrap(rulesTitle, {})[0]),
                accent: (__VLS_unwrap(accent, {})[0]),
                tutorial: (__VLS_unwrap(tutorial, {})[0]),
            }, ...__VLS_functionalComponentArgsRest(__VLS_49));
            /** @type {__VLS_StyleScopedClasses['rules--bottom']} */ ;
            var __VLS_51;
            const { default: __VLS_53 } = __VLS_nonNull(__VLS_51.slots);
            const __VLS_55 = __VLS_asFunctionalSlot(__VLS_slots.rules);
            __VLS_55({});
            // @ts-ignore
            [accent, hasPlayed, rulesTitle, tutorial, saved, continueLabel, $slots, t, items, highlighted,];
        }
        const __VLS_56 = ConfirmDialog;
        // @ts-ignore
        const __VLS_57 = __VLS_asFunctionalComponent1(__VLS_56, new {}({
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
        const __VLS_58 = __VLS_57({
            ...{ 'onConfirm': {} },
            ...{ 'onCancel': {} },
            open: (pending.value !== null),
            title: (__VLS_unwrap(t, {})[0]('common.confirmNewTitle')),
            message: (__VLS_unwrap(t, {})[0]('common.confirmNew')),
            confirmLabel: (__VLS_unwrap(t, {})[0]('common.start')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_57));
        let __VLS_61;
        const __VLS_62 = {
            /** @type {typeof __VLS_61.confirm} */
            onConfirm: (...[$event]) => {
                void $event;
                return (pending.value && start(pending.value));
                // @ts-ignore
                [t, t, t, pending, pending, pending,];
            },
        };
        void __VLS_62;
        const __VLS_63 = {
            /** @type {typeof __VLS_61.cancel} */
            onCancel: (...[$event]) => {
                void $event;
                return (pending.value = null);
                // @ts-ignore
                [pending,];
            },
        };
        void __VLS_63;
        var __VLS_59;
        var __VLS_60;
        const __VLS_64 = TutorialOffer;
        // @ts-ignore
        const __VLS_65 = __VLS_asFunctionalComponent1(__VLS_64, new {}({
            // @ts-ignore
            ...{ 'onStart': {} },
            // @ts-ignore
            ...{ 'onSkip': {} },
            // @ts-ignore
            open: (pendingStart.value !== null),
            // @ts-ignore
            game: (__VLS_ctx.game),
        }));
        const __VLS_66 = __VLS_65({
            ...{ 'onStart': {} },
            ...{ 'onSkip': {} },
            open: (pendingStart.value !== null),
            game: (__VLS_ctx.game),
        }, ...__VLS_functionalComponentArgsRest(__VLS_65));
        let __VLS_69;
        const __VLS_70 = {
            /** @type {typeof __VLS_69.start} */
            onStart: (__VLS_unwrap(acceptOffer, {})[0]),
        };
        void __VLS_70;
        const __VLS_71 = {
            /** @type {typeof __VLS_69.skip} */
            onSkip: (__VLS_unwrap(declineOffer, {})[0]),
        };
        void __VLS_71;
        var __VLS_67;
        var __VLS_68;
        // @ts-ignore
        [game, pendingStart, acceptOffer, declineOffer,];
        return {};
    };
    void [__VLS_template];
    return {};
})()) => ({}));
export default {};
