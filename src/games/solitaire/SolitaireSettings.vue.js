/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import CardGameSettings from '@/components/cards/CardGameSettings.vue';
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
void {};
void {};
const __VLS_dotValueBindings = () => ({
    solitaire: {},
});
const __VLS_template = () => {
    const { solitaire } = __VLS_dotValueBindings();
    const __VLS_0 = CardGameSettings;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        settings: (solitaire.value.settings),
        // @ts-ignore
        options: (solitaire.value.options),
    }));
    const __VLS_2 = __VLS_1({
        settings: (solitaire.value.settings),
        options: (solitaire.value.options),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    // @ts-ignore
    [solitaire, solitaire,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
