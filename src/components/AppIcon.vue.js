/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
/**
 * An inline SVG icon from `icons.ts`, decorative (`aria-hidden`); `size` in pixels.
 */
import { computed } from 'vue';
import { icons } from './icons';
const { defineProps, withDefaults, } = {};
const props = withDefaults(defineProps(), {
    size: 24,
});
const paths = computed(() => icons[props.name]);
const __VLS_defaults = {
    size: 24,
};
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
const __VLS_template = () => {
    void {};
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "app-icon" },
        width: (__VLS_ctx.size),
        height: (__VLS_ctx.size),
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: "currentColor",
        'stroke-width': "2",
        'stroke-linecap': "round",
        'stroke-linejoin': "round",
        'aria-hidden': "true",
        focusable: "false",
    });
    /** @type {__VLS_StyleScopedClasses['app-icon']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(paths, {})[0]));
    for (const [path, i] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            key: (i),
            d: (path.d),
            fill: (path.fill ? 'currentColor' : 'none'),
            stroke: (path.fill ? 'none' : 'currentColor'),
        });
        // @ts-ignore
        [size, size, paths,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
    props: {},
});
export default {};
