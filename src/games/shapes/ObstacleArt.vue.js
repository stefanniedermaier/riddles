/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { ensureSvgDefs } from '@/core/svgDefs';
const { defineProps, } = {};
const props = defineProps();
/** Band colours of the pots (the fruit colours of `ShapePiece`). */
const KIND_COLOURS = ['#f0213f', '#ff8a00', '#ffd21a', '#22b34c', '#2f7dff', '#9b40f2'];
const BELT_ROTATION = [0, -90, 0, 90, 180];
const beltRotation = () => BELT_ROTATION[props.dir ?? 2] ?? 0;
/** Honeycomb pips of a hive (at most five). */
const hivePips = () => {
    const count = Math.min(5, props.hp ?? 0);
    return Array.from({ length: count }, (_, i) => 50 + (i - (count - 1) / 2) * 14);
};
const LINKS = [10, 30, 50, 70, 90];
const soilId = 'ob-soil';
const steelId = 'ob-steel';
const goldId = 'ob-gold';
const woodId = 'ob-wood';
const frameId = 'ob-frame';
const metalId = 'ob-metal';
/** Light specks in the soil. */
const SPECKS = [
    [18, 30, 2.2],
    [30, 80, 1.8],
    [74, 20, 2],
    [84, 62, 2.4],
    [62, 86, 1.6],
    [14, 58, 1.6],
    [44, 14, 1.4],
];
/** Metal corner brackets of a reinforced crate. */
const CORNERS = [
    'M3 28V11a8 8 0 0 1 8-8h17v10H13v15z',
    'M72 3h17a8 8 0 0 1 8 8v17H87V13H72z',
    'M97 72v17a8 8 0 0 1-8 8H72V87h15V72z',
    'M28 97H11a8 8 0 0 1-8-8V72h10v15h15z',
];
/** Gradients shared by every instance on the page (core/svgDefs.ts). */
ensureSvgDefs('obstacle-defs', `
<radialGradient id="ob-soil" cx="0.4" cy="0.35" r="0.8">
<stop offset="0" stop-color="#9a6a3e" />
<stop offset="0.6" stop-color="#7a4d26" />
<stop offset="1" stop-color="#55331a" />
</radialGradient>
<linearGradient id="ob-wood" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#d9994f" />
<stop offset="0.5" stop-color="#c07a35" />
<stop offset="1" stop-color="#9c5d24" />
</linearGradient>
<linearGradient id="ob-frame" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#b06a2a" />
<stop offset="1" stop-color="#7a4518" />
</linearGradient>
<linearGradient id="ob-metal" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#d7dde7" />
<stop offset="0.45" stop-color="#8d96a6" />
<stop offset="1" stop-color="#555d6c" />
</linearGradient>
<linearGradient id="ob-steel" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#ffffff" />
<stop offset="0.45" stop-color="#c3cad6" />
<stop offset="1" stop-color="#7c8698" />
</linearGradient>
<linearGradient id="ob-clay" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#b5562c" />
<stop offset="0.35" stop-color="#e0804a" />
<stop offset="1" stop-color="#9a4220" />
</linearGradient>
<radialGradient id="ob-straw" cx="0.4" cy="0.3" r="0.8">
<stop offset="0" stop-color="#ffe38a" />
<stop offset="0.6" stop-color="#e9b440" />
<stop offset="1" stop-color="#b9801c" />
</radialGradient>
<linearGradient id="ob-ice" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#f4fdff" stop-opacity="0.95" />
<stop offset="0.5" stop-color="#b8e6fb" stop-opacity="0.85" />
<stop offset="1" stop-color="#7cc4ea" stop-opacity="0.9" />
</linearGradient>
<radialGradient id="ob-gold" cx="0.35" cy="0.3" r="0.8">
<stop offset="0" stop-color="#fff3a8" />
<stop offset="0.5" stop-color="#ffbf1f" />
<stop offset="1" stop-color="#c77800" />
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
void {};
const __VLS_dotValueBindings = () => ({
    KIND_COLOURS: {},
});
const __VLS_template = () => {
    const { KIND_COLOURS } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['weed__flower']} */ ;
    /** @type {__VLS_StyleScopedClasses['belt__stripes']} */ ;
    /** @type {__VLS_StyleScopedClasses['belt__stripes']} */ ;
    /** @type {__VLS_StyleScopedClasses['lock']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "obstacle" },
        ...{ class: (`obstacle--${__VLS_ctx.type}`) },
        viewBox: "0 0 100 100",
        'aria-hidden': "true",
        focusable: "false",
    });
    /** @type {__VLS_StyleScopedClasses['obstacle']} */ ;
    if (__VLS_ctx.type === 'target' || __VLS_ctx.type === 'frost') {
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "3",
            y: "3",
            width: "94",
            height: "94",
            rx: "18",
            fill: (`url(#${__VLS_unwrap(soilId, {})[0]})`),
            ...{ class: "soil" },
        });
        /** @type {__VLS_StyleScopedClasses['soil']} */ ;
        const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(SPECKS, {})[0]));
        for (const [[x, y, r], i] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                key: (i),
                cx: (x),
                cy: (y),
                r: (r),
                ...{ class: "soil__speck" },
            });
            /** @type {__VLS_StyleScopedClasses['soil__speck']} */ ;
            // @ts-ignore
            [type, type, type, soilId, SPECKS,];
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "3",
            y: "3",
            width: "94",
            height: "94",
            rx: "18",
            ...{ class: "soil__rim" },
        });
        /** @type {__VLS_StyleScopedClasses['soil__rim']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M6 22Q8 10 12 6Q13 14 16 8Q16 16 22 6Q20 16 24 14Q16 22 6 22Z",
            ...{ class: "tuft" },
        });
        /** @type {__VLS_StyleScopedClasses['tuft']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M94 78Q92 90 88 94Q87 86 84 92Q84 84 78 94Q80 84 76 86Q84 78 94 78Z",
            ...{ class: "tuft" },
        });
        /** @type {__VLS_StyleScopedClasses['tuft']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M78 6Q86 4 94 8Q88 10 92 16Q86 12 84 18Q82 10 78 6Z",
            ...{ class: "tuft tuft--light" },
        });
        /** @type {__VLS_StyleScopedClasses['tuft']} */ ;
        /** @type {__VLS_StyleScopedClasses['tuft--light']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M22 94Q14 96 6 92Q12 90 8 84Q14 88 16 82Q18 90 22 94Z",
            ...{ class: "tuft tuft--light" },
        });
        /** @type {__VLS_StyleScopedClasses['tuft']} */ ;
        /** @type {__VLS_StyleScopedClasses['tuft--light']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            cx: "12",
            cy: "9",
            r: "2.6",
            ...{ class: "daisy" },
        });
        /** @type {__VLS_StyleScopedClasses['daisy']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            cx: "88",
            cy: "91",
            r: "2.6",
            ...{ class: "daisy" },
        });
        /** @type {__VLS_StyleScopedClasses['daisy']} */ ;
        if (__VLS_ctx.type === 'frost') {
            __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({});
            __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
                x: "2",
                y: "2",
                width: "96",
                height: "96",
                rx: "18",
                fill: "url(#ob-ice)",
                ...{ class: "ice" },
            });
            /** @type {__VLS_StyleScopedClasses['ice']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M14 30L26 38L22 52M86 70L74 62L78 48M60 10L56 22L66 28M40 90L44 78L34 72",
                ...{ class: "ice__crack" },
            });
            /** @type {__VLS_StyleScopedClasses['ice__crack']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M10 80h12M16 74v12M11.8 75.8l8.4 8.4M20.2 75.8l-8.4 8.4",
                ...{ class: "ice__flake" },
            });
            /** @type {__VLS_StyleScopedClasses['ice__flake']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M78 20h12M84 14v12M79.8 15.8l8.4 8.4M88.2 15.8l-8.4 8.4",
                ...{ class: "ice__flake" },
            });
            /** @type {__VLS_StyleScopedClasses['ice__flake']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
                x: "2",
                y: "2",
                width: "96",
                height: "96",
                rx: "18",
                ...{ class: "ice__rim" },
            });
            /** @type {__VLS_StyleScopedClasses['ice__rim']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M14 8H52",
                ...{ class: "ice__shine" },
            });
            /** @type {__VLS_StyleScopedClasses['ice__shine']} */ ;
        }
    }
    else if (__VLS_ctx.type === 'pot') {
        __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
            cx: "50",
            cy: "93",
            rx: "30",
            ry: "5",
            ...{ class: "pot__shadow" },
        });
        /** @type {__VLS_StyleScopedClasses['pot__shadow']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M22 44H78L70 90Q50 95 30 90Z",
            fill: "url(#ob-clay)",
            ...{ class: "pot__body" },
        });
        /** @type {__VLS_StyleScopedClasses['pot__body']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M25 60H75L73.6 70H26.4Z",
            fill: (KIND_COLOURS.value[__VLS_ctx.kind ?? 0]),
            ...{ class: "pot__band" },
        });
        /** @type {__VLS_StyleScopedClasses['pot__band']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M30 50L33 84",
            ...{ class: "pot__shine" },
        });
        /** @type {__VLS_StyleScopedClasses['pot__shine']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "14",
            y: "32",
            width: "72",
            height: "15",
            rx: "5",
            fill: "url(#ob-clay)",
            ...{ class: "pot__rim" },
        });
        /** @type {__VLS_StyleScopedClasses['pot__rim']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M20 36.5H60",
            ...{ class: "pot__shine" },
        });
        /** @type {__VLS_StyleScopedClasses['pot__shine']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
            cx: "50",
            cy: "33",
            rx: "31",
            ry: "4.5",
            ...{ class: "pot__soil" },
        });
        /** @type {__VLS_StyleScopedClasses['pot__soil']} */ ;
    }
    else if (__VLS_ctx.type === 'weed') {
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "4",
            y: "4",
            width: "92",
            height: "92",
            rx: "16",
            ...{ class: "weed__ground" },
        });
        /** @type {__VLS_StyleScopedClasses['weed__ground']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "weed__leaves" },
        });
        /** @type {__VLS_StyleScopedClasses['weed__leaves']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M50 58L14 38Q22 46 12 50Q24 52 18 60Q30 58 28 68Q38 62 50 58Z",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M50 58L86 38Q78 46 88 50Q76 52 82 60Q70 58 72 68Q62 62 50 58Z",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M50 60L24 86Q34 82 34 92Q40 82 48 90Q48 78 50 60Z",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M50 60L76 86Q66 82 66 92Q60 82 52 90Q52 78 50 60Z",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M50 58V30",
            ...{ class: "weed__stem" },
        });
        /** @type {__VLS_StyleScopedClasses['weed__stem']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "weed__flower" },
        });
        /** @type {__VLS_StyleScopedClasses['weed__flower']} */ ;
        const __VLS_1 = __VLS_tryAsConstant(([0, 40, 80, 120, 160, 200, 240, 280, 320]));
        for (const [a] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                key: (a),
                cx: "50",
                cy: "15",
                r: "7",
                transform: (`rotate(${a} 50 26)`),
            });
            // @ts-ignore
            [type, type, type, KIND_COLOURS, kind,];
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            cx: "50",
            cy: "26",
            r: "7.5",
            ...{ class: "weed__heart" },
        });
        /** @type {__VLS_StyleScopedClasses['weed__heart']} */ ;
    }
    else if (__VLS_ctx.type === 'hive') {
        __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
            cx: "50",
            cy: "93",
            rx: "38",
            ry: "5",
            ...{ class: "hive__shadow" },
        });
        /** @type {__VLS_StyleScopedClasses['hive__shadow']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M12 90Q10 44 50 10Q90 44 88 90Z",
            fill: "url(#ob-straw)",
            ...{ class: "hive__body" },
        });
        /** @type {__VLS_StyleScopedClasses['hive__body']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M20 76H80M16 62H84M20 48H80M30 34H70M40 22H60",
            ...{ class: "hive__band" },
        });
        /** @type {__VLS_StyleScopedClasses['hive__band']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M38 90V80a12 12 0 0 1 24 0v10Z",
            ...{ class: "hive__door" },
        });
        /** @type {__VLS_StyleScopedClasses['hive__door']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M66 25Q72 34 70 44Q74 50 70 54Q66 50 68 44Q64 34 66 25Z",
            ...{ class: "hive__honey" },
        });
        /** @type {__VLS_StyleScopedClasses['hive__honey']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "hive__pips" },
        });
        /** @type {__VLS_StyleScopedClasses['hive__pips']} */ ;
        const __VLS_2 = __VLS_tryAsConstant((__VLS_unwrap(hivePips, {})[0]()));
        for (const [x, i] of __VLS_vFor(__VLS_nonNull(__VLS_2))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                key: (i),
                transform: (`translate(${x} 66)`),
                d: "M0 -6.5L5.6 -3.25V3.25L0 6.5L-5.6 3.25V-3.25Z",
            });
            // @ts-ignore
            [type, hivePips,];
        }
    }
    else if (__VLS_ctx.type === 'belt') {
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "2",
            y: "2",
            width: "96",
            height: "96",
            rx: "10",
            ...{ class: "belt__base" },
        });
        /** @type {__VLS_StyleScopedClasses['belt__base']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            transform: (`rotate(${__VLS_unwrap(beltRotation, {})[0]()} 50 50)`),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "2",
            y: "2",
            width: "96",
            height: "13",
            ...{ class: "belt__rail" },
        });
        /** @type {__VLS_StyleScopedClasses['belt__rail']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "2",
            y: "85",
            width: "96",
            height: "13",
            ...{ class: "belt__rail" },
        });
        /** @type {__VLS_StyleScopedClasses['belt__rail']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "belt__stripes" },
        });
        /** @type {__VLS_StyleScopedClasses['belt__stripes']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M-20 15L-10 2M-4 15L6 2M12 15L22 2M28 15L38 2M44 15L54 2M60 15L70 2M76 15L86 2M92 15L102 2",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M-20 98L-10 85M-4 98L6 85M12 98L22 85M28 98L38 85M44 98L54 85M60 98L70 85M76 98L86 85M92 98L102 85",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "2",
            y: "2",
            width: "96",
            height: "96",
            rx: "10",
            ...{ class: "belt__outline" },
        });
        /** @type {__VLS_StyleScopedClasses['belt__outline']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M84 36L98 50L84 64Z",
            ...{ class: "belt__arrow" },
        });
        /** @type {__VLS_StyleScopedClasses['belt__arrow']} */ ;
    }
    else if (__VLS_ctx.type === 'basket') {
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "3",
            y: "3",
            width: "94",
            height: "94",
            rx: "14",
            ...{ class: "basket__body" },
        });
        /** @type {__VLS_StyleScopedClasses['basket__body']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M3 22H97M3 41H97M3 60H97M3 79H97",
            ...{ class: "basket__weave" },
        });
        /** @type {__VLS_StyleScopedClasses['basket__weave']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M22 3V97M41 3V97M60 3V97M79 3V97",
            ...{ class: "basket__weave basket__weave--light" },
        });
        /** @type {__VLS_StyleScopedClasses['basket__weave']} */ ;
        /** @type {__VLS_StyleScopedClasses['basket__weave--light']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "3",
            y: "3",
            width: "94",
            height: "94",
            rx: "14",
            ...{ class: "basket__rim" },
        });
        /** @type {__VLS_StyleScopedClasses['basket__rim']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M38 84L50 94L62 84",
            ...{ class: "basket__arrow" },
        });
        /** @type {__VLS_StyleScopedClasses['basket__arrow']} */ ;
    }
    else if (__VLS_ctx.type === 'crate') {
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "5",
            y: "5",
            width: "90",
            height: "90",
            rx: "7",
            ...{ class: "crate__shadow" },
        });
        /** @type {__VLS_StyleScopedClasses['crate__shadow']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "5",
            y: "5",
            width: "90",
            height: "90",
            rx: "7",
            fill: (`url(#${__VLS_unwrap(woodId, {})[0]})`),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M17 37H83M17 63H83",
            ...{ class: "crate__gap" },
        });
        /** @type {__VLS_StyleScopedClasses['crate__gap']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M22 24Q40 20 58 25T80 23M24 50Q44 46 62 51T78 49M20 76Q38 72 56 77T82 75",
            ...{ class: "crate__grain" },
        });
        /** @type {__VLS_StyleScopedClasses['crate__grain']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M20 26L74 80",
            ...{ class: "crate__brace-shadow" },
        });
        /** @type {__VLS_StyleScopedClasses['crate__brace-shadow']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M26 20L80 74",
            ...{ class: "crate__brace" },
        });
        /** @type {__VLS_StyleScopedClasses['crate__brace']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M26 20L80 74",
            stroke: (`url(#${__VLS_unwrap(frameId, {})[0]})`),
            ...{ class: "crate__brace-wood" },
        });
        /** @type {__VLS_StyleScopedClasses['crate__brace-wood']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M5 12a7 7 0 0 1 7-7h76a7 7 0 0 1 7 7v76a7 7 0 0 1-7 7H12a7 7 0 0 1-7-7zM17 17v66h66V17z",
            fill: (`url(#${__VLS_unwrap(frameId, {})[0]})`),
            'fill-rule': "evenodd",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M17 17h66v66H17z",
            ...{ class: "crate__inner-edge" },
        });
        /** @type {__VLS_StyleScopedClasses['crate__inner-edge']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "5",
            y: "5",
            width: "90",
            height: "90",
            rx: "7",
            ...{ class: "crate__outline" },
        });
        /** @type {__VLS_StyleScopedClasses['crate__outline']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M12 8.5H88M8.5 12V60",
            ...{ class: "crate__highlight" },
        });
        /** @type {__VLS_StyleScopedClasses['crate__highlight']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "crate__nail" },
        });
        /** @type {__VLS_StyleScopedClasses['crate__nail']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            cx: "11",
            cy: "11",
            r: "2.6",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            cx: "89",
            cy: "11",
            r: "2.6",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            cx: "11",
            cy: "89",
            r: "2.6",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            cx: "89",
            cy: "89",
            r: "2.6",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            cx: "50",
            cy: "11",
            r: "2.2",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            cx: "50",
            cy: "89",
            r: "2.2",
        });
        if ((__VLS_ctx.hp ?? 1) >= 2) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({});
            const __VLS_3 = __VLS_tryAsConstant((__VLS_unwrap(CORNERS, {})[0]));
            for (const [corner, i] of __VLS_vFor(__VLS_nonNull(__VLS_3))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                    key: (i),
                    d: (corner),
                    fill: (`url(#${__VLS_unwrap(metalId, {})[0]})`),
                    ...{ class: "crate__metal" },
                });
                /** @type {__VLS_StyleScopedClasses['crate__metal']} */ ;
                // @ts-ignore
                [type, type, type, beltRotation, woodId, frameId, frameId, hp, CORNERS, metalId,];
            }
            __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
                x: "44",
                y: "3",
                width: "12",
                height: "94",
                rx: "3",
                fill: (`url(#${__VLS_unwrap(metalId, {})[0]})`),
                ...{ class: "crate__metal" },
            });
            /** @type {__VLS_StyleScopedClasses['crate__metal']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                ...{ class: "crate__rivet" },
            });
            /** @type {__VLS_StyleScopedClasses['crate__rivet']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "50",
                cy: "24",
                r: "2.6",
            });
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "50",
                cy: "50",
                r: "2.6",
            });
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "50",
                cy: "76",
                r: "2.6",
            });
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "13",
                cy: "13",
                r: "2.6",
            });
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "87",
                cy: "13",
                r: "2.6",
            });
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "13",
                cy: "87",
                r: "2.6",
            });
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "87",
                cy: "87",
                r: "2.6",
            });
        }
    }
    else {
        const __VLS_4 = __VLS_tryAsConstant(([45, -45]));
        for (const [direction, d] of __VLS_vFor(__VLS_nonNull(__VLS_4))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                key: (d),
                transform: (`rotate(${direction} 50 50)`),
            });
            const __VLS_5 = __VLS_tryAsConstant((__VLS_unwrap(LINKS, {})[0]));
            for (const [x, i] of __VLS_vFor(__VLS_nonNull(__VLS_5))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.template)({
                    key: (i),
                });
                __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
                    x: (x - 9),
                    y: (i % 2 === 0 ? 42 : 46),
                    width: "18",
                    height: (i % 2 === 0 ? 16 : 8),
                    rx: (i % 2 === 0 ? 8 : 4),
                    ...{ class: "obstacle__link-outline" },
                });
                /** @type {__VLS_StyleScopedClasses['obstacle__link-outline']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
                    x: (x - 9),
                    y: (i % 2 === 0 ? 42 : 46),
                    width: "18",
                    height: (i % 2 === 0 ? 16 : 8),
                    rx: (i % 2 === 0 ? 8 : 4),
                    stroke: (`url(#${__VLS_unwrap(steelId, {})[0]})`),
                    ...{ class: "obstacle__link" },
                });
                /** @type {__VLS_StyleScopedClasses['obstacle__link']} */ ;
                if (i % 2 === 0) {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                        d: (`M${x - 5} 44.5H${x + 4}`),
                        ...{ class: "obstacle__link-shine" },
                    });
                    /** @type {__VLS_StyleScopedClasses['obstacle__link-shine']} */ ;
                }
                // @ts-ignore
                [metalId, LINKS, steelId,];
            }
            // @ts-ignore
            [];
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "lock" },
        });
        /** @type {__VLS_StyleScopedClasses['lock']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M43 52V45a7 7 0 0 1 14 0v7",
            ...{ class: "lock__shackle-outline" },
        });
        /** @type {__VLS_StyleScopedClasses['lock__shackle-outline']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M43 52V45a7 7 0 0 1 14 0v7",
            ...{ class: "lock__shackle" },
        });
        /** @type {__VLS_StyleScopedClasses['lock__shackle']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "38",
            y: "50",
            width: "24",
            height: "19",
            rx: "4",
            fill: (`url(#${__VLS_unwrap(goldId, {})[0]})`),
            ...{ class: "lock__body" },
        });
        /** @type {__VLS_StyleScopedClasses['lock__body']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M50 56.5a2.6 2.6 0 0 1 1.4 4.8L52.5 65h-5l1.1-3.7A2.6 2.6 0 0 1 50 56.5z",
            ...{ class: "lock__hole" },
        });
        /** @type {__VLS_StyleScopedClasses['lock__hole']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M41.5 53.5h8",
            ...{ class: "lock__shine" },
        });
        /** @type {__VLS_StyleScopedClasses['lock__shine']} */ ;
    }
    // @ts-ignore
    [goldId,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
