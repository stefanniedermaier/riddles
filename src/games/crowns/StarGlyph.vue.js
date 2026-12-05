/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { ensureSvgDefs } from '@/core/svgDefs';
const { defineProps, } = {};
const __VLS_props = defineProps();
const goldId = 'star-gold';
const redId = 'star-red';
const STAR = 'M16.00 3.50 L19.29 12.47 L28.84 12.83 L21.33 18.73 L23.94 27.92 L16.00 22.60 L8.06 27.92 L10.67 18.73 L3.16 12.83 L12.71 12.47Z';
/** Gradients shared by every instance on the page (core/svgDefs.ts). */
ensureSvgDefs('star-glyph-defs', `
<radialGradient id="star-gold" cx="0.4" cy="0.3" r="0.8">
<stop offset="0" stop-color="#fff6b0" />
<stop offset="0.5" stop-color="#ffc21a" />
<stop offset="1" stop-color="#d97a00" />
</radialGradient>
<radialGradient id="star-red" cx="0.4" cy="0.3" r="0.8">
<stop offset="0" stop-color="#ffb0b8" />
<stop offset="0.5" stop-color="#f2263f" />
<stop offset="1" stop-color="#9c0a1e" />
</radialGradient>`);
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
        ...{ class: "star-glyph" },
        ...{ class: ({ 'star-glyph--ghost': __VLS_ctx.ghost }) },
        viewBox: "0 0 32 32",
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['star-glyph']} */ ;
    /** @type {__VLS_StyleScopedClasses['star-glyph--ghost']} */ ;
    if (__VLS_ctx.ghost) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: (__VLS_unwrap(STAR, {})[0]),
            fill: "currentColor",
            stroke: "var(--color-surface)",
            'stroke-width': "1.6",
            'stroke-linejoin': "round",
            'paint-order': "stroke",
        });
    }
    else {
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: (__VLS_unwrap(STAR, {})[0]),
            ...{ class: "star-glyph__shadow" },
            transform: "translate(0 1.2)",
        });
        /** @type {__VLS_StyleScopedClasses['star-glyph__shadow']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: (__VLS_unwrap(STAR, {})[0]),
            fill: (`url(#${__VLS_ctx.conflict ? __VLS_unwrap(redId, {})[0] : __VLS_unwrap(goldId, {})[0]})`),
            ...{ class: "star-glyph__body" },
        });
        /** @type {__VLS_StyleScopedClasses['star-glyph__body']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M12.6 13.6 L15.2 6.9 L16.4 10.6Z",
            ...{ class: "star-glyph__shine" },
        });
        /** @type {__VLS_StyleScopedClasses['star-glyph__shine']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            cx: "20.6",
            cy: "16.4",
            r: "1.1",
            ...{ class: "star-glyph__sparkle" },
        });
        /** @type {__VLS_StyleScopedClasses['star-glyph__sparkle']} */ ;
    }
    // @ts-ignore
    [ghost, ghost, STAR, STAR, STAR, conflict, redId, goldId,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
