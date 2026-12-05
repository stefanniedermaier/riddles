/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import AppBar from '@/components/AppBar.vue';
import AppIcon from '@/components/AppIcon.vue';
import GameArt from '@/components/GameArt.vue';
import InstallButton from '@/components/InstallButton.vue';
import { byStreak, dailyResult, dailySummary, isDailyOnHome } from '@/core/daily';
import { t } from '@/core/i18n';
import { appUrl, isApplePlatform, shareApp } from '@/core/share';
import { showToast } from '@/core/toast';
import { visibleGames } from '@/games/layout';
// Read once per visit – storage is not reactive, and the home view remounts on navigation.
const saved = Object.fromEntries(visibleGames.value.map((game) => [game.id, game.hasSavedGame()]));
/**
 * The daily puzzles (plan 19): the games whose puzzle of today is still open – without the
 * games switched off in the game's settings, the longest current streak first (a streak
 * still running from yesterday is the one most worth keeping).
 */
const withDaily = visibleGames.value.filter((game) => game.seeded && isDailyOnHome(game.id));
const openDailies = byStreak(withDaily.filter((game) => !dailyResult(game.id)));
const streaks = Object.fromEntries(openDailies.map((game) => [game.id, dailySummary(game.id).current]));
/** Share icon in the style of the user's operating system. */
const shareIcon = isApplePlatform() ? 'share' : 'shareNodes';
async function share() {
    const outcome = await shareApp(t('app.name'), t('share.text'));
    if (outcome === 'copied')
        showToast(t('share.copied'));
    else if (outcome === 'failed')
        showToast(t('share.failed', { url: appUrl() }), 6000);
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
const __VLS_dotValueBindings = () => ({
    withDaily: {},
    openDailies: {},
    streaks: {},
    saved: {},
});
const __VLS_template = () => {
    const { withDaily, openDailies, streaks, saved } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['game-card']} */ ;
    /** @type {__VLS_StyleScopedClasses['today__item']} */ ;
    /** @type {__VLS_StyleScopedClasses['footer__sep']} */ ;
    const __VLS_0 = AppBar || AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({}));
    const __VLS_2 = __VLS_1({}, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    {
        const { title: __VLS_6 } = __VLS_nonNull(__VLS_3.slots);
        __VLS_asFunctionalElement1(__VLS_intrinsics.h1, __VLS_intrinsics.h1)({
            ...{ class: "brand" },
        });
        /** @type {__VLS_StyleScopedClasses['brand']} */ ;
        (__VLS_unwrap(t, {})[0]('app.name'));
        // @ts-ignore
        [t,];
    }
    {
        const { actions: __VLS_7 } = __VLS_nonNull(__VLS_3.slots);
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (share) },
            type: "button",
            ...{ class: "icon-btn" },
            'aria-label': (__VLS_unwrap(t, {})[0]('share.button')),
        });
        /** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
        const __VLS_8 = AppIcon;
        // @ts-ignore
        const __VLS_9 = __VLS_asFunctionalComponent1(__VLS_8, new {}({
            // @ts-ignore
            name: (__VLS_unwrap(shareIcon, {})[0]),
        }));
        const __VLS_10 = __VLS_9({
            name: (__VLS_unwrap(shareIcon, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_9));
        let __VLS_13;
        /** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
        RouterLink;
        // @ts-ignore
        const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new {}({
            // @ts-ignore
            to: "/stats",
            // @ts-ignore
            ...{ class: "icon-btn" },
            // @ts-ignore
            'aria-label': (__VLS_unwrap(t, {})[0]('common.stats')),
        }));
        const __VLS_15 = __VLS_14({
            to: "/stats",
            ...{ class: "icon-btn" },
            'aria-label': (__VLS_unwrap(t, {})[0]('common.stats')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_14));
        /** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
        var __VLS_16;
        const { default: __VLS_18 } = __VLS_nonNull(__VLS_16.slots);
        const __VLS_19 = AppIcon;
        // @ts-ignore
        const __VLS_20 = __VLS_asFunctionalComponent1(__VLS_19, new {}({
            // @ts-ignore
            name: "stats",
        }));
        const __VLS_21 = __VLS_20({
            name: "stats",
        }, ...__VLS_functionalComponentArgsRest(__VLS_20));
        // @ts-ignore
        [t, t, shareIcon,];
        let __VLS_24;
        /** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
        RouterLink;
        // @ts-ignore
        const __VLS_25 = __VLS_asFunctionalComponent1(__VLS_24, new {}({
            // @ts-ignore
            to: "/settings",
            // @ts-ignore
            ...{ class: "icon-btn" },
            // @ts-ignore
            'aria-label': (__VLS_unwrap(t, {})[0]('common.settings')),
        }));
        const __VLS_26 = __VLS_25({
            to: "/settings",
            ...{ class: "icon-btn" },
            'aria-label': (__VLS_unwrap(t, {})[0]('common.settings')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_25));
        /** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
        var __VLS_27;
        const { default: __VLS_29 } = __VLS_nonNull(__VLS_27.slots);
        const __VLS_30 = AppIcon;
        // @ts-ignore
        const __VLS_31 = __VLS_asFunctionalComponent1(__VLS_30, new {}({
            // @ts-ignore
            name: "settings",
        }));
        const __VLS_32 = __VLS_31({
            name: "settings",
        }, ...__VLS_functionalComponentArgsRest(__VLS_31));
        // @ts-ignore
        [t,];
        // @ts-ignore
        [];
    }
    // @ts-ignore
    [];
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "page" },
    });
    /** @type {__VLS_StyleScopedClasses['page']} */ ;
    const __VLS_35 = InstallButton;
    // @ts-ignore
    const __VLS_36 = __VLS_asFunctionalComponent1(__VLS_35, new {}({}));
    const __VLS_37 = __VLS_36({}, ...__VLS_functionalComponentArgsRest(__VLS_36));
    if (withDaily.value.length) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
            ...{ class: "today" },
            'aria-label': (__VLS_unwrap(t, {})[0]('daily.home')),
        });
        /** @type {__VLS_StyleScopedClasses['today']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
            ...{ class: "today__title" },
        });
        /** @type {__VLS_StyleScopedClasses['today__title']} */ ;
        const __VLS_40 = AppIcon;
        // @ts-ignore
        const __VLS_41 = __VLS_asFunctionalComponent1(__VLS_40, new {}({
            // @ts-ignore
            name: "calendar",
            // @ts-ignore
            size: (20),
        }));
        const __VLS_42 = __VLS_41({
            name: "calendar",
            size: (20),
        }, ...__VLS_functionalComponentArgsRest(__VLS_41));
        (__VLS_unwrap(t, {})[0]('daily.home'));
        if (openDailies.value.length) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.ul, __VLS_intrinsics.ul)({
                ...{ class: "today__list" },
            });
            /** @type {__VLS_StyleScopedClasses['today__list']} */ ;
            const __VLS_45 = __VLS_tryAsConstant((openDailies.value));
            for (const [game] of __VLS_vFor(__VLS_nonNull(__VLS_45))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
                    key: (game.id),
                });
                let __VLS_46;
                /** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
                RouterLink;
                // @ts-ignore
                const __VLS_47 = __VLS_asFunctionalComponent1(__VLS_46, new {}({
                    // @ts-ignore
                    to: ({ name: game.id }),
                    // @ts-ignore
                    ...{ class: "today__item" },
                    // @ts-ignore
                    ...{ style: ({ '--card-accent': `var(--game-${game.id})` }) },
                }));
                const __VLS_48 = __VLS_47({
                    to: ({ name: game.id }),
                    ...{ class: "today__item" },
                    ...{ style: ({ '--card-accent': `var(--game-${game.id})` }) },
                }, ...__VLS_functionalComponentArgsRest(__VLS_47));
                /** @type {__VLS_StyleScopedClasses['today__item']} */ ;
                var __VLS_49;
                const { default: __VLS_51 } = __VLS_nonNull(__VLS_49.slots);
                const __VLS_52 = GameArt;
                // @ts-ignore
                const __VLS_53 = __VLS_asFunctionalComponent1(__VLS_52, new {}({
                    // @ts-ignore
                    game: (game.id),
                }));
                const __VLS_54 = __VLS_53({
                    game: (game.id),
                }, ...__VLS_functionalComponentArgsRest(__VLS_53));
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
                (__VLS_unwrap(t, {})[0](`${game.id}.name`));
                if (streaks.value[game.id]) {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                        ...{ class: "today__streak" },
                    });
                    /** @type {__VLS_StyleScopedClasses['today__streak']} */ ;
                    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                        'aria-hidden': "true",
                    });
                    (__VLS_unwrap(t, {})[0]('stats.days', { n: streaks.value[game.id] }));
                    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                        ...{ class: "visually-hidden" },
                    });
                    /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
                    (__VLS_unwrap(t, {})[0]('daily.streak', { n: streaks.value[game.id] }));
                }
                // @ts-ignore
                [t, t, t, t, t, withDaily, openDailies, openDailies, streaks, streaks, streaks,];
                // @ts-ignore
                [];
            }
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "today__done" },
            });
            /** @type {__VLS_StyleScopedClasses['today__done']} */ ;
            (__VLS_unwrap(t, {})[0]('daily.homeDone'));
        }
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.ul, __VLS_intrinsics.ul)({
        ...{ class: "games" },
    });
    /** @type {__VLS_StyleScopedClasses['games']} */ ;
    const __VLS_57 = __VLS_tryAsConstant((__VLS_unwrap(visibleGames, {})[0]));
    for (const [game] of __VLS_vFor(__VLS_nonNull(__VLS_57))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
            key: (game.id),
        });
        let __VLS_58;
        /** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
        RouterLink;
        // @ts-ignore
        const __VLS_59 = __VLS_asFunctionalComponent1(__VLS_58, new {}({
            // @ts-ignore
            to: ({ name: game.id }),
            // @ts-ignore
            ...{ class: "game-card" },
            // @ts-ignore
            ...{ style: ({ '--card-accent': `var(--game-${game.id})` }) },
        }));
        const __VLS_60 = __VLS_59({
            to: ({ name: game.id }),
            ...{ class: "game-card" },
            ...{ style: ({ '--card-accent': `var(--game-${game.id})` }) },
        }, ...__VLS_functionalComponentArgsRest(__VLS_59));
        /** @type {__VLS_StyleScopedClasses['game-card']} */ ;
        var __VLS_61;
        const { default: __VLS_63 } = __VLS_nonNull(__VLS_61.slots);
        const __VLS_64 = GameArt;
        // @ts-ignore
        const __VLS_65 = __VLS_asFunctionalComponent1(__VLS_64, new {}({
            // @ts-ignore
            game: (game.id),
        }));
        const __VLS_66 = __VLS_65({
            game: (game.id),
        }, ...__VLS_functionalComponentArgsRest(__VLS_65));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "game-card__text" },
        });
        /** @type {__VLS_StyleScopedClasses['game-card__text']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "game-card__name" },
        });
        /** @type {__VLS_StyleScopedClasses['game-card__name']} */ ;
        (__VLS_unwrap(t, {})[0](`${game.id}.name`));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "game-card__tagline" },
        });
        /** @type {__VLS_StyleScopedClasses['game-card__tagline']} */ ;
        (__VLS_unwrap(t, {})[0](`${game.id}.tagline`));
        if (saved.value[game.id]) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "game-card__badge" },
            });
            /** @type {__VLS_StyleScopedClasses['game-card__badge']} */ ;
            (__VLS_unwrap(t, {})[0]('home.continue'));
        }
        // @ts-ignore
        [t, t, t, t, visibleGames, saved,];
        // @ts-ignore
        [];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.footer, __VLS_intrinsics.footer)({
        ...{ class: "footer" },
    });
    /** @type {__VLS_StyleScopedClasses['footer']} */ ;
    let __VLS_69;
    /** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
    RouterLink;
    // @ts-ignore
    const __VLS_70 = __VLS_asFunctionalComponent1(__VLS_69, new {}({
        // @ts-ignore
        to: "/privacy",
        // @ts-ignore
        ...{ class: "footer__link" },
    }));
    const __VLS_71 = __VLS_70({
        to: "/privacy",
        ...{ class: "footer__link" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_70));
    /** @type {__VLS_StyleScopedClasses['footer__link']} */ ;
    var __VLS_72;
    const { default: __VLS_74 } = __VLS_nonNull(__VLS_72.slots);
    (__VLS_unwrap(t, {})[0]('privacy.link'));
    // @ts-ignore
    [t,];
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "footer__sep" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['footer__sep']} */ ;
    let __VLS_75;
    /** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
    RouterLink;
    // @ts-ignore
    const __VLS_76 = __VLS_asFunctionalComponent1(__VLS_75, new {}({
        // @ts-ignore
        to: "/imprint",
        // @ts-ignore
        ...{ class: "footer__link" },
    }));
    const __VLS_77 = __VLS_76({
        to: "/imprint",
        ...{ class: "footer__link" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_76));
    /** @type {__VLS_StyleScopedClasses['footer__link']} */ ;
    var __VLS_78;
    const { default: __VLS_80 } = __VLS_nonNull(__VLS_78.slots);
    (__VLS_unwrap(t, {})[0]('imprint.link'));
    // @ts-ignore
    [t,];
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
