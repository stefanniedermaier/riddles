/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { useGameAccent } from '@/core/gameAccent';
import { createRng } from '@/core/rng';
/**
 * The space scene behind Bubbles (lobby and play view): a deep sky with nebulae, two layers
 * of twinkling stars, a ringed planet, a small moon, a shooting star now and then and a
 * glowing grid floor on the horizon. Lighter "orbit at dawn" colours in the light theme,
 * deep space in the dark one.
 *
 * Built from layers that adapt to any screen: sky and nebulae are CSS gradients, the stars
 * are an SVG that covers the viewport (`slice`), the grid floor stretches to the width.
 * Purely decorative and fixed behind the page; no motion with reduced motion.
 */
useGameAccent(() => 'bubbles');
/** Fixed star positions (seeded), in % of the screen. */
function stars(seed, count, max) {
    const rng = createRng(seed);
    return Array.from({ length: count }, () => ({
        x: rng.next() * 100,
        y: rng.next() * 72,
        r: 0.08 + rng.next() * max,
    }));
}
const FAR = stars(11, 70, 0.12);
const NEAR = stars(23, 26, 0.2);
/** Perspective lines of the grid floor (x at the horizon → x at the bottom, in %). */
const RAYS = Array.from({ length: 13 }, (_, i) => {
    const top = 50 + (i - 6) * 7;
    const bottom = 50 + (i - 6) * 34;
    return `M${top} 0 L${bottom} 100`;
});
/** Horizontal lines, closer together towards the horizon. */
const LINES = Array.from({ length: 7 }, (_, i) => ((i + 1) / 7) ** 1.9 * 100);
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
const __VLS_template = () => {
    void {};
    /** @type {__VLS_StyleScopedClasses['space']} */ ;
    /** @type {__VLS_StyleScopedClasses['space']} */ ;
    /** @type {__VLS_StyleScopedClasses['space__shooting']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "space" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['space']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
        ...{ class: "space__sky" },
    });
    /** @type {__VLS_StyleScopedClasses['space__sky']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
        ...{ class: "space__nebula" },
    });
    /** @type {__VLS_StyleScopedClasses['space__nebula']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "space__stars" },
        viewBox: "0 0 100 100",
        preserveAspectRatio: "xMidYMid slice",
    });
    /** @type {__VLS_StyleScopedClasses['space__stars']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        ...{ class: "stars stars--far" },
    });
    /** @type {__VLS_StyleScopedClasses['stars']} */ ;
    /** @type {__VLS_StyleScopedClasses['stars--far']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(FAR, {})[0]));
    for (const [s, i] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            key: (i),
            cx: (s.x),
            cy: (s.y),
            r: (s.r),
        });
        // @ts-ignore
        [FAR,];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        ...{ class: "stars stars--near" },
    });
    /** @type {__VLS_StyleScopedClasses['stars']} */ ;
    /** @type {__VLS_StyleScopedClasses['stars--near']} */ ;
    const __VLS_1 = __VLS_tryAsConstant((__VLS_unwrap(NEAR, {})[0]));
    for (const [s, i] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            key: (i),
            transform: (`translate(${s.x} ${s.y})`),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            r: (s.r),
        });
        if (i % 4 === 0) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: (`M${-s.r * 4} 0H${s.r * 4}M0 ${-s.r * 4}V${s.r * 4}`),
                ...{ class: "stars__flare" },
            });
            /** @type {__VLS_StyleScopedClasses['stars__flare']} */ ;
        }
        // @ts-ignore
        [NEAR,];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
        ...{ class: "space__shooting" },
    });
    /** @type {__VLS_StyleScopedClasses['space__shooting']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "space__planet" },
        viewBox: "0 0 200 200",
    });
    /** @type {__VLS_StyleScopedClasses['space__planet']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.defs, __VLS_intrinsics.defs)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.radialGradient, __VLS_intrinsics.radialGradient)({
        id: "space-planet",
        cx: "0.35",
        cy: "0.32",
        r: "0.75",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0",
        ...{ class: "planet__light" },
    });
    /** @type {__VLS_StyleScopedClasses['planet__light']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0.55",
        ...{ class: "planet__mid" },
    });
    /** @type {__VLS_StyleScopedClasses['planet__mid']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "1",
        ...{ class: "planet__dark" },
    });
    /** @type {__VLS_StyleScopedClasses['planet__dark']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.linearGradient, __VLS_intrinsics.linearGradient)({
        id: "space-ring",
        x1: "0",
        x2: "1",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0",
        'stop-color': "#fff",
        'stop-opacity': "0",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0.3",
        'stop-color': "#ffe7b8",
        'stop-opacity': "0.85",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0.7",
        'stop-color': "#ffc58a",
        'stop-opacity': "0.6",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "1",
        'stop-color': "#fff",
        'stop-opacity': "0",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.clipPath, __VLS_intrinsics.clipPath)({
        id: "space-ring-back",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        x: "0",
        y: "0",
        width: "200",
        height: "100",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
        cx: "100",
        cy: "100",
        rx: "92",
        ry: "20",
        fill: "none",
        stroke: "url(#space-ring)",
        'stroke-width': "9",
        transform: "rotate(-16 100 100)",
        'clip-path': "url(#space-ring-back)",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "100",
        cy: "100",
        r: "54",
        fill: "url(#space-planet)",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M52 86 Q100 74 148 92",
        ...{ class: "planet__band" },
    });
    /** @type {__VLS_StyleScopedClasses['planet__band']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M50 108 Q100 98 150 114",
        ...{ class: "planet__band planet__band--thin" },
    });
    /** @type {__VLS_StyleScopedClasses['planet__band']} */ ;
    /** @type {__VLS_StyleScopedClasses['planet__band--thin']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
        cx: "100",
        cy: "100",
        rx: "92",
        ry: "20",
        fill: "none",
        stroke: "url(#space-ring)",
        'stroke-width': "9",
        transform: "rotate(-16 100 100)",
        'clip-path': "url(#space-ring-front)",
        ...{ class: "planet__ring-front" },
    });
    /** @type {__VLS_StyleScopedClasses['planet__ring-front']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.clipPath, __VLS_intrinsics.clipPath)({
        id: "space-ring-front",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        x: "0",
        y: "100",
        width: "200",
        height: "100",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "space__moon" },
        viewBox: "0 0 40 40",
    });
    /** @type {__VLS_StyleScopedClasses['space__moon']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "20",
        cy: "20",
        r: "16",
        ...{ class: "moon" },
    });
    /** @type {__VLS_StyleScopedClasses['moon']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "14",
        cy: "16",
        r: "3.4",
        ...{ class: "moon__crater" },
    });
    /** @type {__VLS_StyleScopedClasses['moon__crater']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "25",
        cy: "25",
        r: "4.4",
        ...{ class: "moon__crater" },
    });
    /** @type {__VLS_StyleScopedClasses['moon__crater']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "24",
        cy: "12",
        r: "2",
        ...{ class: "moon__crater" },
    });
    /** @type {__VLS_StyleScopedClasses['moon__crater']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "space__floor" },
        viewBox: "0 0 100 100",
        preserveAspectRatio: "none",
    });
    /** @type {__VLS_StyleScopedClasses['space__floor']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.defs, __VLS_intrinsics.defs)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.linearGradient, __VLS_intrinsics.linearGradient)({
        id: "space-floor",
        x1: "0",
        y1: "0",
        x2: "0",
        y2: "1",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0",
        ...{ class: "floor__top" },
    });
    /** @type {__VLS_StyleScopedClasses['floor__top']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "1",
        ...{ class: "floor__bottom" },
    });
    /** @type {__VLS_StyleScopedClasses['floor__bottom']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        width: "100",
        height: "100",
        fill: "url(#space-floor)",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        ...{ class: "floor__grid" },
    });
    /** @type {__VLS_StyleScopedClasses['floor__grid']} */ ;
    const __VLS_2 = __VLS_tryAsConstant((__VLS_unwrap(RAYS, {})[0]));
    for (const [d, i] of __VLS_vFor(__VLS_nonNull(__VLS_2))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            key: (`r${i}`),
            d: (d),
            'vector-effect': "non-scaling-stroke",
        });
        // @ts-ignore
        [RAYS,];
    }
    const __VLS_3 = __VLS_tryAsConstant((__VLS_unwrap(LINES, {})[0]));
    for (const [y, i] of __VLS_vFor(__VLS_nonNull(__VLS_3))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            key: (`l${i}`),
            d: (`M0 ${y} H100`),
            'vector-effect': "non-scaling-stroke",
        });
        // @ts-ignore
        [LINES,];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M0 0.4 H100",
        ...{ class: "floor__horizon" },
        'vector-effect': "non-scaling-stroke",
    });
    /** @type {__VLS_StyleScopedClasses['floor__horizon']} */ ;
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
