/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { t } from '@/core/i18n';
import { rand, useParticleLayer } from '@/core/particles';
import { createTouchGuard } from '@/core/touchGuard';
import { BIOMES, weightOf } from './logic/biomes';
import { drawScene, FIREFLY_AT, scaleOf } from './render/scene';
const { defineEmits, defineExpose, } = {};
const emit = defineEmits();
const MIN_ASPECT = 0.45;
const MAX_ASPECT = 2;
const wrap = ref(null);
const canvas = ref(null);
const sparks = ref(null);
const size = ref({ width: 0, height: 0 });
let ctx = null;
const layer = useParticleLayer(sparks);
let observer = null;
let lastView = null;
/**
 * The sky layers (plain, not reactive: they are only written to). Their opacity is set here
 * and in CSS only – a template binding would reset it on every re-render.
 */
const skies = {};
const skyOpacity = { grotto: 1 };
function setSky(biome, el) {
    if (el instanceof HTMLElement)
        skies[biome] = el;
}
/**
 * Pixel density of the canvas: up to 2, lowered once to `LOW_DPR` when frames come too slowly
 * on average (a slow phone) – the soft, painted look survives a lower resolution better than
 * a stuttering flight. Measured between frames, as the canvas is rastered after `draw`.
 */
const LOW_DPR = 1.25;
const SLOW_FRAME_MS = 22;
let maxDpr = 2;
let frameMs = 16.7;
let frames = 0;
let lastFrame = 0;
function layout() {
    const el = wrap.value;
    if (!el)
        return;
    const cw = el.clientWidth;
    const ch = el.clientHeight;
    if (cw <= 0 || ch <= 0)
        return;
    let width = cw;
    let height = ch;
    if (width / height > MAX_ASPECT)
        width = height * MAX_ASPECT;
    if (width / height < MIN_ASPECT)
        height = width / MIN_ASPECT;
    size.value = { width: Math.floor(width), height: Math.floor(height) };
    const c = canvas.value;
    if (c) {
        const dpr = Math.min(maxDpr, globalThis.devicePixelRatio || 1);
        c.width = Math.max(1, Math.round(size.value.width * dpr));
        c.height = Math.max(1, Math.round(size.value.height * dpr));
        ctx = typeof c.getContext === 'function' ? c.getContext('2d') : null;
        ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    // The particle canvas follows its CSS size on the next frame.
    requestAnimationFrame(layer.resize);
    if (lastView)
        draw(lastView);
}
/** Draws a frame of the scene. */
function draw(view) {
    lastView = view;
    if (!ctx || size.value.width === 0)
        return;
    const blend = drawScene(ctx, { ...view, width: size.value.width, height: size.value.height });
    for (const biome of BIOMES) {
        const opacity = Math.round(weightOf(blend, biome) * 50) / 50;
        const el = skies[biome];
        if (!el || (skyOpacity[biome] ?? 0) === opacity)
            continue;
        skyOpacity[biome] = opacity;
        el.style.opacity = String(opacity);
    }
    // Moving average of the time between frames; gaps (pauses, a hidden tab) do not count.
    const now = performance.now();
    const gap = now - lastFrame;
    lastFrame = now;
    if (gap > 0 && gap < 100) {
        frameMs += (gap - frameMs) * 0.03;
        if (++frames > 120 && frameMs > SLOW_FRAME_MS && maxDpr > LOW_DPR) {
            maxDpr = LOW_DPR;
            layout();
        }
    }
}
/** Screen position (CSS px in the field) of a world point, for particles. */
function toScreen(worldX, worldY, firefly) {
    const { u, top } = scaleOf(size.value.width, size.value.height);
    return { x: (worldX - firefly) * u + size.value.width * FIREFLY_AT, y: top + worldY * u };
}
/** Sparks where a drop was collected. */
function sparkle(worldX, worldY, firefly) {
    const at = toScreen(worldX, worldY, firefly);
    layer.spawn([
        { shape: 'ring', x: at.x, y: at.y, size: 22, life: 0.45, color: 'rgba(160, 245, 255, 0.9)' },
        { shape: 'star', x: at.x, y: at.y, size: 7, life: 0.4, spin: 4, color: '#ffffff' },
        ...Array.from({ length: 7 }, () => ({
            shape: 'spark',
            x: at.x,
            y: at.y,
            vx: rand(-70, 70),
            vy: rand(-90, 40),
            drag: 0.2,
            size: rand(1.5, 3),
            life: rand(0.35, 0.6),
            color: Math.random() < 0.5 ? '#effcff' : '#8ff3ff',
        })),
    ]);
}
/** A burst of light where the firefly crashed. */
function burst(worldX, worldY) {
    const at = toScreen(worldX, worldY, worldX);
    layer.spawn(Array.from({ length: 26 }, () => {
        const angle = Math.random() * Math.PI * 2;
        const speed = rand(60, 220);
        return {
            shape: 'spark',
            x: at.x,
            y: at.y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            gravity: 120,
            drag: 0.25,
            size: rand(2, 4),
            life: rand(0.5, 0.9),
            color: ['#e6f46a', '#fbffdc', '#8ff3ff', '#cfe9ff'][Math.floor(Math.random() * 4)],
        };
    }));
}
// --- Input -----------------------------------------------------------------------------
const touches = createTouchGuard();
let pointerId = null;
function onPointerDown(event) {
    if (!touches.down(event)) {
        release();
        emit('multitouch');
        return;
    }
    if (event.pointerType === 'mouse' && event.button !== 0)
        return;
    event.preventDefault();
    pointerId = event.pointerId;
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    emit('hold');
}
function onPointerUp(event) {
    touches.up(event);
    if (event.pointerId === pointerId)
        release();
}
function release() {
    if (pointerId === null)
        return;
    pointerId = null;
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    emit('release');
}
onMounted(() => {
    if (typeof ResizeObserver === 'function' && wrap.value) {
        observer = new ResizeObserver(layout);
        observer.observe(wrap.value);
    }
    window.addEventListener('resize', layout);
    layout();
});
onBeforeUnmount(() => {
    observer?.disconnect();
    window.removeEventListener('resize', layout);
    release();
});
const __VLS_exposed = { draw, sparkle, burst };
defineExpose(__VLS_exposed);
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
const __VLS_dotValueBindings = () => ({
    size: {},
});
const __VLS_template = () => {
    const { size } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['flyer-field__sparks']} */ ;
    /** @type {__VLS_StyleScopedClasses['flyer-field__sky']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ref: "wrap",
        ...{ class: "flyer-field-wrap" },
    });
    /** @type {__VLS_StyleScopedClasses['flyer-field-wrap']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onPointerdown: (onPointerDown) },
        ...{ onContextmenu: () => { } },
        ...{ class: "flyer-field no-select" },
        ...{ style: ({ width: `${size.value.width}px`, height: `${size.value.height}px` }) },
        role: "img",
        'aria-label': (__VLS_unwrap(t, {})[0]('caveflyer.play.field')),
    });
    /** @type {__VLS_StyleScopedClasses['flyer-field']} */ ;
    /** @type {__VLS_StyleScopedClasses['no-select']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(BIOMES, {})[0]));
    for (const [biome] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
            key: (biome),
            ref: ((el) => setSky(biome, el)),
            ...{ class: (['flyer-field__sky', `flyer-field__sky--${biome}`]) },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['flyer-field__sky']} */ ;
        // @ts-ignore
        [size, size, t, BIOMES,];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.canvas)({
        ref: "canvas",
        ...{ class: "flyer-field__canvas" },
    });
    /** @type {__VLS_StyleScopedClasses['flyer-field__canvas']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.canvas)({
        ref: "sparks",
        ...{ class: "flyer-field__sparks" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['flyer-field__sparks']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
        ...{ class: "flyer-field__vignette" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['flyer-field__vignette']} */ ;
    var __VLS_1 = {};
    var __VLS_2 = __VLS_1;
    // @ts-ignore
    [];
    return {
        __VLS_Slots: {},
    };
};
void [__VLS_template, {}];
const __VLS_base = (await import('vue')).defineComponent({
    setup: () => __VLS_exposed,
    __typeEmits: {},
});
const __VLS_export = {};
export default {};
