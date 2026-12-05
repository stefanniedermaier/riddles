/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { t } from '@/core/i18n';
import { rotate, screenAngle } from '@/core/tilt';
import { createTouchGuard } from '@/core/touchGuard';
import { aspectOf, drawBox, drawFrame, STICK_PX } from './render';
export default {};
const { defineProps, defineEmits, defineExpose, } = {};
const __VLS_export = await (async () => {
    const props = defineProps();
    const emit = defineEmits();
    /** Height of the HUD strip above the board, and width of the HUD column beside it (CSS px). */
    const HUD = 46;
    const HUD_SIDE = 104;
    /** Only phones turn the board back: on a tablet a portrait board fits a landscape screen. */
    const PHONE_MAX = 600;
    const coarsePointer = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    const wrap = ref(null);
    const board = ref(null);
    const canvas = ref(null);
    const size = ref({ width: 0, height: 0 });
    const rotation = ref(0);
    /** The HUD as a column beside the board (instead of a strip above it). */
    const hudSide = ref(false);
    let ctx = null;
    let box = null;
    let observer = null;
    let lastView = null;
    let dpr = 1;
    const contentStyle = computed(() => ({
        width: `${size.value.width + (hudSide.value ? HUD_SIDE : 0)}px`,
        height: `${size.value.height + (hudSide.value ? 0 : HUD)}px`,
        transform: rotation.value ? `rotate(${rotation.value}deg)` : undefined,
    }));
    /** How far the board is turned on a phone whose screen is landscape (see above). */
    function turnOf(cw, ch) {
        if (!coarsePointer || cw <= ch * 1.05)
            return 0;
        if (Math.min(globalThis.innerWidth || cw, globalThis.innerHeight || ch) >= PHONE_MAX)
            return 0;
        const angle = screenAngle();
        return angle === 90 ? 270 : angle === 270 ? 90 : 0;
    }
    function layout() {
        const el = wrap.value;
        if (!el)
            return;
        const cw = el.clientWidth;
        const ch = el.clientHeight;
        if (cw <= 0 || ch <= 0)
            return;
        const turned = turnOf(cw, ch);
        if (turned !== rotation.value) {
            rotation.value = turned;
            emit('rotation', turned);
        }
        const aw = turned ? ch : cw;
        const ah = turned ? cw : ch;
        const aspect = aspectOf(props.maze);
        const fit = (w, h) => Math.max(1, Math.floor(Math.min(w, h * aspect)));
        const above = fit(aw, ah - HUD);
        const beside = fit(aw - HUD_SIDE, ah);
        hudSide.value = beside > above;
        const width = hudSide.value ? beside : above;
        size.value = { width, height: Math.floor(width / aspect) };
        const c = canvas.value;
        if (!c)
            return;
        dpr = Math.min(2, globalThis.devicePixelRatio || 1);
        c.width = Math.max(1, Math.round(size.value.width * dpr));
        c.height = Math.max(1, Math.round(size.value.height * dpr));
        ctx = typeof c.getContext === 'function' ? c.getContext('2d') : null;
        ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
        renderBox();
        if (lastView)
            draw(lastView);
    }
    /** The unchanging box, drawn once per maze, size and theme. */
    function renderBox() {
        box = null;
        if (!ctx || typeof document === 'undefined')
            return;
        const off = document.createElement('canvas');
        off.width = Math.max(1, Math.round(size.value.width * dpr));
        off.height = Math.max(1, Math.round(size.value.height * dpr));
        const octx = off.getContext('2d');
        if (!octx)
            return;
        octx.setTransform(dpr, 0, 0, dpr, 0, 0);
        drawBox(octx, { maze: props.maze, seed: props.seed, width: size.value.width, height: size.value.height, theme: props.theme });
        box = off;
    }
    let boxKey = '';
    /** Draws a frame. */
    function draw(view) {
        lastView = view;
        if (!ctx || size.value.width === 0)
            return;
        const key = `${props.seed}:${props.maze.difficulty}:${props.theme}`;
        if (key !== boxKey) {
            boxKey = key;
            renderBox();
        }
        drawFrame(ctx, box, {
            ...view,
            maze: props.maze,
            seed: props.seed,
            width: size.value.width,
            height: size.value.height,
            dpr,
            theme: props.theme,
            stick: stick.value,
        });
    }
    // --- Input -----------------------------------------------------------------------------
    const touches = createTouchGuard();
    let pointerId = null;
    let downAt = { x: 0, y: 0 };
    const stick = ref(null);
    /** A screen offset as an offset on the (maybe turned) board. */
    const toBoard = (dx, dy) => rotate({ x: dx, y: dy }, -rotation.value);
    function onPointerDown(event) {
        if (!touches.down(event)) {
            release();
            emit('multitouch');
            return;
        }
        if (event.pointerType === 'mouse' && event.button !== 0)
            return;
        event.preventDefault();
        emit('tap');
        if (!props.stickEnabled)
            return;
        const rect = board.value?.getBoundingClientRect();
        if (!rect)
            return;
        pointerId = event.pointerId;
        downAt = { x: event.clientX, y: event.clientY };
        // Where the finger is on the board (board px, unturned): from the board's centre.
        const local = toBoard(event.clientX - (rect.left + rect.width / 2), event.clientY - (rect.top + rect.height / 2));
        stick.value = { x: size.value.width / 2 + local.x, y: size.value.height / 2 + local.y, dx: 0, dy: 0 };
        window.addEventListener('pointermove', onPointerMove);
        window.addEventListener('pointerup', onPointerUp);
        window.addEventListener('pointercancel', onPointerUp);
    }
    function onPointerMove(event) {
        if (event.pointerId !== pointerId || !stick.value)
            return;
        const d = toBoard(event.clientX - downAt.x, event.clientY - downAt.y);
        const m = Math.hypot(d.x, d.y);
        const k = m > STICK_PX ? STICK_PX / m : 1;
        stick.value = { ...stick.value, dx: d.x * k, dy: d.y * k };
        emit('stick', { x: (d.x * k) / STICK_PX, y: (d.y * k) / STICK_PX });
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
        stick.value = null;
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        window.removeEventListener('pointercancel', onPointerUp);
        emit('stick', null);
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
    const __VLS_exposed = { draw, rotation };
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
        /** @type {__VLS_StyleScopedClasses['maze-field--side']} */ ;
        /** @type {__VLS_StyleScopedClasses['maze-field__hud']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ref: "wrap",
            ...{ class: "maze-field-wrap" },
        });
        /** @type {__VLS_StyleScopedClasses['maze-field-wrap']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "maze-field" },
            ...{ class: ({ 'maze-field--side': __VLS_unwrap(hudSide, {})[0] }) },
            ...{ style: (__VLS_unwrap(contentStyle, {})[0]) },
        });
        /** @type {__VLS_StyleScopedClasses['maze-field']} */ ;
        /** @type {__VLS_StyleScopedClasses['maze-field--side']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "maze-field__hud" },
        });
        /** @type {__VLS_StyleScopedClasses['maze-field__hud']} */ ;
        var __VLS_0 = {
            side: (__VLS_unwrap(hudSide, {})[0]),
        };
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ onPointerdown: (onPointerDown) },
            ...{ onContextmenu: () => { } },
            ref: "board",
            ...{ class: "maze-field__board no-select" },
            ...{ style: ({ width: `${size.value.width}px`, height: `${size.value.height}px` }) },
            role: "img",
            'aria-label': (__VLS_unwrap(t, {})[0]('tiltmaze.play.board')),
        });
        /** @type {__VLS_StyleScopedClasses['maze-field__board']} */ ;
        /** @type {__VLS_StyleScopedClasses['no-select']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.canvas)({
            ref: "canvas",
            ...{ class: "maze-field__canvas" },
        });
        /** @type {__VLS_StyleScopedClasses['maze-field__canvas']} */ ;
        var __VLS_2 = {};
        var __VLS_1 = __VLS_0, __VLS_3 = __VLS_2;
        // @ts-ignore
        [hudSide, hudSide, contentStyle, size, size, t,];
        return {
            __VLS_Slots: {},
        };
    };
    void [__VLS_template, {}];
    const __VLS_base = (await import('vue')).defineComponent({
        setup: () => __VLS_exposed,
        __typeEmits: {},
        __typeProps: {},
    });
    return {};
})();
