/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import ObstacleArt from './ObstacleArt.vue';
import ShapePiece from './ShapePiece.vue';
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
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "pot-art" },
    });
    /** @type {__VLS_StyleScopedClasses['pot-art']} */ ;
    const __VLS_0 = ObstacleArt;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        type: "pot",
        // @ts-ignore
        kind: (__VLS_ctx.kind),
    }));
    const __VLS_2 = __VLS_1({
        type: "pot",
        kind: (__VLS_ctx.kind),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "pot-art__fruit" },
    });
    /** @type {__VLS_StyleScopedClasses['pot-art__fruit']} */ ;
    const __VLS_5 = ShapePiece;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        kind: (__VLS_ctx.kind),
        // @ts-ignore
        special: "none",
    }));
    const __VLS_7 = __VLS_6({
        kind: (__VLS_ctx.kind),
        special: "none",
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    // @ts-ignore
    [kind, kind,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
