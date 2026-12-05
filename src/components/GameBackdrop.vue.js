/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed } from 'vue';
import { useGameAccent } from '@/core/gameAccent';
const { defineProps, } = {};
const props = defineProps();
useGameAccent(() => props.game);
/** Card games share one felt table look. */
const CARD_GAMES = new Set(['solitaire', 'spider', 'freecell', 'tripeaks']);
const theme = computed(() => (CARD_GAMES.has(props.game) ? 'cards' : props.game));
const __VLS_ctx = {
    ...{},
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
const __VLS_template = () => {
    void {};
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
        ...{ class: "game-backdrop" },
        'data-theme-game': (__VLS_unwrap(theme, {})[0]),
        ...{ style: ({ '--hero': `var(--game-${__VLS_ctx.game})` }) },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['game-backdrop']} */ ;
    // @ts-ignore
    [theme, game,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
