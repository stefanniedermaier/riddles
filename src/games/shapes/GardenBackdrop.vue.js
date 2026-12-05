/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { useGameAccent } from '@/core/gameAccent';
/**
 * The garden scene behind the Shapes board: sky, sun (moon in dark mode), drifting clouds,
 * rolling hills, a picket fence, bushes in the corners and a flower bed in front.
 *
 * Built from layers so it adapts to any screen: the sky is a CSS gradient, the hills are
 * stretched to the full width (soft curves survive that), fence and flower bed repeat
 * horizontally, and the bushes keep their aspect ratio in the bottom corners.
 * Purely decorative and fixed behind the page.
 */
useGameAccent(() => 'shapes');
const FLOWERS = [
    { x: 6, y: 34, c: '#ff6fa0' },
    { x: 22, y: 26, c: '#ffd23f' },
    { x: 38, y: 36, c: '#ffffff' },
    { x: 54, y: 24, c: '#ff8a3d' },
    { x: 70, y: 34, c: '#c58cff' },
    { x: 86, y: 27, c: '#ff6fa0' },
    { x: 98, y: 38, c: '#ffd23f' },
];
const BUSH_FLOWERS = [
    { x: 40, y: 70, c: '#ff6fa0' },
    { x: 70, y: 40, c: '#ffffff' },
    { x: 100, y: 78, c: '#ffd23f' },
    { x: 120, y: 52, c: '#ff6fa0' },
    { x: 55, y: 100, c: '#ffffff' },
    { x: 150, y: 96, c: '#c58cff' },
    { x: 25, y: 110, c: '#ffd23f' },
];
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
const __VLS_template = () => {
    void {};
    /** @type {__VLS_StyleScopedClasses['garden']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__sun']} */ ;
    /** @type {__VLS_StyleScopedClasses['fence__picket']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__cloud']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__butterfly']} */ ;
    /** @type {__VLS_StyleScopedClasses['wings']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__butterfly']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__cloud']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__butterfly']} */ ;
    /** @type {__VLS_StyleScopedClasses['wings']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__cloud--a']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__cloud--b']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__cloud--c']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "garden" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['garden']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
        ...{ class: "garden__sky" },
    });
    /** @type {__VLS_StyleScopedClasses['garden__sky']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
        ...{ class: "garden__sun" },
    });
    /** @type {__VLS_StyleScopedClasses['garden__sun']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "garden__cloud garden__cloud--a" },
        viewBox: "0 0 120 50",
    });
    /** @type {__VLS_StyleScopedClasses['garden__cloud']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__cloud--a']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M14 42Q2 42 4 32Q6 22 20 24Q24 8 42 10Q56 0 70 12Q86 6 92 20Q112 18 114 32Q116 44 100 42Z",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "garden__cloud garden__cloud--b" },
        viewBox: "0 0 120 50",
    });
    /** @type {__VLS_StyleScopedClasses['garden__cloud']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__cloud--b']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M14 42Q2 42 4 32Q6 22 20 24Q24 8 42 10Q56 0 70 12Q86 6 92 20Q112 18 114 32Q116 44 100 42Z",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "garden__cloud garden__cloud--c" },
        viewBox: "0 0 120 50",
    });
    /** @type {__VLS_StyleScopedClasses['garden__cloud']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__cloud--c']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M14 42Q2 42 4 32Q6 22 20 24Q24 8 42 10Q56 0 70 12Q86 6 92 20Q112 18 114 32Q116 44 100 42Z",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "garden__hills" },
        viewBox: "0 0 400 300",
        preserveAspectRatio: "none",
    });
    /** @type {__VLS_StyleScopedClasses['garden__hills']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M0 70Q60 20 130 52Q200 84 270 40Q340 0 400 46V300H0Z",
        ...{ class: "hill hill--far" },
    });
    /** @type {__VLS_StyleScopedClasses['hill']} */ ;
    /** @type {__VLS_StyleScopedClasses['hill--far']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M0 110Q80 64 170 98Q260 132 330 86Q370 62 400 80V300H0Z",
        ...{ class: "hill hill--mid" },
    });
    /** @type {__VLS_StyleScopedClasses['hill']} */ ;
    /** @type {__VLS_StyleScopedClasses['hill--mid']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M0 160Q100 120 210 150Q310 176 400 136V300H0Z",
        ...{ class: "hill hill--near" },
    });
    /** @type {__VLS_StyleScopedClasses['hill']} */ ;
    /** @type {__VLS_StyleScopedClasses['hill--near']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "garden__fence" },
    });
    /** @type {__VLS_StyleScopedClasses['garden__fence']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.defs, __VLS_intrinsics.defs)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.pattern, __VLS_intrinsics.pattern)({
        id: "garden-picket",
        width: "24",
        height: "46",
        patternUnits: "userSpaceOnUse",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        x: "0",
        y: "15",
        width: "24",
        height: "6",
        ...{ class: "fence__shade" },
    });
    /** @type {__VLS_StyleScopedClasses['fence__shade']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        x: "0",
        y: "31",
        width: "24",
        height: "6",
        ...{ class: "fence__shade" },
    });
    /** @type {__VLS_StyleScopedClasses['fence__shade']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M6 8L12 2L18 8V46H6Z",
        ...{ class: "fence__picket" },
    });
    /** @type {__VLS_StyleScopedClasses['fence__picket']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        x: "0",
        y: "14",
        width: "24",
        height: "5",
        ...{ class: "fence__rail" },
    });
    /** @type {__VLS_StyleScopedClasses['fence__rail']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        x: "0",
        y: "30",
        width: "24",
        height: "5",
        ...{ class: "fence__rail" },
    });
    /** @type {__VLS_StyleScopedClasses['fence__rail']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        width: "100%",
        height: "100%",
        fill: "url(#garden-picket)",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
        ...{ class: "garden__lawn" },
    });
    /** @type {__VLS_StyleScopedClasses['garden__lawn']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "garden__bush garden__bush--left" },
        viewBox: "0 0 180 150",
    });
    /** @type {__VLS_StyleScopedClasses['garden__bush']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__bush--left']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "30",
        cy: "110",
        r: "44",
        ...{ class: "bush bush--dark" },
    });
    /** @type {__VLS_StyleScopedClasses['bush']} */ ;
    /** @type {__VLS_StyleScopedClasses['bush--dark']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "80",
        cy: "80",
        r: "50",
        ...{ class: "bush" },
    });
    /** @type {__VLS_StyleScopedClasses['bush']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "130",
        cy: "112",
        r: "40",
        ...{ class: "bush bush--dark" },
    });
    /** @type {__VLS_StyleScopedClasses['bush']} */ ;
    /** @type {__VLS_StyleScopedClasses['bush--dark']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "50",
        cy: "64",
        r: "34",
        ...{ class: "bush bush--light" },
    });
    /** @type {__VLS_StyleScopedClasses['bush']} */ ;
    /** @type {__VLS_StyleScopedClasses['bush--light']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "105",
        cy: "58",
        r: "28",
        ...{ class: "bush bush--light" },
    });
    /** @type {__VLS_StyleScopedClasses['bush']} */ ;
    /** @type {__VLS_StyleScopedClasses['bush--light']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(BUSH_FLOWERS, {})[0]));
    for (const [f, i] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            key: (i),
            cx: (f.x),
            cy: (f.y),
            r: "6",
            fill: (f.c),
            ...{ class: "bush__flower" },
        });
        /** @type {__VLS_StyleScopedClasses['bush__flower']} */ ;
        // @ts-ignore
        [BUSH_FLOWERS,];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "garden__bush garden__bush--right" },
        viewBox: "0 0 180 150",
    });
    /** @type {__VLS_StyleScopedClasses['garden__bush']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__bush--right']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "30",
        cy: "110",
        r: "44",
        ...{ class: "bush bush--dark" },
    });
    /** @type {__VLS_StyleScopedClasses['bush']} */ ;
    /** @type {__VLS_StyleScopedClasses['bush--dark']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "80",
        cy: "80",
        r: "50",
        ...{ class: "bush" },
    });
    /** @type {__VLS_StyleScopedClasses['bush']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "130",
        cy: "112",
        r: "40",
        ...{ class: "bush bush--dark" },
    });
    /** @type {__VLS_StyleScopedClasses['bush']} */ ;
    /** @type {__VLS_StyleScopedClasses['bush--dark']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "50",
        cy: "64",
        r: "34",
        ...{ class: "bush bush--light" },
    });
    /** @type {__VLS_StyleScopedClasses['bush']} */ ;
    /** @type {__VLS_StyleScopedClasses['bush--light']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "105",
        cy: "58",
        r: "28",
        ...{ class: "bush bush--light" },
    });
    /** @type {__VLS_StyleScopedClasses['bush']} */ ;
    /** @type {__VLS_StyleScopedClasses['bush--light']} */ ;
    const __VLS_1 = __VLS_tryAsConstant((__VLS_unwrap(BUSH_FLOWERS, {})[0]));
    for (const [f, i] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            key: (i),
            cx: (f.x),
            cy: (f.y),
            r: "6",
            fill: (f.c),
            ...{ class: "bush__flower" },
        });
        /** @type {__VLS_StyleScopedClasses['bush__flower']} */ ;
        // @ts-ignore
        [BUSH_FLOWERS,];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "garden__bed" },
    });
    /** @type {__VLS_StyleScopedClasses['garden__bed']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "garden__bed-tile" },
        viewBox: "0 0 100 50",
        preserveAspectRatio: "none",
    });
    /** @type {__VLS_StyleScopedClasses['garden__bed-tile']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M0 50V30Q8 16 16 30Q24 12 32 28Q40 14 50 30Q60 12 68 28Q76 16 84 30Q92 14 100 30V50Z",
        ...{ class: "bed-leaves" },
    });
    /** @type {__VLS_StyleScopedClasses['bed-leaves']} */ ;
    const __VLS_2 = __VLS_tryAsConstant((__VLS_unwrap(FLOWERS, {})[0]));
    for (const [f, i] of __VLS_vFor(__VLS_nonNull(__VLS_2))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            key: (i),
            transform: (`translate(${f.x} ${f.y})`),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            r: "4.2",
            fill: (f.c),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            r: "1.6",
            fill: "#ffb000",
        });
        // @ts-ignore
        [FLOWERS,];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "garden__butterfly garden__butterfly--a" },
        viewBox: "0 0 40 30",
    });
    /** @type {__VLS_StyleScopedClasses['garden__butterfly']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__butterfly--a']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        ...{ class: "wings" },
    });
    /** @type {__VLS_StyleScopedClasses['wings']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M20 15Q6 -2 3 9Q2 18 20 15Z",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M20 15Q34 -2 37 9Q38 18 20 15Z",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M20 16Q8 30 6 22Q6 16 20 16Z",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M20 16Q32 30 34 22Q34 16 20 16Z",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        x: "19",
        y: "8",
        width: "2",
        height: "14",
        rx: "1",
        fill: "#3b2a1a",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "garden__butterfly garden__butterfly--b" },
        viewBox: "0 0 40 30",
    });
    /** @type {__VLS_StyleScopedClasses['garden__butterfly']} */ ;
    /** @type {__VLS_StyleScopedClasses['garden__butterfly--b']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        ...{ class: "wings" },
    });
    /** @type {__VLS_StyleScopedClasses['wings']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M20 15Q6 -2 3 9Q2 18 20 15Z",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M20 15Q34 -2 37 9Q38 18 20 15Z",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M20 16Q8 30 6 22Q6 16 20 16Z",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M20 16Q32 30 34 22Q34 16 20 16Z",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        x: "19",
        y: "8",
        width: "2",
        height: "14",
        rx: "1",
        fill: "#3b2a1a",
    });
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
