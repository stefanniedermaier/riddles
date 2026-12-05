/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed } from 'vue';
import { ORB_COLORS } from './colors';
import { BOMB, isColor, RAINBOW, STONE } from './logic/types';
const { defineProps, withDefaults, } = {};
const props = withDefaults(defineProps(), { symbols: true, marked: false, halo: true });
/** Glyphs of the six colours, centred on 0 0, about 0.4 wide. */
const GLYPHS = [
    'M0 -0.16 A0.16 0.16 0 1 1 0 0.16 A0.16 0.16 0 1 1 0 -0.16 Z M0 -0.075 A0.075 0.075 0 1 0 0 0.075 A0.075 0.075 0 1 0 0 -0.075 Z',
    'M0 -0.19 L0.18 0.13 L-0.18 0.13 Z',
    'M-0.14 -0.14 H0.14 V0.14 H-0.14 Z',
    'M0 -0.2 L0.17 0 L0 0.2 L-0.17 0 Z',
    starPath(0.2, 0.085),
    'M0 0.17 C-0.24 0.02 -0.2 -0.17 -0.09 -0.17 C-0.04 -0.17 0 -0.13 0 -0.09 C0 -0.13 0.04 -0.17 0.09 -0.17 C0.2 -0.17 0.24 0.02 0 0.17 Z',
];
function starPath(outer, inner) {
    const points = [];
    for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        points.push(`${(Math.cos(a) * r).toFixed(3)} ${(Math.sin(a) * r + 0.015).toFixed(3)}`);
    }
    return `M${points.join(' L')} Z`;
}
/** Six wedges of the prism orb. */
const WEDGES = Array.from({ length: 6 }, (_, i) => {
    const r = 0.46;
    const a0 = (Math.PI / 3) * i - Math.PI / 2;
    const a1 = a0 + Math.PI / 3;
    const p = (a) => `${(Math.cos(a) * r).toFixed(3)} ${(Math.sin(a) * r).toFixed(3)}`;
    return { d: `M0 0 L${p(a0)} A${r} ${r} 0 0 1 ${p(a1)} Z`, color: ORB_COLORS[i].main };
});
/** Spikes of the nova mine. */
const SPIKES = Array.from({ length: 8 }, (_, i) => {
    const a = (Math.PI / 4) * i;
    const c = Math.cos(a);
    const s = Math.sin(a);
    return `M${(c * 0.36).toFixed(3)} ${(s * 0.36).toFixed(3)} L${(c * 0.5).toFixed(3)} ${(s * 0.5).toFixed(3)}`;
});
const kind = computed(() => isColor(props.value)
    ? 'color'
    : props.value === STONE
        ? 'stone'
        : props.value === BOMB
            ? 'bomb'
            : props.value === RAINBOW
                ? 'rainbow'
                : 'none');
