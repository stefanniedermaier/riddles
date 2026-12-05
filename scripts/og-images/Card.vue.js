import { computed } from 'vue';
import GameArt from '@/components/GameArt.vue';
import { gameName, t } from '@/core/i18n';
import { settings } from '@/core/settings';
const { defineProps, } = {};
const props = defineProps();
settings.value.locale = props.locale;
const isApp = computed(() => props.game === 'app');
const id = computed(() => props.game);
const accent = computed(() => (isApp.value ? 'var(--color-accent)' : `var(--game-${props.game})`));
/** The app logo from public/ (served below the base path). */
const logoUrl = `${import.meta.env.BASE_URL}logo.svg`;
/** The app card shows a grid of game logos: a row each of puzzles, card games and arcade. */
const gridGames = ['sudoku', 'nonogram', 'crowns', 'solitaire', 'freecell', 'tripeaks', 'snake', 'caveflyer', 'tiltmaze'];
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
const __VLS_dotValueBindings = () => ({
    isApp: {},
    games: {},
});
const __VLS_template = () => {
    const { isApp, games } = __VLS_dotValueBindings();
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "card" },
        ...{ style: ({ '--card-accent': __VLS_unwrap(accent, {})[0] }) },
    });
    /** @type {__VLS_StyleScopedClasses['card']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "card__art" },
    });
    /** @type {__VLS_StyleScopedClasses['card__art']} */ ;
    if (isApp.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "card__grid" },
        });
        /** @type {__VLS_StyleScopedClasses['card__grid']} */ ;
        const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(gridGames, {})[0]));
        for (const [g] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
            const __VLS_1 = GameArt;
            // @ts-ignore
            const __VLS_2 = __VLS_asFunctionalComponent1(__VLS_1, new {}({
                // @ts-ignore
                key: (g),
                // @ts-ignore
                game: (g),
                // @ts-ignore
                ...{ style: ({ width: '104px', height: '104px' }) },
            }));
            const __VLS_3 = __VLS_2({
                key: (g),
                game: (g),
                ...{ style: ({ width: '104px', height: '104px' }) },
            }, ...__VLS_functionalComponentArgsRest(__VLS_2));
            // @ts-ignore
            [accent, isApp, gridGames,];
        }
    }
    else {
        const __VLS_6 = GameArt;
        // @ts-ignore
        const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new {}({
            // @ts-ignore
            game: (__VLS_unwrap(id, {})[0]),
            // @ts-ignore
            ...{ style: ({ width: '300px', height: '300px' }) },
        }));
        const __VLS_8 = __VLS_7({
            game: (__VLS_unwrap(id, {})[0]),
            ...{ style: ({ width: '300px', height: '300px' }) },
        }, ...__VLS_functionalComponentArgsRest(__VLS_7));
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "card__text" },
    });
    /** @type {__VLS_StyleScopedClasses['card__text']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "card__brand" },
    });
    /** @type {__VLS_StyleScopedClasses['card__brand']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.img)({
        src: (__VLS_unwrap(logoUrl, {})[0]),
        alt: "",
        ...{ class: "card__app-logo" },
    });
    /** @type {__VLS_StyleScopedClasses['card__app-logo']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.h1, __VLS_intrinsics.h1)({
        ...{ class: "card__name" },
    });
    /** @type {__VLS_StyleScopedClasses['card__name']} */ ;
    (isApp.value ? __VLS_unwrap(t, {})[0]('seo.cardTitle', { n: games.value.length }) : __VLS_unwrap(gameName, {})[0](__VLS_unwrap(id, {})[0]));
    if (isApp.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "card__kinds" },
        });
        /** @type {__VLS_StyleScopedClasses['card__kinds']} */ ;
        (__VLS_unwrap(t, {})[0]('seo.cardKinds'));
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "card__claim" },
    });
    /** @type {__VLS_StyleScopedClasses['card__claim']} */ ;
    (__VLS_unwrap(t, {})[0]('seo.cardClaim'));
    // @ts-ignore
    [isApp, isApp, id, id, logoUrl, t, t, t, games, gameName,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
