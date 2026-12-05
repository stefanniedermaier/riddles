/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref, useTemplateRef, watch } from 'vue';
import { dailySummary } from '@/core/daily';
import { t } from '@/core/i18n';
import { resultTheme, svgUrl } from '@/core/resultThemes';
import { originOf } from '@/core/seeded';
import { isApplePlatform } from '@/core/share';
import { useResultShare } from '@/core/useResultShare';
import AppButton from './AppButton.vue';
import AppDialog from './AppDialog.vue';
import AppIcon from './AppIcon.vue';
import CelebrationBurst from './CelebrationBurst.vue';
import GameArt from './GameArt.vue';
const { defineProps, defineEmits, withDefaults, } = {};
const props = withDefaults(defineProps(), {
    subtitle: undefined,
    badge: undefined,
    stars: undefined,
    icon: 'trophy',
    celebrate: undefined,
    share: undefined,
    onMenu: undefined,
    menuLabel: undefined,
    onHome: undefined,
    game: undefined,
});
const emit = defineEmits();
const festive = computed(() => props.celebrate ?? props.icon === 'trophy');
const shareIcon = isApplePlatform() ? 'share' : 'shareNodes';
// --- The game's look -------------------------------------------------------------------
/** The game on screen when the dialog opened (set by the game's backdrop, see gameAccent.ts). */
const shownGame = ref(undefined);
watch(() => props.open, (open) => {
    if (open && typeof document !== 'undefined')
        shownGame.value = document.documentElement.dataset.game;
}, { immediate: true });
const gameId = computed(() => {
    const id = props.game ?? props.share?.game ?? shownGame.value;
    return id && isThemed(id) ? id : null;
});
const isThemed = (id) => resultTheme(id) !== undefined;
const theme = computed(() => (gameId.value ? resultTheme(gameId.value) : null));
/** Panel class and colours: a scene recolours the whole dialog (the app's tokens included). */
const panelClass = computed(() => {
    const look = theme.value;
    if (!look)
        return undefined;
    const game = gameId.value;
    const family = ['solitaire', 'spider', 'freecell', 'tripeaks'].includes(game) ? 'cards' : game;
    return ['result-panel', `result-panel--${look.style}`, `result-panel--${family}`];
});
const panelStyle = computed(() => {
    const look = theme.value;
    const game = gameId.value;
    if (!look || !game)
        return undefined;
    const medal = look.medal;
    const style = {
        '--result-game': `var(--game-${game})`,
        '--band-tile': svgUrl(look.tile.svg),
        '--band-tile-size': `${look.tile.width}px ${look.tile.height}px`,
        '--band-horizon': look.horizon ? svgUrl(look.horizon) : 'none',
        '--medal-light': medal.light,
        '--medal-mid': medal.mid,
        '--medal-deep': medal.deep,
        '--medal-ring': medal.ring,
        '--medal-icon': medal.icon,
    };
    const scene = look.scene;
    if (scene) {
        Object.assign(style, {
            '--scene-top': scene.bgTop,
            '--scene-bottom': scene.bgBottom,
            '--band-top': scene.bandTop,
            '--band-bottom': scene.bandBottom,
            '--scene-edge': scene.edge,
            '--scene-glow': scene.glow ?? 'transparent',
            '--color-surface': scene.bgBottom,
            '--color-text': scene.text,
            '--color-text-muted': scene.muted,
            '--color-border': scene.line,
            '--color-accent': scene.accent,
            '--color-accent-strong': scene.accent,
            '--color-accent-soft': `color-mix(in srgb, ${scene.accent} 18%, transparent)`,
            '--color-on-accent': scene.onAccent,
        });
    }
    return style;
});
/**
 * Where the finished puzzle came from (plan 19): a friend's link (their result is shown to
 * compare) or the daily puzzle (the link says so, and the streak is shown).
 */
