/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref, useTemplateRef } from 'vue';
import { useRouter } from 'vue-router';
import { dailyResult, dailySeed, dailySummary, today } from '@/core/daily';
import { formatDuration, formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { encodeSeed, setOrigin } from '@/core/seeded';
import { dailyShare, isApplePlatform, parseChallenge, useCurrentRoute } from '@/core/share';
import { useResultShare } from '@/core/useResultShare';
import AppButton from './AppButton.vue';
import AppIcon from './AppIcon.vue';
import ConfirmDialog from './ConfirmDialog.vue';
import GameArt from './GameArt.vue';
const { defineProps, } = {};
const props = defineProps();
const router = useRouter();
const route = useCurrentRoute();
const color = computed(() => `var(--game-${props.game.id})`);
const seeded = computed(() => props.game.seeded);
const fmt = (value, kind) => (kind === 'time' ? formatDuration(value) : formatNumber(value));
// --- Daily -------------------------------------------------------------------------------
const day = today();
const daily = computed(() => {
    const game = seeded.value;
    if (!game)
        return null;
    const done = dailyResult(props.game.id, day);
    const summary = dailySummary(props.game.id, day);
    const played = done?.variant ?? game.daily;
    return {
        variant: props.game.variantLabel(played),
        played,
        /** Several variants to choose from (Sudoku: 9×9 or 6×6) – until one is solved. */
        choices: !done && game.dailyChoices && game.dailyChoices.length > 1 ? game.dailyChoices : null,
        result: done ? fmt(done.value, done.kind) : null,
        streak: summary.current,
    };
});
/** Sharing today's solved daily later (the same link and image as from the result dialog). */
const todaysShare = computed(() => dailyShare(props.game, day));
const sharing = useResultShare({
    share: () => todaysShare.value,
    title: () => t('daily.title'),
    artSource: useTemplateRef('artSource'),
    active: () => todaysShare.value !== undefined,
});
const shareIcon = isApplePlatform() ? 'share' : 'shareNodes';
/** Is `variant` one of today's puzzles of the game? */
const isDailyVariant = (game, variant) => variant === game.daily || (game.dailyChoices ?? []).some((choice) => choice.variant === variant);
function dailyOrigin(game, variant = game.daily) {
    const origin = { seed: dailySeed(props.game.id, variant, day), variant, daily: day };
    // The daily grotto is flown at the normal speed.
    if (props.game.id === 'caveflyer')
        origin.speed = 'normal';
    return origin;
}
function playDaily(variant) {
    const game = seeded.value;
    if (!game)
        return;
    // `daily` in the query: card games grow the seed into their solvable deal.
    play(dailyOrigin(game, variant ?? daily.value?.played ?? game.daily), { daily: day });
}
// --- Challenge -----------------------------------------------------------------------------
const challenge = computed(() => {
    const query = route.value?.query;
    if (!query)
        return null;
    const parsed = parseChallenge(query, props.game.variants);
    if (!parsed)
        return null;
    const params = { variant: props.game.variantLabel(parsed.variant), result: parsed.result ?? '' };
    const isScore = parsed.kind === 'score' || (parsed.result !== undefined && !parsed.result.includes(':'));
    const game = seeded.value;
    const seed = parsed.seed;
    // The same puzzle can only be played while the generator is the same.
    const same = game !== undefined && seed !== undefined && parsed.version === game.version;
    const older = game !== undefined && seed !== undefined && !same;
    const todays = parsed.daily === day;
    const kind = !parsed.result ? 'plain' : isScore ? 'score' : 'time';
    const text = same || (older && todays)
        ? t(`challenge.${todays ? 'daily' : 'same'}.${kind}`, params)
        : t(`challenge.${kind}`, params);
    let origin = null;
    if (same && seed !== undefined) {
        origin = { seed, variant: parsed.variant };
        if (todays)
            origin.daily = day;
        if (parsed.result)
            origin.friend = { result: parsed.result, kind: parsed.kind, distance: parsed.distance };
        if (parsed.speed)
            origin.speed = parsed.speed;
    }
    else if (older && todays && game) {
        // Made before an update: today's daily of this version (the friend's result still stands).
        origin = dailyOrigin(game, isDailyVariant(game, parsed.variant) ? parsed.variant : game.daily);
        if (parsed.result)
            origin.friend = { result: parsed.result, kind: parsed.kind };
    }
    return { text, origin, older: older && !todays, variant: parsed.variant, todays };
});
function playChallenge() {
    const origin = challenge.value?.origin;
    if (!origin)
        return;
    // The daily's own seed: card games grow it into their solvable deal (a friend's card game
    // link carries that final deal already).
    play(origin, origin.daily && origin.seed === dailyOriginSeed(origin.variant) ? { daily: day } : {});
}
/** Today's daily seed of a variant (a friend's card game link carries the final deal instead). */
function dailyOriginSeed(variant) {
    return seeded.value ? dailySeed(props.game.id, variant, day) : undefined;
}
/** An older link: a new puzzle of the same difficulty (like the plain challenge). */
function playNew() {
    const variant = challenge.value?.variant;
    const game = seeded.value;
    if (!variant || !game)
        return;
    const target = game.play(variant, {});
    ask(() => void router.push(target));
}
// --- Starting -----------------------------------------------------------------------------
const pending = ref(null);
/** Runs `start` – after a confirm if it would replace a running game. */
function ask(start) {
    if (props.game.hasSavedGame())
        pending.value = start;
    else
        start();
}
function play(origin, extra) {
    const game = seeded.value;
    if (!game)
        return;
    ask(() => {
        setOrigin(props.game.id, origin);
        void router.push(game.play(origin.variant, { seed: encodeSeed(origin.seed), ...extra }));
    });
}
function confirm() {
    const start = pending.value;
    pending.value = null;
    start?.();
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
void {};
void {};
void {};
void {};
void {};
void {};
void {};
const __VLS_dotValueBindings = () => ({
    challenge: {},
    daily: {},
    todaysShare: {},
    sharing: {},
    pending: {},
});
const __VLS_template = () => {
    const { challenge, daily, todaysShare, sharing, pending } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['note__icon']} */ ;
    /** @type {__VLS_StyleScopedClasses['note__action']} */ ;
    if (challenge.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
            ...{ class: "note" },
            ...{ style: ({ '--hero': __VLS_unwrap(color, {})[0] }) },
            role: "status",
        });
        /** @type {__VLS_StyleScopedClasses['note']} */ ;
        const __VLS_0 = AppIcon;
        // @ts-ignore
        const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
            // @ts-ignore
            name: "trophy",
            // @ts-ignore
            size: (26),
            // @ts-ignore
            ...{ class: "note__icon" },
        }));
        const __VLS_2 = __VLS_1({
            name: "trophy",
            size: (26),
            ...{ class: "note__icon" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_1));
        /** @type {__VLS_StyleScopedClasses['note__icon']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "note__body" },
        });
        /** @type {__VLS_StyleScopedClasses['note__body']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "note__title" },
        });
        /** @type {__VLS_StyleScopedClasses['note__title']} */ ;
        (__VLS_unwrap(t, {})[0]('challenge.title'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "note__text" },
        });
        /** @type {__VLS_StyleScopedClasses['note__text']} */ ;
        (challenge.value.text);
        if (challenge.value.origin) {
            const __VLS_5 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                variant: "primary",
                // @ts-ignore
                icon: "play",
                // @ts-ignore
                ...{ class: "note__action" },
            }));
            const __VLS_7 = __VLS_6({
                ...{ 'onClick': {} },
                variant: "primary",
                icon: "play",
                ...{ class: "note__action" },
            }, ...__VLS_functionalComponentArgsRest(__VLS_6));
            let __VLS_10;
            const __VLS_11 = {
                /** @type {typeof __VLS_10.click} */
                onClick: (playChallenge),
            };
            void __VLS_11;
            /** @type {__VLS_StyleScopedClasses['note__action']} */ ;
            var __VLS_8;
            var __VLS_9;
            const { default: __VLS_12 } = __VLS_nonNull(__VLS_8.slots);
            (challenge.value.todays ? __VLS_unwrap(t, {})[0]('daily.play') : __VLS_unwrap(t, {})[0]('challenge.playThis'));
            // @ts-ignore
            [challenge, challenge, challenge, challenge, color, t, t, t,];
        }
        else if (challenge.value.older) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "note__hint" },
            });
            /** @type {__VLS_StyleScopedClasses['note__hint']} */ ;
            (__VLS_unwrap(t, {})[0]('challenge.older'));
            const __VLS_13 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                variant: "primary",
                // @ts-ignore
                icon: "play",
                // @ts-ignore
                ...{ class: "note__action" },
            }));
            const __VLS_15 = __VLS_14({
                ...{ 'onClick': {} },
                variant: "primary",
                icon: "play",
                ...{ class: "note__action" },
            }, ...__VLS_functionalComponentArgsRest(__VLS_14));
            let __VLS_18;
            const __VLS_19 = {
                /** @type {typeof __VLS_18.click} */
                onClick: (playNew),
            };
            void __VLS_19;
            /** @type {__VLS_StyleScopedClasses['note__action']} */ ;
            var __VLS_16;
            var __VLS_17;
            const { default: __VLS_20 } = __VLS_nonNull(__VLS_16.slots);
            (__VLS_unwrap(t, {})[0]('challenge.playNew'));
            // @ts-ignore
            [challenge, t, t,];
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "note__hint" },
            });
            /** @type {__VLS_StyleScopedClasses['note__hint']} */ ;
            (__VLS_unwrap(t, {})[0]('challenge.hint'));
        }
    }
    if (daily.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
            ...{ class: "note note--daily" },
            ...{ style: ({ '--hero': __VLS_unwrap(color, {})[0] }) },
        });
        /** @type {__VLS_StyleScopedClasses['note']} */ ;
        /** @type {__VLS_StyleScopedClasses['note--daily']} */ ;
        const __VLS_21 = AppIcon;
        // @ts-ignore
        const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new {}({
            // @ts-ignore
            name: "calendar",
            // @ts-ignore
            size: (26),
            // @ts-ignore
            ...{ class: "note__icon" },
        }));
        const __VLS_23 = __VLS_22({
            name: "calendar",
            size: (26),
            ...{ class: "note__icon" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_22));
        /** @type {__VLS_StyleScopedClasses['note__icon']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "note__body" },
        });
        /** @type {__VLS_StyleScopedClasses['note__body']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "note__title" },
        });
        /** @type {__VLS_StyleScopedClasses['note__title']} */ ;
        (__VLS_unwrap(t, {})[0]('daily.title'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "note__text" },
        });
        /** @type {__VLS_StyleScopedClasses['note__text']} */ ;
        (daily.value.variant);
        if (daily.value.result) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "note__done" },
            });
            /** @type {__VLS_StyleScopedClasses['note__done']} */ ;
            (__VLS_unwrap(t, {})[0]('daily.done', { result: daily.value.result }));
            if (daily.value.streak > 1) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
                (__VLS_unwrap(t, {})[0]('daily.streak', { n: daily.value.streak }));
            }
        }
        if (daily.value.choices) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "note__actions" },
            });
            /** @type {__VLS_StyleScopedClasses['note__actions']} */ ;
            const __VLS_26 = __VLS_tryAsConstant((daily.value.choices));
            for (const [choice] of __VLS_vFor(__VLS_nonNull(__VLS_26))) {
                const __VLS_27 = AppButton || AppButton;
                // @ts-ignore
                const __VLS_28 = __VLS_asFunctionalComponent1(__VLS_27, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    key: (choice.variant),
                    // @ts-ignore
                    variant: "primary",
                    // @ts-ignore
                    icon: "play",
                    // @ts-ignore
                    ...{ class: "note__action" },
                }));
                const __VLS_29 = __VLS_28({
                    ...{ 'onClick': {} },
                    key: (choice.variant),
                    variant: "primary",
                    icon: "play",
                    ...{ class: "note__action" },
                }, ...__VLS_functionalComponentArgsRest(__VLS_28));
                let __VLS_32;
                const __VLS_33 = {
                    /** @type {typeof __VLS_32.click} */
                    onClick: (...[$event]) => {
                        void $event;
                        if (!(daily.value))
                            throw 0;
                        if (!(daily.value.choices))
                            throw 0;
                        return (playDaily(choice.variant));
                        // @ts-ignore
                        [color, t, t, t, t, daily, daily, daily, daily, daily, daily, daily, daily,];
                    },
                };
                void __VLS_33;
                /** @type {__VLS_StyleScopedClasses['note__action']} */ ;
                var __VLS_30;
                var __VLS_31;
                const { default: __VLS_34 } = __VLS_nonNull(__VLS_30.slots);
                (__VLS_unwrap(t, {})[0]('daily.playVariant', { variant: choice.label() }));
                // @ts-ignore
                [t,];
                // @ts-ignore
                [];
            }
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "note__actions" },
            });
            /** @type {__VLS_StyleScopedClasses['note__actions']} */ ;
            const __VLS_35 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_36 = __VLS_asFunctionalComponent1(__VLS_35, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                variant: (daily.value.result ? 'ghost' : 'primary'),
                // @ts-ignore
                icon: "play",
                // @ts-ignore
                ...{ class: "note__action" },
            }));
            const __VLS_37 = __VLS_36({
                ...{ 'onClick': {} },
                variant: (daily.value.result ? 'ghost' : 'primary'),
                icon: "play",
                ...{ class: "note__action" },
            }, ...__VLS_functionalComponentArgsRest(__VLS_36));
            let __VLS_40;
            const __VLS_41 = {
                /** @type {typeof __VLS_40.click} */
                onClick: (...[$event]) => {
                    void $event;
                    if (!(daily.value))
                        throw 0;
                    if (!!(daily.value.choices))
                        throw 0;
                    return (playDaily());
                    // @ts-ignore
                    [daily,];
                },
            };
            void __VLS_41;
            /** @type {__VLS_StyleScopedClasses['note__action']} */ ;
            var __VLS_38;
            var __VLS_39;
            const { default: __VLS_42 } = __VLS_nonNull(__VLS_38.slots);
            (daily.value.result ? __VLS_unwrap(t, {})[0]('daily.again') : __VLS_unwrap(t, {})[0]('daily.play'));
            // @ts-ignore
            [t, t, daily,];
            if (daily.value.result && todaysShare.value) {
                const __VLS_43 = AppButton || AppButton;
                // @ts-ignore
                const __VLS_44 = __VLS_asFunctionalComponent1(__VLS_43, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    variant: "ghost",
                    // @ts-ignore
                    icon: (__VLS_unwrap(shareIcon, {})[0]),
                    // @ts-ignore
                    ...{ class: "note__action" },
                }));
                const __VLS_45 = __VLS_44({
                    ...{ 'onClick': {} },
                    variant: "ghost",
                    icon: (__VLS_unwrap(shareIcon, {})[0]),
                    ...{ class: "note__action" },
                }, ...__VLS_functionalComponentArgsRest(__VLS_44));
                let __VLS_48;
                const __VLS_49 = {
                    /** @type {typeof __VLS_48.click} */
                    onClick: (sharing.value.send),
                };
                void __VLS_49;
                /** @type {__VLS_StyleScopedClasses['note__action']} */ ;
                var __VLS_46;
                var __VLS_47;
                const { default: __VLS_50 } = __VLS_nonNull(__VLS_46.slots);
                (__VLS_unwrap(t, {})[0]('share.result'));
                // @ts-ignore
                [t, daily, todaysShare, shareIcon, sharing,];
            }
        }
        if (todaysShare.value) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ref: "artSource",
                ...{ class: "note__art-source theme-light" },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['note__art-source']} */ ;
            /** @type {__VLS_StyleScopedClasses['theme-light']} */ ;
            const __VLS_51 = GameArt;
            // @ts-ignore
            const __VLS_52 = __VLS_asFunctionalComponent1(__VLS_51, new {}({
                // @ts-ignore
                game: (__VLS_ctx.game.id),
            }));
            const __VLS_53 = __VLS_52({
                game: (__VLS_ctx.game.id),
            }, ...__VLS_functionalComponentArgsRest(__VLS_52));
        }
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
        onConfirm: (confirm),
    };
    void __VLS_62;
    const __VLS_63 = {
        /** @type {typeof __VLS_61.cancel} */
        onCancel: (...[$event]) => {
            void $event;
            return (pending.value = null);
            // @ts-ignore
            [t, t, t, todaysShare, game, pending, pending,];
        },
    };
    void __VLS_63;
    var __VLS_59;
    var __VLS_60;
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
