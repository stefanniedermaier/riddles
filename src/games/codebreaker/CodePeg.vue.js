/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed } from 'vue';
import { resolvedTheme } from '@/core/theme';
import { pegColor, shapeColor } from './palette';
const { defineProps, } = {};
const props = defineProps();
const fill = computed(() => (props.color === null ? undefined : pegColor(resolvedTheme.value, props.color)));
const shape = computed(() => (props.color === null ? undefined : shapeColor(resolvedTheme.value, props.color)));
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
const __VLS_dotValueBindings = () => ({
    SHAPES: {},
});
const __VLS_template = () => {
    const { SHAPES } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['peg__disc']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "peg" },
        viewBox: "0 0 24 24",
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['peg']} */ ;
    if (__VLS_ctx.hidden) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            ...{ class: "peg__hidden" },
            cx: "12",
            cy: "12",
            r: "10.5",
        });
        /** @type {__VLS_StyleScopedClasses['peg__hidden']} */ ;
    }
    if (__VLS_ctx.hidden) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.text, __VLS_intrinsics.text)({
            ...{ class: "peg__question" },
            x: "12",
            y: "16.5",
            'text-anchor': "middle",
        });
        /** @type {__VLS_StyleScopedClasses['peg__question']} */ ;
    }
    else if (__VLS_ctx.color === null) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            ...{ class: "peg__hole" },
            cx: "12",
            cy: "12",
            r: "10.5",
        });
        /** @type {__VLS_StyleScopedClasses['peg__hole']} */ ;
    }
    else {
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            ...{ class: "peg__disc" },
            cx: "12",
            cy: "12",
            r: "10.8",
            fill: (__VLS_unwrap(fill, {})[0]),
        });
        /** @type {__VLS_StyleScopedClasses['peg__disc']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: (SHAPES.value[__VLS_ctx.color]),
            fill: (__VLS_unwrap(shape, {})[0]),
        });
    }
    // @ts-ignore
    [hidden, hidden, color, color, fill, SHAPES, shape,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
