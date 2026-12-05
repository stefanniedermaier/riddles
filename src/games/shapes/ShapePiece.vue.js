/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { DYNAMITE_STICKS, ROCKET_HULL, ensurePieceDefs } from './pieceDefs';
const { defineProps, } = {};
const __VLS_props = defineProps();
ensurePieceDefs();
/** Grapes: centres of the berries, back to front. */
const GRAPES = [
    [31, 42],
    [52, 39],
    [72, 43],
    [41, 59],
    [62, 60],
    [51, 77],
];
/** Flower petals: five rotations around the centre. */
const PETALS = Array.from({ length: 5 }, (_, i) => i * 72);
/** Strawberry seeds. */
const SEEDS = [
    [34, 46, -20],
    [50, 43, 0],
    [66, 46, 20],
    [42, 59, -15],
    [58, 59, 15],
    [50, 74, 0],
    [29, 61, -30],
    [71, 61, 30],
];
/** Orange peel pores. */
const PORES = [
    [62, 66],
    [70, 55],
    [55, 77],
    [40, 72],
    [68, 73],
    [30, 62],
    [48, 66],
];
/** Points of a staggered grid (textures on rockets and dynamite). */
function grid(x0, x1, y0, y1, step) {
    const points = [];
    let row = 0;
    for (let y = y0; y <= y1; y += step * 0.86, row++) {
        for (let x = x0 + (row % 2 ? step / 2 : 0); x <= x1; x += step)
            points.push([x, y]);
    }
    return points;
}
/** Rocket textures (inside the hull, nose to the right). */
const ROCKET_SEEDS = grid(24, 90, 38, 64, 11);
const ROCKET_PORES = grid(24, 90, 37, 64, 8);
const ROCKET_GRAPES = [
    [28, 41], [28, 59], [44, 41], [44, 59], [60, 41], [60, 59], [76, 50], [36, 50], [52, 50], [68, 50],
];
/** Dynamite textures (across the three sticks). */
const STICK_COLUMNS = [27, 50, 73];
const DYNAMITE_SEEDS = grid(18, 86, 38, 92, 9);
const DYNAMITE_PORES = grid(16, 88, 34, 94, 7);
const DYNAMITE_FLOWERS = STICK_COLUMNS.flatMap((x, i) => [48, 84].map((y) => [x, y - (i === 1 ? 4 : 0)]));
const DYNAMITE_GRAPES = STICK_COLUMNS.flatMap((x, i) => [42, 54, 82, 94].map((y, j) => [x + (j % 2 ? -4 : 4), y - (i === 1 ? 4 : 0)]));
/** Rainbow ball wedges (prism). */
const WEDGES = Array.from({ length: 6 }, (_, i) => {
    const a0 = -Math.PI / 2 + (i * Math.PI) / 3;
    const a1 = a0 + Math.PI / 3;
    const p = (a) => `${(50 + 40 * Math.cos(a)).toFixed(1)} ${(50 + 40 * Math.sin(a)).toFixed(1)}`;
    return `M50 50L${p(a0)}A40 40 0 0 1 ${p(a1)}Z`;
});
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
    ITEM_KIND: {},
});
const __VLS_template = () => {
    const { ITEM_KIND } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['item__arrow']} */ ;
    /** @type {__VLS_StyleScopedClasses['rocket__flame']} */ ;
    /** @type {__VLS_StyleScopedClasses['rocket__flame-core']} */ ;
    /** @type {__VLS_StyleScopedClasses['dynamite__flame']} */ ;
    /** @type {__VLS_StyleScopedClasses['prism__wheel']} */ ;
    /** @type {__VLS_StyleScopedClasses['item__arrow']} */ ;
    /** @type {__VLS_StyleScopedClasses['rocket__flame']} */ ;
    /** @type {__VLS_StyleScopedClasses['rocket__flame-core']} */ ;
    /** @type {__VLS_StyleScopedClasses['dynamite__flame']} */ ;
    /** @type {__VLS_StyleScopedClasses['prism__wheel']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "shape-piece" },
        ...{ class: ([`shape-piece--k${__VLS_ctx.kind}`, `shape-piece--${__VLS_ctx.special}`]) },
        viewBox: "0 0 100 100",
        'aria-hidden': "true",
        focusable: "false",
    });
    /** @type {__VLS_StyleScopedClasses['shape-piece']} */ ;
    if (__VLS_ctx.kind === ITEM_KIND.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
            cx: "50",
            cy: "94",
            rx: "22",
            ry: "4",
            ...{ class: "ground" },
        });
        /** @type {__VLS_StyleScopedClasses['ground']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M25 46Q25 86 50 93Q75 86 75 46Z",
            ...{ class: "item__nut" },
        });
        /** @type {__VLS_StyleScopedClasses['item__nut']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M32 54Q34 70 40 78",
            ...{ class: "gloss-line" },
        });
        /** @type {__VLS_StyleScopedClasses['gloss-line']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M19 47Q21 23 50 21Q79 23 81 47Q50 56 19 47Z",
            ...{ class: "item__cap" },
        });
        /** @type {__VLS_StyleScopedClasses['item__cap']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M30 36Q50 30 70 36M25 44Q50 38 75 44",
            ...{ class: "item__cap-lines" },
        });
        /** @type {__VLS_StyleScopedClasses['item__cap-lines']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M50 21Q50 11 58 7",
            ...{ class: "item__stem" },
        });
        /** @type {__VLS_StyleScopedClasses['item__stem']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
            cx: "38",
            cy: "30",
            rx: "9",
            ry: "4",
            transform: "rotate(-12 38 30)",
            ...{ class: "gloss" },
        });
        /** @type {__VLS_StyleScopedClasses['gloss']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "item__arrow" },
        });
        /** @type {__VLS_StyleScopedClasses['item__arrow']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M50 59V77M42 70l8 8 8-8",
            ...{ class: "item__arrow-shadow" },
        });
        /** @type {__VLS_StyleScopedClasses['item__arrow-shadow']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M50 58V76M42 69l8 8 8-8",
        });
    }
    else if (__VLS_ctx.special === 'prism') {
        __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
            cx: "50",
            cy: "95",
            rx: "26",
            ry: "4",
            ...{ class: "ground" },
        });
        /** @type {__VLS_StyleScopedClasses['ground']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "prism" },
        });
        /** @type {__VLS_StyleScopedClasses['prism']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            cx: "50",
            cy: "50",
            r: "45",
            ...{ class: "prism__ring" },
        });
        /** @type {__VLS_StyleScopedClasses['prism__ring']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "prism__wheel" },
        });
        /** @type {__VLS_StyleScopedClasses['prism__wheel']} */ ;
        const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(WEDGES, {})[0]));
        for (const [d, i] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                key: (i),
                d: (d),
                ...{ class: (`wedge-${i}`) },
            });
            // @ts-ignore
            [kind, kind, special, special, ITEM_KIND, WEDGES,];
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            cx: "50",
            cy: "50",
            r: "40",
            ...{ class: "prism__orb" },
        });
        /** @type {__VLS_StyleScopedClasses['prism__orb']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M50 29l5.8 13.2L70 43.6l-10 9L62.6 67 50 59.8 37.4 67l2.6-14.4-10-9 14.2-1.4z",
            ...{ class: "prism__star" },
        });
        /** @type {__VLS_StyleScopedClasses['prism__star']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
            cx: "35",
            cy: "26",
            rx: "13",
            ry: "6",
            transform: "rotate(-30 35 26)",
            ...{ class: "gloss" },
        });
        /** @type {__VLS_StyleScopedClasses['gloss']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            cx: "70",
            cy: "70",
            r: "2.5",
            ...{ class: "sparkle" },
        });
        /** @type {__VLS_StyleScopedClasses['sparkle']} */ ;
    }
    else if (__VLS_ctx.special === 'line-h' || __VLS_ctx.special === 'line-v') {
        __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
            cx: "50",
            cy: "94",
            rx: "25",
            ry: "4.5",
            ...{ class: "ground" },
        });
        /** @type {__VLS_StyleScopedClasses['ground']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "rocket" },
            transform: (__VLS_ctx.special === 'line-v' ? 'rotate(-90 50 50)' : undefined),
        });
        /** @type {__VLS_StyleScopedClasses['rocket']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M18 50Q4 40 -2 50Q4 60 18 50Z",
            ...{ class: "rocket__flame" },
        });
        /** @type {__VLS_StyleScopedClasses['rocket__flame']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M18 50Q10 45 5 50Q10 55 18 50Z",
            ...{ class: "rocket__flame-core" },
        });
        /** @type {__VLS_StyleScopedClasses['rocket__flame-core']} */ ;
        if (__VLS_ctx.kind === 0) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M34 35L18 16L42 30L46 22L50 34Z M34 65L18 84L42 70L46 78L50 66Z",
                ...{ class: "calyx" },
            });
            /** @type {__VLS_StyleScopedClasses['calyx']} */ ;
        }
        else if (__VLS_ctx.kind === 3) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M30 35Q16 26 16 16Q34 18 44 34Z M30 65Q16 74 16 84Q34 82 44 66Z",
                ...{ class: "leaf" },
            });
            /** @type {__VLS_StyleScopedClasses['leaf']} */ ;
        }
        else if (__VLS_ctx.kind === 4) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                cx: "32",
                cy: "24",
                rx: "8",
                ry: "13",
                transform: "rotate(-35 32 24)",
                ...{ class: "body body--4" },
            });
            /** @type {__VLS_StyleScopedClasses['body']} */ ;
            /** @type {__VLS_StyleScopedClasses['body--4']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                cx: "32",
                cy: "76",
                rx: "8",
                ry: "13",
                transform: "rotate(35 32 76)",
                ...{ class: "body body--4" },
            });
            /** @type {__VLS_StyleScopedClasses['body']} */ ;
            /** @type {__VLS_StyleScopedClasses['body--4']} */ ;
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M30 36L18 18H36L46 36ZM30 64L18 82H36L46 64Z",
                ...{ class: (`body body--${__VLS_ctx.kind} rocket__fin`) },
            });
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: (__VLS_unwrap(ROCKET_HULL, {})[0]),
            ...{ class: (`body body--${__VLS_ctx.kind}`) },
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            'clip-path': "url(#sp-clip-rocket)",
        });
        if (__VLS_ctx.kind === 0) {
            const __VLS_1 = __VLS_tryAsConstant((__VLS_unwrap(ROCKET_SEEDS, {})[0]));
            for (const [[x, y], i] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                    key: (i),
                });
                __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                    cx: (x),
                    cy: (y + 0.8),
                    rx: "2.6",
                    ry: "3.4",
                    ...{ class: "seed__pit" },
                });
                /** @type {__VLS_StyleScopedClasses['seed__pit']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                    cx: (x),
                    cy: (y),
                    rx: "1.6",
                    ry: "2.5",
                    ...{ class: "seed" },
                });
                /** @type {__VLS_StyleScopedClasses['seed']} */ ;
                // @ts-ignore
                [kind, kind, kind, kind, kind, kind, special, special, special, ROCKET_HULL, ROCKET_SEEDS,];
            }
        }
        else if (__VLS_ctx.kind === 1) {
            const __VLS_2 = __VLS_tryAsConstant((__VLS_unwrap(ROCKET_PORES, {})[0]));
            for (const [[x, y], i] of __VLS_vFor(__VLS_nonNull(__VLS_2))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                    key: (i),
                    cx: (x),
                    cy: (y),
                    r: "1.4",
                    ...{ class: "pore" },
                });
                /** @type {__VLS_StyleScopedClasses['pore']} */ ;
                // @ts-ignore
                [kind, ROCKET_PORES,];
            }
        }
        else if (__VLS_ctx.kind === 3) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M14 50H96",
                ...{ class: "midrib" },
            });
            /** @type {__VLS_StyleScopedClasses['midrib']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M30 50L40 36M46 50L56 36M62 50L72 38M30 50L40 64M46 50L56 64M62 50L72 62",
                ...{ class: "vein" },
            });
            /** @type {__VLS_StyleScopedClasses['vein']} */ ;
        }
        else if (__VLS_ctx.kind === 5) {
            const __VLS_3 = __VLS_tryAsConstant((__VLS_unwrap(ROCKET_GRAPES, {})[0]));
            for (const [[x, y], i] of __VLS_vFor(__VLS_nonNull(__VLS_3))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                    key: (i),
                    cx: (x),
                    cy: (y),
                    r: "9.5",
                    ...{ class: "body body--5 berry" },
                });
                /** @type {__VLS_StyleScopedClasses['body']} */ ;
                /** @type {__VLS_StyleScopedClasses['body--5']} */ ;
                /** @type {__VLS_StyleScopedClasses['berry']} */ ;
                // @ts-ignore
                [kind, kind, ROCKET_GRAPES,];
            }
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
            cx: "50",
            cy: "39",
            rx: "26",
            ry: "3.6",
            ...{ class: "gloss" },
        });
        /** @type {__VLS_StyleScopedClasses['gloss']} */ ;
        if (__VLS_ctx.kind === 2) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M95 46Q103 50 95 54Z",
                ...{ class: "body body--2" },
            });
            /** @type {__VLS_StyleScopedClasses['body']} */ ;
            /** @type {__VLS_StyleScopedClasses['body--2']} */ ;
        }
        if (__VLS_ctx.kind === 4) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "66",
                cy: "50",
                r: "9",
                ...{ class: "flower__core" },
            });
            /** @type {__VLS_StyleScopedClasses['flower__core']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "64",
                cy: "48",
                r: "1.6",
                ...{ class: "flower__dot" },
            });
            /** @type {__VLS_StyleScopedClasses['flower__dot']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "68.5",
                cy: "51",
                r: "1.6",
                ...{ class: "flower__dot" },
            });
            /** @type {__VLS_StyleScopedClasses['flower__dot']} */ ;
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "66",
                cy: "50",
                r: "8",
                ...{ class: "rocket__window" },
            });
            /** @type {__VLS_StyleScopedClasses['rocket__window']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "64",
                cy: "48",
                r: "2.2",
                ...{ class: "sparkle" },
            });
            /** @type {__VLS_StyleScopedClasses['sparkle']} */ ;
        }
    }
    else if (__VLS_ctx.special === 'burst') {
        __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
            cx: "50",
            cy: "95",
            rx: "30",
            ry: "4.5",
            ...{ class: "ground" },
        });
        /** @type {__VLS_StyleScopedClasses['ground']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "dynamite" },
        });
        /** @type {__VLS_StyleScopedClasses['dynamite']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            'clip-path': "url(#sp-clip-dynamite)",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "14",
            y: "28",
            width: "72",
            height: "66",
            ...{ class: (`body--${__VLS_ctx.kind} dynamite__fill`) },
        });
        if (__VLS_ctx.kind === 0) {
            const __VLS_4 = __VLS_tryAsConstant((__VLS_unwrap(DYNAMITE_SEEDS, {})[0]));
            for (const [[x, y], i] of __VLS_vFor(__VLS_nonNull(__VLS_4))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                    key: (i),
                });
                __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                    cx: (x),
                    cy: (y + 0.7),
                    rx: "2.2",
                    ry: "3",
                    ...{ class: "seed__pit" },
                });
                /** @type {__VLS_StyleScopedClasses['seed__pit']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                    cx: (x),
                    cy: (y),
                    rx: "1.3",
                    ry: "2.1",
                    ...{ class: "seed" },
                });
                /** @type {__VLS_StyleScopedClasses['seed']} */ ;
                // @ts-ignore
                [kind, kind, kind, kind, special, DYNAMITE_SEEDS,];
            }
        }
        else if (__VLS_ctx.kind === 1) {
            const __VLS_5 = __VLS_tryAsConstant((__VLS_unwrap(DYNAMITE_PORES, {})[0]));
            for (const [[x, y], i] of __VLS_vFor(__VLS_nonNull(__VLS_5))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                    key: (i),
                    cx: (x),
                    cy: (y),
                    r: "1.3",
                    ...{ class: "pore" },
                });
                /** @type {__VLS_StyleScopedClasses['pore']} */ ;
                // @ts-ignore
                [kind, DYNAMITE_PORES,];
            }
        }
        else if (__VLS_ctx.kind === 2) {
            const __VLS_6 = __VLS_tryAsConstant((__VLS_unwrap(STICK_COLUMNS, {})[0]));
            for (const [x] of __VLS_vFor(__VLS_nonNull(__VLS_6))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                    key: (x),
                    cx: (x),
                    cy: "94",
                    rx: "4",
                    ry: "3",
                    ...{ class: "lemon-tip" },
                });
                /** @type {__VLS_StyleScopedClasses['lemon-tip']} */ ;
                // @ts-ignore
                [kind, STICK_COLUMNS,];
            }
        }
        else if (__VLS_ctx.kind === 3) {
            const __VLS_7 = __VLS_tryAsConstant((__VLS_unwrap(STICK_COLUMNS, {})[0]));
            for (const [x] of __VLS_vFor(__VLS_nonNull(__VLS_7))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                    key: (x),
                });
                __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                    d: (`M${x} 30V96`),
                    ...{ class: "midrib midrib--thin" },
                });
                /** @type {__VLS_StyleScopedClasses['midrib']} */ ;
                /** @type {__VLS_StyleScopedClasses['midrib--thin']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                    d: (`M${x} 46l-7-7M${x} 46l7-7M${x} 84l-7-7M${x} 84l7-7`),
                    ...{ class: "vein" },
                });
                /** @type {__VLS_StyleScopedClasses['vein']} */ ;
                // @ts-ignore
                [kind, STICK_COLUMNS,];
            }
        }
        else if (__VLS_ctx.kind === 4) {
            const __VLS_8 = __VLS_tryAsConstant((__VLS_unwrap(DYNAMITE_FLOWERS, {})[0]));
            for (const [[x, y], i] of __VLS_vFor(__VLS_nonNull(__VLS_8))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                    key: (i),
                    transform: (`translate(${x} ${y})`),
                });
                const __VLS_9 = __VLS_tryAsConstant((__VLS_unwrap(PETALS, {})[0]));
                for (const [a] of __VLS_vFor(__VLS_nonNull(__VLS_9))) {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                        key: (a),
                        cy: "-4.5",
                        rx: "3",
                        ry: "4",
                        transform: (`rotate(${a})`),
                        ...{ class: "mini-petal" },
                    });
                    /** @type {__VLS_StyleScopedClasses['mini-petal']} */ ;
                    // @ts-ignore
                    [kind, DYNAMITE_FLOWERS, PETALS,];
                }
                __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                    r: "2.6",
                    ...{ class: "mini-core" },
                });
                /** @type {__VLS_StyleScopedClasses['mini-core']} */ ;
                // @ts-ignore
                [];
            }
        }
        else {
            const __VLS_10 = __VLS_tryAsConstant((__VLS_unwrap(DYNAMITE_GRAPES, {})[0]));
            for (const [[x, y], i] of __VLS_vFor(__VLS_nonNull(__VLS_10))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                    key: (i),
                    cx: (x),
                    cy: (y),
                    r: "7",
                    ...{ class: "body body--5 berry" },
                });
                /** @type {__VLS_StyleScopedClasses['body']} */ ;
                /** @type {__VLS_StyleScopedClasses['body--5']} */ ;
                /** @type {__VLS_StyleScopedClasses['berry']} */ ;
                // @ts-ignore
                [DYNAMITE_GRAPES,];
            }
        }
        const __VLS_11 = __VLS_tryAsConstant((__VLS_unwrap(DYNAMITE_STICKS, {})[0]));
        for (const [stick] of __VLS_vFor(__VLS_nonNull(__VLS_11))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.template)({
                key: (stick.x),
            });
            __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
                x: (stick.x),
                y: (stick.y),
                width: "22",
                height: (stick.h),
                rx: "5",
                ...{ class: (`body body--${__VLS_ctx.kind} dynamite__stick`) },
            });
            __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                cx: (stick.x + 11),
                cy: (stick.y + 3.5),
                rx: "8",
                ry: "2.6",
                ...{ class: "dynamite__end" },
            });
            /** @type {__VLS_StyleScopedClasses['dynamite__end']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: (`M${stick.x + 5} ${stick.y + 9}V${stick.y + stick.h - 6}`),
                ...{ class: "dynamite__shine" },
            });
            /** @type {__VLS_StyleScopedClasses['dynamite__shine']} */ ;
            // @ts-ignore
            [kind, DYNAMITE_STICKS,];
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            x: "12",
            y: "62",
            width: "76",
            height: "11",
            rx: "2",
            ...{ class: "dynamite__tape" },
        });
        /** @type {__VLS_StyleScopedClasses['dynamite__tape']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M12 65H88",
            ...{ class: "dynamite__tape-shine" },
        });
        /** @type {__VLS_StyleScopedClasses['dynamite__tape-shine']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M50 30Q49 17 58 13Q64 10 66 7",
            ...{ class: "dynamite__fuse" },
        });
        /** @type {__VLS_StyleScopedClasses['dynamite__fuse']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "dynamite__flame" },
        });
        /** @type {__VLS_StyleScopedClasses['dynamite__flame']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M66 -5Q75 3 70 10Q66 13 62 10Q57 3 66 -5Z",
            ...{ class: "dynamite__flame-outer" },
        });
        /** @type {__VLS_StyleScopedClasses['dynamite__flame-outer']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: "M66 2Q70 6 68 9Q66 11 64 9Q62 6 66 2Z",
            ...{ class: "dynamite__flame-core" },
        });
        /** @type {__VLS_StyleScopedClasses['dynamite__flame-core']} */ ;
    }
    else {
        __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
            cx: "50",
            cy: "94",
            rx: "25",
            ry: "4.5",
            ...{ class: "ground" },
        });
        /** @type {__VLS_StyleScopedClasses['ground']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "fruit" },
        });
        /** @type {__VLS_StyleScopedClasses['fruit']} */ ;
        if (__VLS_ctx.kind === 0) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M50 93C27 87 11 63 14 44C16 29 33 24 50 30C67 24 84 29 86 44C89 63 73 87 50 93Z",
                ...{ class: "body body--0" },
            });
            /** @type {__VLS_StyleScopedClasses['body']} */ ;
            /** @type {__VLS_StyleScopedClasses['body--0']} */ ;
            const __VLS_12 = __VLS_tryAsConstant((__VLS_unwrap(SEEDS, {})[0]));
            for (const [[x, y, r], i] of __VLS_vFor(__VLS_nonNull(__VLS_12))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                    key: (i),
                    transform: (`rotate(${r} ${x} ${y})`),
                });
                __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                    cx: (x),
                    cy: (y + 0.8),
                    rx: "3",
                    ry: "4.2",
                    ...{ class: "seed__pit" },
                });
                /** @type {__VLS_StyleScopedClasses['seed__pit']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                    cx: (x),
                    cy: (y),
                    rx: "1.8",
                    ry: "2.9",
                    ...{ class: "seed" },
                });
                /** @type {__VLS_StyleScopedClasses['seed']} */ ;
                // @ts-ignore
                [kind, SEEDS,];
            }
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M22 33Q30 18 42 27Q46 12 50 12Q54 12 58 27Q70 18 78 33Q66 34 60 38Q50 44 40 38Q34 34 22 33Z",
                ...{ class: "calyx" },
            });
            /** @type {__VLS_StyleScopedClasses['calyx']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M50 26V10",
                ...{ class: "stem" },
            });
            /** @type {__VLS_StyleScopedClasses['stem']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                cx: "30",
                cy: "48",
                rx: "6.5",
                ry: "12",
                transform: "rotate(-24 30 48)",
                ...{ class: "gloss" },
            });
            /** @type {__VLS_StyleScopedClasses['gloss']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "38",
                cy: "64",
                r: "2",
                ...{ class: "sparkle" },
            });
            /** @type {__VLS_StyleScopedClasses['sparkle']} */ ;
        }
        else if (__VLS_ctx.kind === 1) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "50",
                cy: "56",
                r: "36",
                ...{ class: "body body--1" },
            });
            /** @type {__VLS_StyleScopedClasses['body']} */ ;
            /** @type {__VLS_StyleScopedClasses['body--1']} */ ;
            const __VLS_13 = __VLS_tryAsConstant((__VLS_unwrap(PORES, {})[0]));
            for (const [[x, y], i] of __VLS_vFor(__VLS_nonNull(__VLS_13))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                    key: (i),
                    cx: (x),
                    cy: (y),
                    r: "1.5",
                    ...{ class: "pore" },
                });
                /** @type {__VLS_StyleScopedClasses['pore']} */ ;
                // @ts-ignore
                [kind, PORES,];
            }
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M45 22Q50 25 55 22",
                ...{ class: "navel" },
            });
            /** @type {__VLS_StyleScopedClasses['navel']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M50 22V13",
                ...{ class: "stem" },
            });
            /** @type {__VLS_StyleScopedClasses['stem']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M52 19Q60 2 82 9Q73 27 52 19Z",
                ...{ class: "leaf" },
            });
            /** @type {__VLS_StyleScopedClasses['leaf']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M55 18Q67 11 77 10",
                ...{ class: "leaf-vein" },
            });
            /** @type {__VLS_StyleScopedClasses['leaf-vein']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                cx: "35",
                cy: "40",
                rx: "12",
                ry: "7",
                transform: "rotate(-38 35 40)",
                ...{ class: "gloss" },
            });
            /** @type {__VLS_StyleScopedClasses['gloss']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "27",
                cy: "57",
                r: "2.2",
                ...{ class: "sparkle" },
            });
            /** @type {__VLS_StyleScopedClasses['sparkle']} */ ;
        }
        else if (__VLS_ctx.kind === 2) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                transform: "rotate(-28 50 54)",
            });
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M12 54Q8 48 17 45Q29 26 50 26Q71 26 83 45Q92 48 88 54Q92 60 83 63Q71 82 50 82Q29 82 17 63Q8 60 12 54Z",
                ...{ class: "body body--2" },
            });
            /** @type {__VLS_StyleScopedClasses['body']} */ ;
            /** @type {__VLS_StyleScopedClasses['body--2']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                cx: "36",
                cy: "40",
                rx: "14",
                ry: "5.5",
                ...{ class: "gloss" },
            });
            /** @type {__VLS_StyleScopedClasses['gloss']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "28",
                cy: "52",
                r: "2",
                ...{ class: "sparkle" },
            });
            /** @type {__VLS_StyleScopedClasses['sparkle']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M68 22Q80 8 94 14Q86 30 68 22Z",
                ...{ class: "leaf" },
            });
            /** @type {__VLS_StyleScopedClasses['leaf']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M71 21Q81 15 90 15",
                ...{ class: "leaf-vein" },
            });
            /** @type {__VLS_StyleScopedClasses['leaf-vein']} */ ;
        }
        else if (__VLS_ctx.kind === 3) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                transform: "rotate(32 50 50)",
            });
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M50 5C82 24 86 63 50 92C14 63 18 24 50 5Z",
                ...{ class: "body body--3" },
            });
            /** @type {__VLS_StyleScopedClasses['body']} */ ;
            /** @type {__VLS_StyleScopedClasses['body--3']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M50 14V97",
                ...{ class: "midrib" },
            });
            /** @type {__VLS_StyleScopedClasses['midrib']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M50 36L64 26M50 52L68 42M50 68L64 60M50 44L36 34M50 60L32 50M50 76L38 68",
                ...{ class: "vein" },
            });
            /** @type {__VLS_StyleScopedClasses['vein']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                cx: "37",
                cy: "38",
                rx: "5",
                ry: "14",
                ...{ class: "gloss" },
            });
            /** @type {__VLS_StyleScopedClasses['gloss']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "40",
                cy: "70",
                r: "2",
                ...{ class: "sparkle" },
            });
            /** @type {__VLS_StyleScopedClasses['sparkle']} */ ;
        }
        else if (__VLS_ctx.kind === 4) {
            const __VLS_14 = __VLS_tryAsConstant((__VLS_unwrap(PETALS, {})[0]));
            for (const [angle] of __VLS_vFor(__VLS_nonNull(__VLS_14))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                    key: (angle),
                    transform: (`rotate(${angle} 50 53)`),
                });
                __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                    cx: "50",
                    cy: "30",
                    rx: "15",
                    ry: "19",
                    ...{ class: "body body--4" },
                });
                /** @type {__VLS_StyleScopedClasses['body']} */ ;
                /** @type {__VLS_StyleScopedClasses['body--4']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                    cx: "46",
                    cy: "22",
                    rx: "4",
                    ry: "7",
                    transform: "rotate(-15 46 22)",
                    ...{ class: "gloss" },
                });
                /** @type {__VLS_StyleScopedClasses['gloss']} */ ;
                // @ts-ignore
                [kind, kind, kind, PETALS,];
            }
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "50",
                cy: "53",
                r: "13",
                ...{ class: "flower__core" },
            });
            /** @type {__VLS_StyleScopedClasses['flower__core']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "46",
                cy: "50",
                r: "1.8",
                ...{ class: "flower__dot" },
            });
            /** @type {__VLS_StyleScopedClasses['flower__dot']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "54",
                cy: "50",
                r: "1.8",
                ...{ class: "flower__dot" },
            });
            /** @type {__VLS_StyleScopedClasses['flower__dot']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: "50",
                cy: "57",
                r: "1.8",
                ...{ class: "flower__dot" },
            });
            /** @type {__VLS_StyleScopedClasses['flower__dot']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                cx: "45",
                cy: "47",
                rx: "5",
                ry: "3",
                ...{ class: "gloss" },
            });
            /** @type {__VLS_StyleScopedClasses['gloss']} */ ;
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M52 32V12",
                ...{ class: "stem" },
            });
            /** @type {__VLS_StyleScopedClasses['stem']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M54 19Q66 2 88 10Q78 28 54 19Z",
                ...{ class: "leaf" },
            });
            /** @type {__VLS_StyleScopedClasses['leaf']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                d: "M57 18Q71 11 83 11",
                ...{ class: "leaf-vein" },
            });
            /** @type {__VLS_StyleScopedClasses['leaf-vein']} */ ;
            const __VLS_15 = __VLS_tryAsConstant((__VLS_unwrap(GRAPES, {})[0]));
            for (const [[x, y], i] of __VLS_vFor(__VLS_nonNull(__VLS_15))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.template)({
                    key: (i),
                });
                __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                    cx: (x),
                    cy: (y),
                    r: "12.5",
                    ...{ class: "body body--5" },
                });
                /** @type {__VLS_StyleScopedClasses['body']} */ ;
                /** @type {__VLS_StyleScopedClasses['body--5']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                    cx: (x - 4.5),
                    cy: (y - 5),
                    rx: "4",
                    ry: "2.6",
                    transform: (`rotate(-35 ${x - 4.5} ${y - 5})`),
                    ...{ class: "gloss" },
                });
                /** @type {__VLS_StyleScopedClasses['gloss']} */ ;
                // @ts-ignore
                [GRAPES,];
            }
        }
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
