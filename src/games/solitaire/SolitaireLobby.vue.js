/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import CardGameLobby from '@/components/cards/CardGameLobby.vue';
import { solitaire } from './game';
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
const __VLS_template = () => {
    const __VLS_0 = CardGameLobby;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        game: (__VLS_unwrap(solitaire, {})[0]),
    }));
    const __VLS_2 = __VLS_1({
        game: (__VLS_unwrap(solitaire, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    // @ts-ignore
    [solitaire,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
