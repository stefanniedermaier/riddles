/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import LobbyHero from '@/components/LobbyHero.vue';
import ContinueButton from '@/components/ContinueButton.vue';
import ChoiceList from '@/components/ChoiceList.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import GameSettingsButton from '@/components/GameSettingsButton.vue';
import ShareRecordsButton from '@/components/ShareRecordsButton.vue';
import RulesCard from '@/components/RulesCard.vue';
import TutorialOffer from '@/components/TutorialOffer.vue';
import { useLobbyTutorial } from '@/components/useLobbyTutorial';
import { formatDuration, formatNumber } from '@/core/format';
import { gameName, t } from '@/core/i18n';
import { useChallengeVariant } from '@/core/share';
import { getStats, getVariantStats } from '@/core/stats';
import { cardSaveKey } from '@/core/cards/game';
import { has } from '@/core/storage';
const { defineProps, } = {};
const __VLS_export = ((__VLS_props, __VLS_ctx, __VLS_exposed, __VLS_setup = (async () => {
    const props = defineProps();
    const router = useRouter();
    const challenge = useChallengeVariant();
    const hasSave = has(cardSaveKey(props.game.id));
    const hasPlayed = hasSave || Object.values(getStats(props.game.id)).some((s) => s.started > 0);
    const points = computed(() => props.game.settings.value.scoring === 'points');
    const items = computed(() => props.game.rules.variants.map((variant) => {
        const stats = getVariantStats(props.game.id, variant);
        const best = points.value
            ? stats.bestScore !== undefined
                ? `${t('stats.bestScore')} ${formatNumber(stats.bestScore)}`
                : undefined
            : stats.bestTimeMs !== undefined
                ? `${t('common.best')} ${formatDuration(stats.bestTimeMs)}`
                : undefined;
        return {
            id: variant,
            label: props.game.variantLabel(variant),
            detail: stats.finished ? t('cards.lobby.won', { n: stats.finished }) : undefined,
            meta: best,
        };
    }));
    const pending = ref(null);
    const { route: tutorial, pendingStart, beforeFirstGame, acceptOffer, declineOffer } = useLobbyTutorial(props.game.id, hasPlayed);
    function start(variant) {
        void router.push({ name: `${props.game.id}-play`, query: { new: variant } });
    }
    function onSelect(id) {
        if (hasSave)
            pending.value = id;
        else
            beforeFirstGame(() => start(id));
    }
    onMounted(() => props.game.warm?.());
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
    const __VLS_dotValueBindings = () => ({
        hasPlayed: {},
        hasSave: {},
        router: {},
        pending: {},
        pendingStart: {},
    });
    const __VLS_template = () => {
        const { hasPlayed, hasSave, router, pending, pendingStart } = __VLS_dotValueBindings();
        void {};
        const __VLS_0 = AppBar || AppBar;
        // @ts-ignore
        const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
            // @ts-ignore
            title: (__VLS_unwrap(gameName, {})[0](__VLS_ctx.game.id)),
            // @ts-ignore
            backTo: "/",
        }));
        const __VLS_2 = __VLS_1({
            title: (__VLS_unwrap(gameName, {})[0](__VLS_ctx.game.id)),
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
                game: (__VLS_ctx.game.id),
            }));
            const __VLS_9 = __VLS_8({
                game: (__VLS_ctx.game.id),
            }, ...__VLS_functionalComponentArgsRest(__VLS_8));
            const __VLS_12 = GameSettingsButton;
            // @ts-ignore
            const __VLS_13 = __VLS_asFunctionalComponent1(__VLS_12, new {}({
                // @ts-ignore
                game: (__VLS_ctx.game.id),
            }));
            const __VLS_14 = __VLS_13({
                game: (__VLS_ctx.game.id),
            }, ...__VLS_functionalComponentArgsRest(__VLS_13));
            // @ts-ignore
            [gameName, game, game, game,];
        }
        // @ts-ignore
        [];
        __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
            ...{ class: "page lobby" },
            ...{ style: ({ '--lobby-accent': 'var(--game-' + __VLS_ctx.game.id + ')' }) },
        });
        /** @type {__VLS_StyleScopedClasses['page']} */ ;
        /** @type {__VLS_StyleScopedClasses['lobby']} */ ;
        const __VLS_17 = LobbyHero;
        // @ts-ignore
        const __VLS_18 = __VLS_asFunctionalComponent1(__VLS_17, new {}({
            // @ts-ignore
            game: (__VLS_ctx.game.id),
        }));
        const __VLS_19 = __VLS_18({
            game: (__VLS_ctx.game.id),
        }, ...__VLS_functionalComponentArgsRest(__VLS_18));
        if (!hasPlayed.value) {
            const __VLS_22 = RulesCard || RulesCard;
            // @ts-ignore
            const __VLS_23 = __VLS_asFunctionalComponent1(__VLS_22, new {}({
                // @ts-ignore
                title: (__VLS_unwrap(t, {})[0]('cards.play.rules')),
                // @ts-ignore
                accent: (`var(--game-${__VLS_ctx.game.id})`),
                // @ts-ignore
                tutorial: (__VLS_unwrap(tutorial, {})[0]),
            }));
            const __VLS_24 = __VLS_23({
                title: (__VLS_unwrap(t, {})[0]('cards.play.rules')),
                accent: (`var(--game-${__VLS_ctx.game.id})`),
                tutorial: (__VLS_unwrap(tutorial, {})[0]),
            }, ...__VLS_functionalComponentArgsRest(__VLS_23));
            var __VLS_25;
            const { default: __VLS_27 } = __VLS_nonNull(__VLS_25.slots);
            __VLS_asFunctionalElement1(__VLS_intrinsics.ul, __VLS_intrinsics.ul)({
                ...{ class: "rules" },
            });
            /** @type {__VLS_StyleScopedClasses['rules']} */ ;
            const __VLS_28 = __VLS_tryAsConstant((__VLS_ctx.game.rulesKeys));
            for (const [key] of __VLS_vFor(__VLS_nonNull(__VLS_28))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
                    key: (key),
                });
                (__VLS_unwrap(t, {})[0](key));
                // @ts-ignore
                [game, game, game, game, hasPlayed, t, t, tutorial,];
            }
            // @ts-ignore
            [];
        }
        if (hasSave.value) {
            const __VLS_29 = ContinueButton;
            // @ts-ignore
            const __VLS_30 = __VLS_asFunctionalComponent1(__VLS_29, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
            }));
            const __VLS_31 = __VLS_30({
                ...{ 'onClick': {} },
            }, ...__VLS_functionalComponentArgsRest(__VLS_30));
            let __VLS_34;
            const __VLS_35 = {
                /** @type {typeof __VLS_34.click} */
                onClick: (...[$event]) => {
                    void $event;
                    if (!(hasSave.value))
                        throw 0;
                    return (router.value.push({ name: `${__VLS_ctx.game.id}-play` }));
                    // @ts-ignore
                    [game, hasSave, router,];
                },
            };
            void __VLS_35;
            var __VLS_32;
            var __VLS_33;
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
            ...{ class: "section-title" },
        });
        /** @type {__VLS_StyleScopedClasses['section-title']} */ ;
        (__VLS_unwrap(t, {})[0]('common.newGame'));
        const __VLS_36 = ChoiceList;
        // @ts-ignore
        const __VLS_37 = __VLS_asFunctionalComponent1(__VLS_36, new {}({
            // @ts-ignore
            ...{ 'onSelect': {} },
            // @ts-ignore
            items: (__VLS_unwrap(items, {})[0]),
            // @ts-ignore
            highlight: (__VLS_unwrap(challenge, {})[0]),
        }));
        const __VLS_38 = __VLS_37({
            ...{ 'onSelect': {} },
            items: (__VLS_unwrap(items, {})[0]),
            highlight: (__VLS_unwrap(challenge, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_37));
        let __VLS_41;
        const __VLS_42 = {
            /** @type {typeof __VLS_41.select} */
            onSelect: (onSelect),
        };
        void __VLS_42;
        var __VLS_39;
        var __VLS_40;
        if (hasPlayed.value) {
            const __VLS_43 = RulesCard || RulesCard;
            // @ts-ignore
            const __VLS_44 = __VLS_asFunctionalComponent1(__VLS_43, new {}({
                // @ts-ignore
                ...{ class: "rules--bottom" },
                // @ts-ignore
                title: (__VLS_unwrap(t, {})[0]('cards.play.rules')),
                // @ts-ignore
                accent: (`var(--game-${__VLS_ctx.game.id})`),
                // @ts-ignore
                tutorial: (__VLS_unwrap(tutorial, {})[0]),
            }));
            const __VLS_45 = __VLS_44({
                ...{ class: "rules--bottom" },
                title: (__VLS_unwrap(t, {})[0]('cards.play.rules')),
                accent: (`var(--game-${__VLS_ctx.game.id})`),
                tutorial: (__VLS_unwrap(tutorial, {})[0]),
            }, ...__VLS_functionalComponentArgsRest(__VLS_44));
            /** @type {__VLS_StyleScopedClasses['rules--bottom']} */ ;
            var __VLS_46;
            const { default: __VLS_48 } = __VLS_nonNull(__VLS_46.slots);
            __VLS_asFunctionalElement1(__VLS_intrinsics.ul, __VLS_intrinsics.ul)({
                ...{ class: "rules" },
            });
            /** @type {__VLS_StyleScopedClasses['rules']} */ ;
            const __VLS_49 = __VLS_tryAsConstant((__VLS_ctx.game.rulesKeys));
            for (const [key] of __VLS_vFor(__VLS_nonNull(__VLS_49))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
                    key: (key),
                });
                (__VLS_unwrap(t, {})[0](key));
                // @ts-ignore
                [game, game, hasPlayed, t, t, t, tutorial, items, challenge,];
            }
            // @ts-ignore
            [];
        }
        const __VLS_50 = ConfirmDialog;
        // @ts-ignore
        const __VLS_51 = __VLS_asFunctionalComponent1(__VLS_50, new {}({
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
        const __VLS_52 = __VLS_51({
            ...{ 'onConfirm': {} },
            ...{ 'onCancel': {} },
            open: (pending.value !== null),
            title: (__VLS_unwrap(t, {})[0]('common.confirmNewTitle')),
            message: (__VLS_unwrap(t, {})[0]('common.confirmNew')),
            confirmLabel: (__VLS_unwrap(t, {})[0]('common.start')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_51));
        let __VLS_55;
        const __VLS_56 = {
            /** @type {typeof __VLS_55.confirm} */
            onConfirm: (...[$event]) => {
                void $event;
                return (pending.value && start(pending.value));
                // @ts-ignore
                [t, t, t, pending, pending, pending,];
            },
        };
        void __VLS_56;
        const __VLS_57 = {
            /** @type {typeof __VLS_55.cancel} */
            onCancel: (...[$event]) => {
                void $event;
                return (pending.value = null);
                // @ts-ignore
                [pending,];
            },
        };
        void __VLS_57;
        var __VLS_53;
        var __VLS_54;
        const __VLS_58 = TutorialOffer;
        // @ts-ignore
        const __VLS_59 = __VLS_asFunctionalComponent1(__VLS_58, new {}({
            // @ts-ignore
            ...{ 'onStart': {} },
            // @ts-ignore
            ...{ 'onSkip': {} },
            // @ts-ignore
            open: (pendingStart.value !== null),
            // @ts-ignore
            game: (__VLS_ctx.game.id),
        }));
        const __VLS_60 = __VLS_59({
            ...{ 'onStart': {} },
            ...{ 'onSkip': {} },
            open: (pendingStart.value !== null),
            game: (__VLS_ctx.game.id),
        }, ...__VLS_functionalComponentArgsRest(__VLS_59));
        let __VLS_63;
        const __VLS_64 = {
            /** @type {typeof __VLS_63.start} */
            onStart: (__VLS_unwrap(acceptOffer, {})[0]),
        };
        void __VLS_64;
        const __VLS_65 = {
            /** @type {typeof __VLS_63.skip} */
            onSkip: (__VLS_unwrap(declineOffer, {})[0]),
        };
        void __VLS_65;
        var __VLS_61;
        var __VLS_62;
        // @ts-ignore
        [game, pendingStart, acceptOffer, declineOffer,];
        return {};
    };
    void [__VLS_template];
    return {};
})()) => ({}));
export default {};
