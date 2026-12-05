/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onMounted, shallowRef } from 'vue';
import { gameName, gameTagline } from '@/core/i18n';
import GameBackdrop from './GameBackdrop.vue';
import GameArt from './GameArt.vue';
import LobbyShared from './LobbyShared.vue';
const { defineProps, withDefaults, } = {};
const props = withDefaults(defineProps(), { tint: true });
/** Positions (%), sizes (px) and rotations of the small illustrations. */
const FLOATERS = [
    { x: 6, y: 14, size: 34, rot: -18 },
    { x: 84, y: 8, size: 40, rot: 14 },
    { x: 72, y: 62, size: 30, rot: -8 },
    { x: 92, y: 58, size: 26, rot: 22 },
    { x: 2, y: 66, size: 28, rot: 10 },
];
/** Card games share one felt table look. */
const CARD_GAMES = new Set(['solitaire', 'spider', 'freecell', 'tripeaks']);
const theme = computed(() => (CARD_GAMES.has(props.game) ? 'cards' : props.game));
const color = computed(() => `var(--game-${props.game})`);
/**
 * The registry is loaded lazily: it imports every game module, and those import this lobby
 * component – a static import would be circular. It brings the challenge of a shared link and
 * the daily puzzle (`LobbyShared`).
 */
const descriptor = shallowRef(null);
onMounted(async () => {
    const { games } = await import('@/games/registry');
    descriptor.value = games.find((candidate) => candidate?.id === props.game) ?? null;
});
const __VLS_defaults = { tint: true };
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
const __VLS_dotValueBindings = () => ({
    descriptor: {},
});
const __VLS_template = () => {
    const { descriptor } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['hero']} */ ;
    /** @type {__VLS_StyleScopedClasses['hero']} */ ;
    /** @type {__VLS_StyleScopedClasses['hero__floater']} */ ;
    /** @type {__VLS_StyleScopedClasses['hero__badge']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-art']} */ ;
    if (__VLS_ctx.tint) {
        const __VLS_0 = GameBackdrop;
        // @ts-ignore
        const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
            // @ts-ignore
            game: (__VLS_ctx.game),
        }));
        const __VLS_2 = __VLS_1({
            game: (__VLS_ctx.game),
        }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "hero" },
        'data-theme-game': (__VLS_unwrap(theme, {})[0]),
        ...{ style: ({ '--hero': __VLS_unwrap(color, {})[0] }) },
    });
    /** @type {__VLS_StyleScopedClasses['hero']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "hero__floaters" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['hero__floaters']} */ ;
    const __VLS_5 = __VLS_tryAsConstant((__VLS_unwrap(FLOATERS, {})[0]));
    for (const [f, i] of __VLS_vFor(__VLS_nonNull(__VLS_5))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            key: (i),
            ...{ class: "hero__floater" },
            ...{ style: ({
                    left: `${f.x}%`,
                    top: `${f.y}%`,
                    width: `${f.size}px`,
                    height: `${f.size}px`,
                    '--rot': `${f.rot}deg`,
                }) },
        });
        /** @type {__VLS_StyleScopedClasses['hero__floater']} */ ;
        const __VLS_6 = GameArt;
        // @ts-ignore
        const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new {}({
            // @ts-ignore
            game: (__VLS_ctx.game),
        }));
        const __VLS_8 = __VLS_7({
            game: (__VLS_ctx.game),
        }, ...__VLS_functionalComponentArgsRest(__VLS_7));
        // @ts-ignore
        [tint, game, game, theme, color, FLOATERS,];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "hero__badge" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['hero__badge']} */ ;
    const __VLS_11 = GameArt;
    // @ts-ignore
    const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new {}({
        // @ts-ignore
        game: (__VLS_ctx.game),
    }));
    const __VLS_13 = __VLS_12({
        game: (__VLS_ctx.game),
    }, ...__VLS_functionalComponentArgsRest(__VLS_12));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "hero__text" },
    });
    /** @type {__VLS_StyleScopedClasses['hero__text']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "hero__title" },
    });
    /** @type {__VLS_StyleScopedClasses['hero__title']} */ ;
    (__VLS_unwrap(gameName, {})[0](__VLS_ctx.game));
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "hero__tagline" },
    });
    /** @type {__VLS_StyleScopedClasses['hero__tagline']} */ ;
    (__VLS_unwrap(gameTagline, {})[0](__VLS_ctx.game));
    if (descriptor.value) {
        const __VLS_16 = LobbyShared;
        // @ts-ignore
        const __VLS_17 = __VLS_asFunctionalComponent1(__VLS_16, new {}({
            // @ts-ignore
            game: (descriptor.value),
        }));
        const __VLS_18 = __VLS_17({
            game: (descriptor.value),
        }, ...__VLS_functionalComponentArgsRest(__VLS_17));
    }
    // @ts-ignore
    [game, game, game, gameName, gameTagline, descriptor, descriptor,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
    props: {},
});
export default {};
