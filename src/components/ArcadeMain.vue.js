/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import GameBackdrop from '@/components/GameBackdrop.vue';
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
    void {};
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "arcade-main" },
    });
    /** @type {__VLS_StyleScopedClasses['arcade-main']} */ ;
    if (__VLS_ctx.backdrop) {
        const __VLS_0 = GameBackdrop;
        // @ts-ignore
        const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
            // @ts-ignore
            game: (__VLS_ctx.backdrop),
        }));
        const __VLS_2 = __VLS_1({
            game: (__VLS_ctx.backdrop),
        }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    }
    var __VLS_5 = {};
    var __VLS_6 = __VLS_5;
    // @ts-ignore
    [backdrop, backdrop,];
    return {
        __VLS_Slots: {},
    };
};
void [__VLS_template, {}];
const __VLS_base = (await import('vue')).defineComponent({
    __typeProps: {},
});
const __VLS_export = {};
export default {};
