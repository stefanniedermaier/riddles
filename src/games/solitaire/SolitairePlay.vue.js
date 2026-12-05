/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import CardGameView from '@/components/cards/CardGameView.vue';
import { solitaire } from './game';
const { defineProps, } = {};
const __VLS_props = defineProps();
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
    const __VLS_0 = CardGameView;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        game: (__VLS_unwrap(solitaire, {})[0]),
        // @ts-ignore
        newGame: (__VLS_ctx.newGame),
        // @ts-ignore
        seed: (__VLS_ctx.seed),
        // @ts-ignore
        daily: (__VLS_ctx.daily),
    }));
    const __VLS_2 = __VLS_1({
        game: (__VLS_unwrap(solitaire, {})[0]),
        newGame: (__VLS_ctx.newGame),
        seed: (__VLS_ctx.seed),
        daily: (__VLS_ctx.daily),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    // @ts-ignore
    [solitaire, newGame, seed, daily,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