const palette = computed(() => (isColor(props.value) ? ORB_COLORS[props.value] : null));
const __VLS_defaults = { symbols: true, marked: false, halo: true };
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
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
const __VLS_dotValueBindings = () => ({
    kind: {},
    palette: {},
    GLYPHS: {},
    SPIKES: {},
});
const __VLS_template = () => {
    const { kind, palette, GLYPHS, SPIKES } = __VLS_dotValueBindings();
    void {};
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        ...{ class: "bubble" },
        ...{ class: (`bubble--${kind.value}`) },
        transform: (`translate(${__VLS_ctx.x.toFixed(3)} ${__VLS_ctx.y.toFixed(3)})`),
    });
    /** @type {__VLS_StyleScopedClasses['bubble']} */ ;
    if (kind.value === 'color' && palette.value) {
        if (__VLS_ctx.halo) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                r: "0.64",
                fill: (`url(#${__VLS_ctx.ids}-halo-${__VLS_ctx.value})`),
            });
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            r: "0.47",
            fill: (`url(#${__VLS_ctx.ids}-orb-${__VLS_ctx.value})`),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            ...{ class: "bubble__rim" },
            r: "0.44",
            stroke: (palette.value.light),
        });
        /** @type {__VLS_StyleScopedClasses['bubble__rim']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            ...{ class: "bubble__energy" },
            d: "M0.3 0.2 A0.36 0.36 0 0 1 -0.08 0.36",
            stroke: (palette.value.light),
        });
        /** @type {__VLS_StyleScopedClasses['bubble__energy']} */ ;
        if (__VLS_ctx.symbols) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                ...{ class: "bubble__glyph" },
                d: (GLYPHS.value[__VLS_ctx.value]),
                fill: (palette.value.light),
                stroke: (palette.value.deep),
            });
            /** @type {__VLS_StyleScopedClasses['bubble__glyph']} */ ;
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            r: "0.47",
            fill: (`url(#${__VLS_ctx.ids}-spec)`),
        });
    }
    else if (kind.value === 'stone') {
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            ...{ class: "bubble__rock" },
            d: "M-0.12 -0.46 L0.2 -0.43 L0.4 -0.24 L0.47 0.06 L0.36 0.33 L0.1 0.47 L-0.22 0.43 L-0.42 0.24 L-0.47 -0.06 L-0.36 -0.32 Z",
            fill: (`url(#${__VLS_ctx.ids}-rock)`),
        });
        /** @type {__VLS_StyleScopedClasses['bubble__rock']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            ...{ class: "bubble__crater" },
            cx: "-0.15",
            cy: "-0.12",
            r: "0.11",
        });
        /** @type {__VLS_StyleScopedClasses['bubble__crater']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            ...{ class: "bubble__crater" },
            cx: "0.18",
            cy: "0.14",
            r: "0.08",
        });
        /** @type {__VLS_StyleScopedClasses['bubble__crater']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            ...{ class: "bubble__crater" },
            cx: "-0.05",
            cy: "0.25",
            r: "0.05",
        });
        /** @type {__VLS_StyleScopedClasses['bubble__crater']} */ ;
    }
    else if (kind.value === 'bomb') {
        if (__VLS_ctx.halo) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                ...{ class: "bubble__mine-halo" },
                r: "0.66",
            });
            /** @type {__VLS_StyleScopedClasses['bubble__mine-halo']} */ ;
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            ...{ class: "bubble__spikes" },
            d: (SPIKES.value.join(' ')),
        });
        /** @type {__VLS_StyleScopedClasses['bubble__spikes']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            r: "0.38",
            fill: (`url(#${__VLS_ctx.ids}-mine)`),
            ...{ class: "bubble__mine" },
        });
        /** @type {__VLS_StyleScopedClasses['bubble__mine']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            r: "0.27",
            ...{ class: "bubble__mine-ring" },
        });
        /** @type {__VLS_StyleScopedClasses['bubble__mine-ring']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            r: "0.13",
            ...{ class: "bubble__mine-light" },
        });
        /** @type {__VLS_StyleScopedClasses['bubble__mine-light']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            r: "0.38",
            fill: (`url(#${__VLS_ctx.ids}-spec)`),
        });
    }
    else if (kind.value === 'rainbow') {
        if (__VLS_ctx.halo) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                r: "0.66",
                ...{ class: "bubble__prism-halo" },
            });
            /** @type {__VLS_StyleScopedClasses['bubble__prism-halo']} */ ;
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "bubble__prism" },
        });
        /** @type {__VLS_StyleScopedClasses['bubble__prism']} */ ;
        const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(WEDGES, {})[0]));
        for (const [wedge] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                key: (wedge.d),
                d: (wedge.d),
                fill: (wedge.color),
            });
            // @ts-ignore
            [kind, kind, kind, kind, kind, x, y, palette, palette, palette, palette, palette, halo, halo, halo, ids, ids, ids, ids, ids, ids, value, value, value, symbols, GLYPHS, SPIKES, WEDGES,];
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            r: "0.3",
            fill: (`url(#${__VLS_ctx.ids}-core)`),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            r: "0.47",
            fill: (`url(#${__VLS_ctx.ids}-spec)`),
        });
    }
    if (__VLS_ctx.marked) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "bubble__tractor" },
        });
        /** @type {__VLS_StyleScopedClasses['bubble__tractor']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            r: "0.5",
            ...{ class: "bubble__tractor-glow" },
        });
        /** @type {__VLS_StyleScopedClasses['bubble__tractor-glow']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            r: "0.5",
            ...{ class: "bubble__tractor-ring" },
        });
        /** @type {__VLS_StyleScopedClasses['bubble__tractor-ring']} */ ;
    }
    // @ts-ignore
    [ids, ids, marked,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
    props: {},
});
export default {};