const origin = computed(() => (props.open && props.share ? originOf(props.share.game, props.share.seed) : null));
/** The rows of the game plus the friend's result and the daily streak. */
const allRows = computed(() => {
    const extra = [];
    const from = origin.value;
    if (from?.friend)
        extra.push({ label: t('share.toBeat'), value: from.friend.result });
    if (from?.daily && props.share) {
        const streak = dailySummary(props.share.game, from.daily).current;
        extra.push({ label: t('daily.row'), value: streak > 1 ? t('daily.streak', { n: streak }) : '✓' });
    }
    return [...props.rows, ...extra];
});
/** Sharing: the link to the very same puzzle (the daily's date along), text and image. */
const sharing = useResultShare({
    share: () => (props.share ? { ...props.share, daily: origin.value?.daily } : undefined),
    title: () => props.title,
    artSource: useTemplateRef('artSource'),
    active: () => props.open,
});
const shareResult = sharing.send;
const __VLS_defaults = {
    subtitle: undefined,
    badge: undefined,
    stars: undefined,
    icon: 'trophy',
    celebrate: undefined,
    share: undefined,
    onMenu: undefined,
    menuLabel: undefined,
    onHome: undefined,
    game: undefined,
};
void __VLS_defaults;
const __VLS_ctx = {
    ...{},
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
    festive: {},
    theme: {},
});
const __VLS_template = () => {
    const { festive, theme } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['result__row']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__row']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__actions']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__actions']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__actions']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__value--highlight']} */ ;
    /** @type {__VLS_StyleScopedClasses['result-panel--scene']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__badge']} */ ;
    /** @type {__VLS_StyleScopedClasses['result-panel--scene']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__row']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__title']} */ ;
    /** @type {__VLS_StyleScopedClasses['result-panel--bubbles']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__row']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__title']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__title']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__title']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__band-logo']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__icon-wrap']} */ ;
    /** @type {__VLS_StyleScopedClasses['result--themed']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__band']} */ ;
    /** @type {__VLS_StyleScopedClasses['result--themed']} */ ;
    /** @type {__VLS_StyleScopedClasses['result--gloomy']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__icon-wrap']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__icon']} */ ;
    /** @type {__VLS_StyleScopedClasses['result--festive']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__title']} */ ;
    /** @type {__VLS_StyleScopedClasses['result--festive']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__star--on']} */ ;
    /** @type {__VLS_StyleScopedClasses['result--festive']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__badge']} */ ;
    /** @type {__VLS_StyleScopedClasses['result--festive']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__row']} */ ;
    /** @type {__VLS_StyleScopedClasses['result--gloomy']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__icon-wrap']} */ ;
    /** @type {__VLS_StyleScopedClasses['result--gloomy']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__icon']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__cloud-body']} */ ;
    /** @type {__VLS_StyleScopedClasses['result--gloomy']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__title']} */ ;
    /** @type {__VLS_StyleScopedClasses['result--gloomy']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__row']} */ ;
    /** @type {__VLS_StyleScopedClasses['result--festive']} */ ;
    /** @type {__VLS_StyleScopedClasses['result--gloomy']} */ ;
    /** @type {__VLS_StyleScopedClasses['result__rays']} */ ;
    const __VLS_0 = AppDialog || AppDialog;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        ...{ 'onClose': {} },
        // @ts-ignore
        open: (__VLS_ctx.open),
        // @ts-ignore
        label: (__VLS_ctx.title),
        // @ts-ignore
        dismissible: (false),
        // @ts-ignore
        panelClass: (__VLS_unwrap(panelClass, {})[0]),
        // @ts-ignore
        panelStyle: (__VLS_unwrap(panelStyle, {})[0]),
    }));
    const __VLS_2 = __VLS_1({
        ...{ 'onClose': {} },
        open: (__VLS_ctx.open),
        label: (__VLS_ctx.title),
        dismissible: (false),
        panelClass: (__VLS_unwrap(panelClass, {})[0]),
        panelStyle: (__VLS_unwrap(panelStyle, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    let __VLS_5;
    const __VLS_6 = {
        /** @type {typeof __VLS_5.close} */
        onClose: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(emit, {})[0]('close'));
            // @ts-ignore
            [open, title, panelClass, panelStyle, emit,];
        },
    };
    void __VLS_6;
    var __VLS_3;
    var __VLS_4;
    const { default: __VLS_7 } = __VLS_nonNull(__VLS_3.slots);
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "result" },
        ...{ class: ([festive.value ? 'result--festive' : 'result--gloomy', { 'result--themed': theme.value }]) },
    });
    /** @type {__VLS_StyleScopedClasses['result']} */ ;
    /** @type {__VLS_StyleScopedClasses['result--themed']} */ ;
    if (__VLS_ctx.share) {
        const __VLS_8 = AppButton;
        // @ts-ignore
        const __VLS_9 = __VLS_asFunctionalComponent1(__VLS_8, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            ...{ class: "result__share" },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            icon: (__VLS_unwrap(shareIcon, {})[0]),
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0]('share.result')),
        }));
        const __VLS_10 = __VLS_9({
            ...{ 'onClick': {} },
            ...{ class: "result__share" },
            variant: "primary",
            icon: (__VLS_unwrap(shareIcon, {})[0]),
            label: (__VLS_unwrap(t, {})[0]('share.result')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_9));
        let __VLS_13;
        const __VLS_14 = {
            /** @type {typeof __VLS_13.click} */
            onClick: (__VLS_unwrap(shareResult, {})[0]),
        };
        void __VLS_14;
        /** @type {__VLS_StyleScopedClasses['result__share']} */ ;
        var __VLS_11;
        var __VLS_12;
    }
    if (theme.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "result__band" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['result__band']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "result__band-logo" },
        });
        /** @type {__VLS_StyleScopedClasses['result__band-logo']} */ ;
        const __VLS_15 = GameArt;
        // @ts-ignore
        const __VLS_16 = __VLS_asFunctionalComponent1(__VLS_15, new {}({
            // @ts-ignore
            game: (__VLS_unwrap(gameId, {})[0]),
        }));
        const __VLS_17 = __VLS_16({
            game: (__VLS_unwrap(gameId, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_16));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "result__band-logo result__band-logo--small" },
        });
        /** @type {__VLS_StyleScopedClasses['result__band-logo']} */ ;
        /** @type {__VLS_StyleScopedClasses['result__band-logo--small']} */ ;
        const __VLS_20 = GameArt;
        // @ts-ignore
        const __VLS_21 = __VLS_asFunctionalComponent1(__VLS_20, new {}({
            // @ts-ignore
            game: (__VLS_unwrap(gameId, {})[0]),
        }));
        const __VLS_22 = __VLS_21({
            game: (__VLS_unwrap(gameId, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_21));
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "result__icon-wrap" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['result__icon-wrap']} */ ;
    if (festive.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
            ...{ class: "result__rays" },
        });
        /** @type {__VLS_StyleScopedClasses['result__rays']} */ ;
    }
    else {
        __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
            ...{ class: "result__cloud" },
            viewBox: "0 0 80 46",
        });
        /** @type {__VLS_StyleScopedClasses['result__cloud']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "result__drops" },
        });
        /** @type {__VLS_StyleScopedClasses['result__drops']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M24 30l-3 8M38 32l-3 8M52 30l-3 8M31 38l-2 6M45 38l-2 6",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M18 30Q6 30 7 21Q8 13 18 14Q20 4 33 5Q43 0 50 9Q60 5 65 14Q75 14 74 22Q73 30 62 30Z",
            ...{ class: "result__cloud-body" },
        });
        /** @type {__VLS_StyleScopedClasses['result__cloud-body']} */ ;
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "result__icon" },
    });
    /** @type {__VLS_StyleScopedClasses['result__icon']} */ ;
    const __VLS_25 = AppIcon;
    // @ts-ignore
    const __VLS_26 = __VLS_asFunctionalComponent1(__VLS_25, new {}({
        // @ts-ignore
        name: (__VLS_ctx.icon),
        // @ts-ignore
        size: (festive.value ? 34 : 32),
    }));
    const __VLS_27 = __VLS_26({
        name: (__VLS_ctx.icon),
        size: (festive.value ? 34 : 32),
    }, ...__VLS_functionalComponentArgsRest(__VLS_26));
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
        ...{ class: "result__title" },
    });
    /** @type {__VLS_StyleScopedClasses['result__title']} */ ;
    (__VLS_ctx.title);
    if (__VLS_ctx.subtitle) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "result__subtitle" },
        });
        /** @type {__VLS_StyleScopedClasses['result__subtitle']} */ ;
        (__VLS_ctx.subtitle);
    }
    if (__VLS_ctx.stars !== undefined) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "result__stars" },
            'aria-label': (`${__VLS_ctx.stars} / 3`),
        });
        /** @type {__VLS_StyleScopedClasses['result__stars']} */ ;
        const __VLS_30 = __VLS_tryAsConstant((3));
        for (const [i] of __VLS_vFor(__VLS_nonNull(__VLS_30))) {
            const __VLS_31 = AppIcon;
            // @ts-ignore
            const __VLS_32 = __VLS_asFunctionalComponent1(__VLS_31, new {}({
                // @ts-ignore
                key: (i),
                // @ts-ignore
                name: (i <= __VLS_ctx.stars ? 'starFilled' : 'star'),
                // @ts-ignore
                size: (i === 2 ? 40 : 32),
                // @ts-ignore
                ...{ class: "result__star" },
                // @ts-ignore
                ...{ class: ({ 'result__star--on': i <= __VLS_ctx.stars }) },
                // @ts-ignore
                ...{ style: ({ '--i': i }) },
            }));
            const __VLS_33 = __VLS_32({
                key: (i),
                name: (i <= __VLS_ctx.stars ? 'starFilled' : 'star'),
                size: (i === 2 ? 40 : 32),
                ...{ class: "result__star" },
                ...{ class: ({ 'result__star--on': i <= __VLS_ctx.stars }) },
                ...{ style: ({ '--i': i }) },
            }, ...__VLS_functionalComponentArgsRest(__VLS_32));
            /** @type {__VLS_StyleScopedClasses['result__star']} */ ;
            /** @type {__VLS_StyleScopedClasses['result__star--on']} */ ;
            // @ts-ignore
            [title, festive, festive, festive, theme, theme, share, shareIcon, t, shareResult, gameId, gameId, icon, subtitle, subtitle, stars, stars, stars, stars,];
        }
    }
    if (__VLS_ctx.badge) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "result__badge" },
        });
        /** @type {__VLS_StyleScopedClasses['result__badge']} */ ;
        (__VLS_ctx.badge);
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.dl, __VLS_intrinsics.dl)({
        ...{ class: "result__rows" },
    });
    /** @type {__VLS_StyleScopedClasses['result__rows']} */ ;
    const __VLS_36 = __VLS_tryAsConstant((__VLS_unwrap(allRows, {})[0]));
    for (const [row, i] of __VLS_vFor(__VLS_nonNull(__VLS_36))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (row.label),
            ...{ class: "result__row" },
            ...{ style: ({ '--i': i }) },
        });
        /** @type {__VLS_StyleScopedClasses['result__row']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({});
        (row.label);
        __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({
            ...{ class: "tabular" },
            ...{ class: ({ 'result__value--highlight': row.highlight }) },
        });
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        /** @type {__VLS_StyleScopedClasses['result__value--highlight']} */ ;
        (row.value);
        // @ts-ignore
        [badge, badge, allRows,];
    }
    if (__VLS_ctx.share) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ref: "artSource",
            ...{ class: "result__art-source theme-light" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['result__art-source']} */ ;
        /** @type {__VLS_StyleScopedClasses['theme-light']} */ ;
        const __VLS_37 = GameArt;
        // @ts-ignore
        const __VLS_38 = __VLS_asFunctionalComponent1(__VLS_37, new {}({
            // @ts-ignore
            game: (__VLS_ctx.share.game),
        }));
        const __VLS_39 = __VLS_38({
            game: (__VLS_ctx.share.game),
        }, ...__VLS_functionalComponentArgsRest(__VLS_38));
    }
    {
        const { actions: __VLS_42 } = __VLS_nonNull(__VLS_3.slots);
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "result__actions" },
        });
        /** @type {__VLS_StyleScopedClasses['result__actions']} */ ;
        var __VLS_43 = {};
        if (__VLS_ctx.onMenu || __VLS_ctx.onHome) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "result__nav" },
            });
            /** @type {__VLS_StyleScopedClasses['result__nav']} */ ;
            if (__VLS_ctx.onMenu) {
                const __VLS_45 = AppButton;
                // @ts-ignore
                const __VLS_46 = __VLS_asFunctionalComponent1(__VLS_45, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    icon: "grid",
                    // @ts-ignore
                    label: (__VLS_ctx.menuLabel ?? __VLS_unwrap(t, {})[0]('common.menu')),
                    // @ts-ignore
                    block: true,
                }));
                const __VLS_47 = __VLS_46({
                    ...{ 'onClick': {} },
                    icon: "grid",
                    label: (__VLS_ctx.menuLabel ?? __VLS_unwrap(t, {})[0]('common.menu')),
                    block: true,
                }, ...__VLS_functionalComponentArgsRest(__VLS_46));
                let __VLS_50;
                const __VLS_51 = {
                    /** @type {typeof __VLS_50.click} */
                    onClick: (__VLS_ctx.onMenu),
                };
                void __VLS_51;
                var __VLS_48;
                var __VLS_49;
            }
            if (__VLS_ctx.onHome) {
                const __VLS_52 = AppButton;
                // @ts-ignore
                const __VLS_53 = __VLS_asFunctionalComponent1(__VLS_52, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    icon: "home",
                    // @ts-ignore
                    label: (__VLS_unwrap(t, {})[0]('common.home')),
                    // @ts-ignore
                    block: true,
                }));
                const __VLS_54 = __VLS_53({
                    ...{ 'onClick': {} },
                    icon: "home",
                    label: (__VLS_unwrap(t, {})[0]('common.home')),
                    block: true,
                }, ...__VLS_functionalComponentArgsRest(__VLS_53));
                let __VLS_57;
                const __VLS_58 = {
                    /** @type {typeof __VLS_57.click} */
                    onClick: (__VLS_ctx.onHome),
                };
                void __VLS_58;
                var __VLS_55;
                var __VLS_56;
            }
        }
        // @ts-ignore
        [share, share, t, t, onMenu, onMenu, onMenu, onHome, onHome, onHome, menuLabel,];
    }
    // @ts-ignore
    [];
    const __VLS_59 = CelebrationBurst;
    // @ts-ignore
    const __VLS_60 = __VLS_asFunctionalComponent1(__VLS_59, new {}({
        // @ts-ignore
        active: (__VLS_ctx.open),
        // @ts-ignore
        mood: (festive.value ? 'win' : 'lose'),
        // @ts-ignore
        colors: (theme.value?.confetti),
    }));
    const __VLS_61 = __VLS_60({
        active: (__VLS_ctx.open),
        mood: (festive.value ? 'win' : 'lose'),
        colors: (theme.value?.confetti),
    }, ...__VLS_functionalComponentArgsRest(__VLS_60));
    var __VLS_44 = __VLS_43;
    // @ts-ignore
    [open, festive, theme,];
    return {
        __VLS_Slots: {},
    };
};
void [__VLS_template, {}];
const __VLS_base = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
    props: {},
});
const __VLS_export = {};
export default {};
