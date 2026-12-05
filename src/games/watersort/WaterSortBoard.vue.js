/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { t } from '@/core/i18n';
import { motionEnabled, resolvedTheme } from '@/core/theme';
import { isComplete } from './logic/rules';
import { colorLabel, shade, symbolColor, waterColor } from './palette';
const { defineProps, defineEmits, } = {};
const props = defineProps();
const emit = defineEmits();
/** At most 7 tubes per row; rows are balanced (14 tubes → 7 + 7, 11 → 6 + 5). */
const perRow = computed(() => Math.ceil(props.tubes.length / Math.ceil(props.tubes.length / 7)));
// --- Pour animation ------------------------------------------------------------------
//
// The game state changes at once; the board shows the tubes as they were before the pour
// (`before`) while the source tube flies over and tilts, then switches to the new state as
// the stream starts – the target fills up, the source empties – and the tube flies back.
/**
 * Timings of one pour (ms): fly over, tilt, pour (one `FILL_MS` per layer – several layers
 * fill up one after the other, from the bottom up), tilt back, fly back.
 */
const FLY_MS = 300;
const TILT_MS = 130;
const FILL_MS = 300;
const BACK_MS = 220;
const root = ref(null);
const before = ref(null);
const stream = ref(null);
const busy = ref(false);
let timers = [];
function clearTimers() {
    timers.forEach(clearTimeout);
    timers = [];
}
function animatePour(pour) {
    const { from, to, amount } = pour;
    const container = root.value;
    if (from === undefined || !container || !motionEnabled.value)
        return;
    const source = container.querySelector(`[data-tube="${from}"]`);
    const target = container.querySelector(`[data-tube="${to}"]`);
    const targetGlass = target?.querySelector('.tube__glass');
    if (!source || !target || !targetGlass || typeof source.animate !== 'function')
        return;
    const after = props.tubes;
    const color = after[to][after[to].length - 1];
    const targetBefore = after[to].slice(0, after[to].length - amount);
    before.value = {
        [from]: [...after[from], ...Array(amount).fill(color)],
        [to]: targetBefore,
    };
    // Layout geometry relative to the container (offsets ignore the "lifted" transform).
    const sx = source.offsetLeft + source.offsetWidth / 2;
    const tx = target.offsetLeft + target.offsetWidth / 2;
    const width = target.offsetWidth;
    const side = sx < tx ? -1 : 1;
    const mouthX = tx + side * width * 0.18;
    const mouthY = target.offsetTop - width * 0.35;
    const dx = mouthX - sx;
    const dy = mouthY - source.offsetTop;
    const angle = side * -105;
    const moved = `translate(${dx}px, ${dy}px)`;
    busy.value = true;
    source.style.zIndex = '5';
    const pourMs = 60 + amount * FILL_MS;
    const total = FLY_MS + TILT_MS + pourMs + TILT_MS + BACK_MS;
    const at = (ms) => ms / total;
    const switchAt = FLY_MS + TILT_MS;
    const animation = source.animate([
        { transform: 'none' },
        { transform: `${moved} rotate(0deg)`, offset: at(FLY_MS) },
        { transform: `${moved} rotate(${angle}deg)`, offset: at(switchAt) },
        { transform: `${moved} rotate(${angle}deg)`, offset: at(switchAt + pourMs) },
        { transform: `${moved} rotate(0deg)`, offset: at(switchAt + pourMs + TILT_MS) },
        { transform: 'none' },
    ], { duration: total, easing: 'ease-in-out' });
    // The stream falls from the mouth onto the liquid surface of the target.
    const glassBottom = target.offsetTop + targetGlass.offsetTop + targetGlass.offsetHeight;
    const inner = targetGlass.offsetHeight - 2.5;
    const surface = glassBottom - 2.5 - targetBefore.length * 0.22 * inner;
    timers.push(setTimeout(() => {
        before.value = null;
        stream.value = {
            key: pour.key,
            left: tx,
            top: mouthY,
            height: Math.max(8, surface - mouthY),
            color: waterColor(resolvedTheme.value, color),
        };
    }, switchAt), setTimeout(() => (stream.value = null), switchAt + pourMs));
    animation.onfinish = animation.oncancel = () => {
        source.style.zIndex = '';
        busy.value = false;
    };
}
watch(() => props.poured?.key, () => {
    clearTimers();
    before.value = null;
    stream.value = null;
    if (props.poured)
        animatePour(props.poured);
});
onBeforeUnmount(clearTimers);
function onSelect(tube) {
    if (!busy.value)
        emit('select', tube);
}
// --- Views ---------------------------------------------------------------------------
const views = computed(() => props.tubes.map((real, index) => {
    const theme = resolvedTheme.value;
    const tube = before.value?.[index] ?? real;
    const names = real.map((color) => t(`watersort.colors.c${color}`));
    const parts = [t('watersort.play.tube', { n: index + 1 })];
    parts.push(real.length ? t('watersort.play.layers', { list: names.join(', ') }) : t('watersort.play.empty'));
    if (props.selected === index)
        parts.push(t('watersort.play.selected'));
    const fresh = !before.value && props.poured?.to === index ? props.poured.amount : 0;
    return {
        index,
        label: parts.join(', '),
        complete: isComplete(tube),
        layers: tube.map((color, i) => {
            const base = waterColor(theme, color);
            return {
                key: i,
                style: {
                    '--c': base,
                    '--c-light': shade(base, 0.38),
                    '--c-dark': shade(base, -0.32),
                    '--wave-delay': `${-((index * 7 + i * 3) % 10) * 0.17}s`,
                    color: symbolColor(theme, color),
                    /* Layers of one pour fill up one after the other, from the bottom up. */
                    '--fill-delay': `${Math.max(0, i - (tube.length - fresh)) * FILL_MS}ms`,
                    '--fill-ms': `${FILL_MS}ms`,
                },
                symbol: colorLabel(color),
                fresh: i >= tube.length - fresh,
                top: i === tube.length - 1,
            };
        }),
    };
}));
const __VLS_ctx = {
    ...{},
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
const __VLS_dotValueBindings = () => ({
    stream: {},
});
const __VLS_template = () => {
    const { stream } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['tube__n']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube__n']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube--selected']} */ ;
    /** @type {__VLS_StyleScopedClasses['layer']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube--selected']} */ ;
    /** @type {__VLS_StyleScopedClasses['layer']} */ ;
    /** @type {__VLS_StyleScopedClasses['layer--top']} */ ;
    /** @type {__VLS_StyleScopedClasses['layer__symbol']} */ ;
    /** @type {__VLS_StyleScopedClasses['layer--fresh']} */ ;
    /** @type {__VLS_StyleScopedClasses['layer--top']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube--selected']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube--selected']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube__body']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube--hint']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube__body']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube--hint']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube__glass']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube__body']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube--complete']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube__glass']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube__body']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube']} */ ;
    /** @type {__VLS_StyleScopedClasses['layer']} */ ;
    /** @type {__VLS_StyleScopedClasses['layer']} */ ;
    /** @type {__VLS_StyleScopedClasses['layer--fresh']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube__cork']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube--complete']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube__glass']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube--refused']} */ ;
    /** @type {__VLS_StyleScopedClasses['tube__body']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ref: "root",
        ...{ class: "tubes" },
        ...{ style: ({ '--per-row': __VLS_unwrap(perRow, {})[0] }) },
        role: "group",
        'aria-label': (__VLS_unwrap(t, {})[0]('watersort.play.tubes')),
    });
    /** @type {__VLS_StyleScopedClasses['tubes']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(views, {})[0]));
    for (const [tube] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    void $event;
                    return (onSelect(tube.index));
                    // @ts-ignore
                    [perRow, t, views,];
                } },
            key: (tube.index),
            type: "button",
            ...{ class: "tube" },
            ...{ class: ({
                    'tube--selected': __VLS_ctx.selected === tube.index,
                    'tube--complete': tube.complete,
                    'tube--hint': __VLS_ctx.hint?.from === tube.index || __VLS_ctx.hint?.to === tube.index,
                    'tube--refused': __VLS_ctx.refused?.tube === tube.index,
                    'tube--mark': __VLS_ctx.mark?.includes(tube.index),
                }) },
            'data-tube': (tube.index),
            'aria-label': (tube.label),
            'aria-pressed': (__VLS_ctx.selected === tube.index),
            disabled: (__VLS_ctx.disabled),
        });
        /** @type {__VLS_StyleScopedClasses['tube']} */ ;
        /** @type {__VLS_StyleScopedClasses['tube--selected']} */ ;
        /** @type {__VLS_StyleScopedClasses['tube--complete']} */ ;
        /** @type {__VLS_StyleScopedClasses['tube--hint']} */ ;
        /** @type {__VLS_StyleScopedClasses['tube--refused']} */ ;
        /** @type {__VLS_StyleScopedClasses['tube--mark']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            key: (__VLS_ctx.refused?.tube === tube.index ? `r${__VLS_ctx.refused.key}` : 'tube'),
            ...{ class: "tube__body" },
        });
        /** @type {__VLS_StyleScopedClasses['tube__body']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
            ...{ class: "tube__rim" },
        });
        /** @type {__VLS_StyleScopedClasses['tube__rim']} */ ;
        if (tube.complete) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                ...{ class: "tube__cork" },
            });
            /** @type {__VLS_StyleScopedClasses['tube__cork']} */ ;
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "tube__glass" },
        });
        /** @type {__VLS_StyleScopedClasses['tube__glass']} */ ;
        const __VLS_1 = __VLS_tryAsConstant((tube.layers));
        for (const [layer] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                key: (`${layer.key}-${layer.fresh ? __VLS_ctx.poured?.key : ''}`),
                ...{ class: "layer" },
                ...{ class: ({ 'layer--fresh': layer.fresh, 'layer--top': layer.top }) },
                ...{ style: (layer.style) },
            });
            /** @type {__VLS_StyleScopedClasses['layer']} */ ;
            /** @type {__VLS_StyleScopedClasses['layer--fresh']} */ ;
            /** @type {__VLS_StyleScopedClasses['layer--top']} */ ;
            if (__VLS_ctx.symbols) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                    ...{ class: "layer__symbol" },
                    'aria-hidden': "true",
                    'data-symbol': (layer.symbol),
                });
                /** @type {__VLS_StyleScopedClasses['layer__symbol']} */ ;
            }
            // @ts-ignore
            [selected, selected, hint, hint, refused, refused, refused, mark, disabled, poured, symbols,];
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
            ...{ class: "tube__shine" },
        });
        /** @type {__VLS_StyleScopedClasses['tube__shine']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "tube__n" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['tube__n']} */ ;
        (tube.index + 1);
        // @ts-ignore
        [];
    }
    if (stream.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
            key: (stream.value.key),
            ...{ class: "stream" },
            'aria-hidden': "true",
            ...{ style: ({
                    left: `${stream.value.left}px`,
                    top: `${stream.value.top}px`,
                    height: `${stream.value.height}px`,
                    '--c': stream.value.color,
                }) },
        });
        /** @type {__VLS_StyleScopedClasses['stream']} */ ;
    }
    // @ts-ignore
    [stream, stream, stream, stream, stream, stream,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
});
export default {};
