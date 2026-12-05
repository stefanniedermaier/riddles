/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, ref, shallowRef, triggerRef, useId, watch } from 'vue';
import { t } from '@/core/i18n';
import { rand, useParticleLayer } from '@/core/particles';
import { pickRandom as pick } from '@/core/rng';
import { motionEnabled } from '@/core/theme';
import { createTouchGuard } from '@/core/touchGuard';
import BubbleArt from './BubbleArt.vue';
import BubbleDefs from './BubbleDefs.vue';
import { COLOR_KEYS, ORB_COLORS } from './colors';
import { BOARD_HEIGHT, CELLS, centre, COLS, DANGER_Y, isCell, SHOOTER_X, SHOOTER_Y } from './logic/grid';
import { angleTowards, trace } from './logic/trace';
import { BOMB, EMPTY, isColor, RAINBOW, STONE } from './logic/types';
const { defineProps, defineEmits, defineModel, } = {};
const props = defineProps();
const angle = defineModel('angle', { required: true });
const emit = defineEmits();
const ids = `bubbles-${useId()}`;
const NEXT = { x: SHOOTER_X + 2.25, y: SHOOTER_Y + 0.28 };
const HOLD = { x: SHOOTER_X - 2.25, y: SHOOTER_Y + 0.28 };
/** Flight speed in bubble diameters per second. */
const SPEED = 30;
const SPEED_REDUCED = 70;
/** A drag must pull down at least this far (board units) to aim and shoot. */
const PULL = 0.25;
/** The `short` aim line ends after this length. */
const SHORT_LENGTH = 3.2;
/** Points of the comet tail behind a flying orb. */
const TAIL = 7;
const bubbles = computed(() => {
    const marked = new Set(props.marked);
    const result = [];
    for (let cell = 0; cell < CELLS; cell++) {
        const value = props.cells[cell];
        if (value === EMPTY || !isCell(cell, props.parity))
            continue;
        const { x, y } = centre(cell, props.parity);
        result.push({ cell, value, x, y, marked: marked.has(cell) });
    }
    return result;
});
/** Glow colour of a shot (aim laser, tail, chamber). */
function glowOf(shot) {
    if (isColor(shot))
        return ORB_COLORS[shot].main;
    if (shot === BOMB)
        return '#ff5a3c';
    return '#ffffff';
}
// --- Aiming --------------------------------------------------------------------------
const dragging = ref(false);
const aimShown = computed(() => !props.locked && (dragging.value || props.showAim));
const aim = computed(() => trace(props.cells, props.parity, angle.value));
/** The aim line as a polyline, cut to the chosen length. */
const aimPath = computed(() => {
    const points = aim.value.points;
    let path = `M${points[0].x.toFixed(3)} ${points[0].y.toFixed(3)}`;
    if (props.aimMode === 'short') {
        let left = SHORT_LENGTH;
        for (let i = 1; i < points.length && left > 0; i++) {
            const a = points[i - 1];
            const b = points[i];
            const length = Math.hypot(b.x - a.x, b.y - a.y);
            const f = Math.min(1, left / length);
            path += ` L${(a.x + (b.x - a.x) * f).toFixed(3)} ${(a.y + (b.y - a.y) * f).toFixed(3)}`;
            left -= length;
        }
        return path;
    }
    for (const p of points.slice(1))
        path += ` L${p.x.toFixed(3)} ${p.y.toFixed(3)}`;
    return path;
});
/** Wall bounces on the aim line (small flashes on the rails). */
const bounces = computed(() => (props.aimMode === 'short' ? [] : aim.value.points.slice(1, -1)));
const landing = computed(() => props.aimMode === 'full' && aim.value.cell >= 0 ? centre(aim.value.cell, props.parity) : null);
const aimGlow = computed(() => glowOf(props.current));
const root = ref(null);
const touches = createTouchGuard();
let pointerId = null;
function boardPoint(event) {
    const svg = root.value?.querySelector('svg');
    const rect = svg?.getBoundingClientRect();
    if (!rect || rect.width === 0)
        return null;
    return {
        x: ((event.clientX - rect.left) / rect.width) * COLS,
        y: ((event.clientY - rect.top) / rect.height) * BOARD_HEIGHT,
    };
}
/** Where the drag started (board units). */
let start = null;
/** Not pulled down (or pushed back up above the start): let go there to cancel. */
const cancelling = ref(false);
/** `above`: a finger this close above the turret (or below it) cancels (board units). */
const ABOVE_CANCEL = 0.6;
function track(event) {
    const point = boardPoint(event);
    if (!point || !start)
        return;
    if (props.controls === 'above') {
        // Point at the target: aim towards the finger.
        cancelling.value = point.y > SHOOTER_Y - ABOVE_CANCEL;
        if (!cancelling.value)
            angle.value = angleTowards(point);
        return;
    }
    const dx = point.x - start.x;
    const dy = point.y - start.y;
    cancelling.value = dy < PULL;
    // Slingshot: aim away from the pull.
    if (!cancelling.value)
        angle.value = angleTowards({ x: SHOOTER_X - dx, y: SHOOTER_Y - dy });
}
function onPointerDown(event) {
    if (!touches.down(event)) {
        stop();
        emit('multitouch');
        return;
    }
    if (event.target?.closest('button'))
        return;
    if (event.pointerType === 'mouse' && event.button !== 0)
        return;
    if (props.locked) {
        emit('tap');
        return;
    }
    pointerId = event.pointerId;
    start = boardPoint(event);
    dragging.value = true;
    cancelling.value = true;
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerCancel);
    // Pointing above: the touch itself already aims (a tap shoots right there).
    if (props.controls === 'above')
        track(event);
}
function onPointerMove(event) {
    if (event.pointerId !== pointerId || touches.multi)
        return;
    track(event);
}
function stop() {
    pointerId = null;
    start = null;
    dragging.value = false;
    cancelling.value = false;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerCancel);
}
function onPointerUp(event) {
    touches.up(event);
    if (event.pointerId !== pointerId)
        return;
    const fire = dragging.value && !cancelling.value && !touches.multi && !props.locked;
    stop();
    if (fire)
        emit('shoot', angle.value);
}
function onPointerCancel(event) {
    touches.up(event);
    stop();
}
watch(() => props.locked, (locked) => {
    if (locked)
        stop();
});
// --- Turret --------------------------------------------------------------------------
/** The barrel turns with the aim (rotation from "straight up"). */
const barrel = computed(() => `rotate(${(90 - angle.value).toFixed(2)} ${SHOOTER_X} ${SHOOTER_Y})`);
const recoil = ref(0);
// --- Reloading -----------------------------------------------------------------------
/** The last reload: where the chamber orb came from (offset from the chamber). */
const reload = ref(null);
/** Counters that re-key the pod and the hold slot, so a new orb pops in. */
const podKey = ref(0);
const holdKey = ref(0);
let reloads = 0;
function reloadFrom(from) {
    reload.value = { key: ++reloads, dx: from.x - SHOOTER_X, dy: from.y - SHOOTER_Y };
}
watch(() => [props.current, props.next, props.held], ([current, next, held], [oldCurrent, oldNext, oldHeld]) => {
    if (held !== oldHeld)
        holdKey.value++;
    if (next !== oldNext)
        podKey.value++;
    if (held !== oldHeld && current === oldHeld)
        reloadFrom(HOLD);
    else if (current === oldNext && (next !== oldNext || current !== oldCurrent))
        reloadFrom(NEXT);
});
// --- Flight --------------------------------------------------------------------------
const flyingAt = ref(null);
/** The comet tail, newest point first: one array reused for the whole flight. */
const tail = shallowRef([]);
let frame = 0;
watch(() => props.flight, (flight, before) => {
    cancelAnimationFrame(frame);
    if (!flight) {
        flyingAt.value = null;
        tail.value = [];
        // Landed: the next orb is loaded into the chamber.
        if (before)
            reloadFrom(NEXT);
        return;
    }
    // Empty chamber until the next orb is loaded.
    reload.value = null;
    recoil.value++;
    const points = flight.points;
    const lengths = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
    const total = lengths.reduce((a, b) => a + b, 0);
    const speed = motionEnabled.value ? SPEED : SPEED_REDUCED;
    const duration = (total / speed) * 1000;
    let start = null;
    const step = (now) => {
        start ??= now;
        const travelled = Math.min(total, ((now - start) / duration) * total);
        let left = travelled;
        let i = 0;
        while (i < lengths.length - 1 && left > lengths[i])
            left -= lengths[i++];
        const a = points[i];
        const b = points[i + 1] ?? a;
        const f = lengths[i] ? left / lengths[i] : 1;
        const at = { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f };
        flyingAt.value = at;
        if (motionEnabled.value) {
            const points = tail.value;
            points.unshift(at);
            if (points.length > TAIL)
                points.length = TAIL;
            triggerRef(tail);
        }
        if (travelled >= total) {
            flyingAt.value = null;
            tail.value = [];
            emit('landed', flight.id);
            return;
        }
        frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
});
// --- Particles -----------------------------------------------------------------------
const canvas = ref(null);
const particles = useParticleLayer(canvas);
const burst = new Set();
const timers = new Set();
const SPARKS = ['#ffffff', '#c9f6ff', '#7ff0ff'];
function particlesFor(ghost, x, y, unit) {
    const list = [];
    const radial = (min, max) => {
        const a = Math.random() * Math.PI * 2;
        const s = rand(min, max) * unit;
        return { vx: Math.cos(a) * s, vy: Math.sin(a) * s };
    };
    if (ghost.kind === 'blast') {
        for (let i = 0; i < 34; i++) {
            list.push({ shape: 'spark', x, y, ...radial(5, 12), drag: 0.2, size: rand(0.06, 0.1) * unit, life: rand(0.4, 0.7), color: pick(['#ffffff', '#ffe066', '#ff9a1f', '#ff4a2f']) });
        }
        list.push({ shape: 'ring', x, y, size: 1.6 * unit, life: 0.5, color: '#ffb36b' });
        list.push({ shape: 'ring', x, y, size: 1.0 * unit, life: 0.4, color: '#ffffff' });
        return list;
    }
    if (ghost.kind === 'fall') {
        list.push({ shape: 'spark', x, y, vx: 0, vy: 3 * unit, drag: 0.6, size: 0.05 * unit, life: 0.35, color: isColor(ghost.value) ? ORB_COLORS[ghost.value].light : '#d8d0c8' });
        return list;
    }
    const palette = isColor(ghost.value) ? ORB_COLORS[ghost.value] : { main: '#b9aea4', light: '#e8e0d8' };
    for (let i = 0; i < 9; i++) {
        list.push({ shape: 'spark', x, y, ...radial(2.5, 6.5), drag: 0.18, size: rand(0.05, 0.09) * unit, life: rand(0.35, 0.6), color: i % 3 === 0 ? palette.light : palette.main });
    }
    list.push({ shape: 'star', x: x + rand(-0.2, 0.2) * unit, y: y + rand(-0.2, 0.2) * unit, vy: -rand(0.4, 1) * unit, drag: 0.3, size: rand(0.14, 0.22) * unit, life: rand(0.4, 0.6), spin: rand(-5, 5), color: pick(SPARKS) });
    list.push({ shape: 'ring', x, y, size: 0.6 * unit, life: 0.35, color: palette.light });
    return list;
}
watch(() => props.ghosts, (ghosts) => {
    const live = new Set(ghosts.map((g) => g.id));
    for (const id of burst)
        if (!live.has(id))
            burst.delete(id);
    const fresh = ghosts.filter((g) => !burst.has(g.id));
    if (fresh.length === 0 || !particles.ready() || !motionEnabled.value)
        return;
    fresh.forEach((g) => burst.add(g.id));
    const svg = root.value?.querySelector('svg');
    if (!svg || !canvas.value)
        return;
    particles.fit();
    const canvasRect = canvas.value.getBoundingClientRect();
    const rect = svg.getBoundingClientRect();
    const unit = rect.width / COLS;
    for (const ghost of fresh) {
        const x = rect.left - canvasRect.left + ghost.x * unit;
        const y = rect.top - canvasRect.top + ghost.y * unit;
        const timer = setTimeout(() => {
            timers.delete(timer);
            particles.spawn(particlesFor(ghost, x, y, unit));
        }, ghost.delay);
        timers.add(timer);
    }
});
onBeforeUnmount(() => {
    cancelAnimationFrame(frame);
    for (const timer of timers)
        clearTimeout(timer);
    stop();
});
// --- Labels --------------------------------------------------------------------------
function bubbleName(shot) {
    if (isColor(shot))
        return t(`bubbles.colorNames.${COLOR_KEYS[shot]}`);
    if (shot === BOMB)
        return t('bubbles.play.special.bomb');
    if (shot === RAINBOW)
        return t('bubbles.play.special.rainbow');
    if (shot === STONE)
        return t('bubbles.play.special.stone');
    return '';
}
const slotStyle = (at) => ({
    left: `${((at.x - 0.65) / COLS) * 100}%`,
    top: `${((at.y - 0.65) / BOARD_HEIGHT) * 100}%`,
    width: `${(1.3 / COLS) * 100}%`,
});
const nextStyle = slotStyle(NEXT);
const holdStyle = slotStyle(HOLD);
/** The tutorial's marks: the centres of the bubbles it points at. */
const coachCentres = computed(() => (props.coach ?? []).filter((cell) => isCell(cell, props.parity)).map((cell) => centre(cell, props.parity)));
const HEX_W = 0.6;
const HEX_H = HEX_W * Math.sqrt(3);
let __VLS_modelEmit;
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
    BOARD_HEIGHT: {},
    coachCentres: {},
    aimShown: {},
    cancelling: {},
    landing: {},
    reload: {},
    HOLD: {},
    NEXT: {},
    flyingAt: {},
});
const __VLS_template = () => {
    const { BOARD_HEIGHT, coachCentres, aimShown, cancelling, landing, reload, HOLD, NEXT, flyingAt } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['particles']} */ ;
    /** @type {__VLS_StyleScopedClasses['laser__glow']} */ ;
    /** @type {__VLS_StyleScopedClasses['laser--hot']} */ ;
    /** @type {__VLS_StyleScopedClasses['laser__beam']} */ ;
    /** @type {__VLS_StyleScopedClasses['laser--hot']} */ ;
    /** @type {__VLS_StyleScopedClasses['laser__glow']} */ ;
    /** @type {__VLS_StyleScopedClasses['bubbles--pushed']} */ ;
    /** @type {__VLS_StyleScopedClasses['ghost--pop']} */ ;
    /** @type {__VLS_StyleScopedClasses['ghost--fall']} */ ;
    /** @type {__VLS_StyleScopedClasses['aim__beam']} */ ;
    /** @type {__VLS_StyleScopedClasses['turret__light']} */ ;
    /** @type {__VLS_StyleScopedClasses['turret__light']} */ ;
    /** @type {__VLS_StyleScopedClasses['turret__ticks']} */ ;
    /** @type {__VLS_StyleScopedClasses['turret__barrel--fired']} */ ;
    /** @type {__VLS_StyleScopedClasses['chamber-orb--loading']} */ ;
    /** @type {__VLS_StyleScopedClasses['turret__chamber-ring--loaded']} */ ;
    /** @type {__VLS_StyleScopedClasses['slot-orb']} */ ;
    /** @type {__VLS_StyleScopedClasses['hold__ring']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onPointerdown: (onPointerDown) },
        ...{ onContextmenu: () => { } },
        ref: "root",
        ...{ class: "bubbles-board no-select" },
        ...{ class: ({ 'bubbles-board--aiming': __VLS_unwrap(dragging, {})[0], 'bubbles-board--locked': __VLS_ctx.locked, 'bubbles-board--danger': __VLS_ctx.danger }) },
        ...{ style: ({ aspectRatio: `${__VLS_unwrap(COLS, {})[0]} / ${BOARD_HEIGHT.value}` }) },
    });
    /** @type {__VLS_StyleScopedClasses['bubbles-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['no-select']} */ ;
    /** @type {__VLS_StyleScopedClasses['bubbles-board--aiming']} */ ;
    /** @type {__VLS_StyleScopedClasses['bubbles-board--locked']} */ ;
    /** @type {__VLS_StyleScopedClasses['bubbles-board--danger']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
        ...{ class: "corner corner--tl" },
    });
    /** @type {__VLS_StyleScopedClasses['corner']} */ ;
    /** @type {__VLS_StyleScopedClasses['corner--tl']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
        ...{ class: "corner corner--tr" },
    });
    /** @type {__VLS_StyleScopedClasses['corner']} */ ;
    /** @type {__VLS_StyleScopedClasses['corner--tr']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
        ...{ class: "corner corner--bl" },
    });
    /** @type {__VLS_StyleScopedClasses['corner']} */ ;
    /** @type {__VLS_StyleScopedClasses['corner--bl']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
        ...{ class: "corner corner--br" },
    });
    /** @type {__VLS_StyleScopedClasses['corner']} */ ;
    /** @type {__VLS_StyleScopedClasses['corner--br']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        viewBox: (`0 0 ${__VLS_unwrap(COLS, {})[0]} ${BOARD_HEIGHT.value.toFixed(3)}`),
        role: "img",
        'aria-label': (__VLS_unwrap(t, {})[0]('bubbles.play.board')),
    });
    const __VLS_0 = BubbleDefs;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        ids: (__VLS_unwrap(ids, {})[0]),
    }));
    const __VLS_2 = __VLS_1({
        ids: (__VLS_unwrap(ids, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.defs, __VLS_intrinsics.defs)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.linearGradient, __VLS_intrinsics.linearGradient)({
        id: (`${__VLS_unwrap(ids, {})[0]}-panel`),
        x1: "0",
        y1: "0",
        x2: "0",
        y2: "1",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0",
        'stop-color': "#0b1233",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0.65",
        'stop-color': "#070b24",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "1",
        'stop-color': "#110a2e",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.pattern, __VLS_intrinsics.pattern)({
        id: (`${__VLS_unwrap(ids, {})[0]}-hex`),
        width: (__VLS_unwrap(HEX_W, {})[0] * 3),
        height: (__VLS_unwrap(HEX_H, {})[0]),
        patternUnits: "userSpaceOnUse",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        ...{ class: "panel__hex" },
        d: (`M0 ${__VLS_unwrap(HEX_H, {})[0] / 2} L${__VLS_unwrap(HEX_W, {})[0] / 2} 0 H${__VLS_unwrap(HEX_W, {})[0] * 1.5} L${__VLS_unwrap(HEX_W, {})[0] * 2} ${__VLS_unwrap(HEX_H, {})[0] / 2} L${__VLS_unwrap(HEX_W, {})[0] * 1.5} ${__VLS_unwrap(HEX_H, {})[0]} H${__VLS_unwrap(HEX_W, {})[0] / 2} Z M${__VLS_unwrap(HEX_W, {})[0] * 2} ${__VLS_unwrap(HEX_H, {})[0] / 2} H${__VLS_unwrap(HEX_W, {})[0] * 3}`),
    });
    /** @type {__VLS_StyleScopedClasses['panel__hex']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.pattern, __VLS_intrinsics.pattern)({
        id: (`${__VLS_unwrap(ids, {})[0]}-scan`),
        width: "1",
        height: "0.16",
        patternUnits: "userSpaceOnUse",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        width: "1",
        height: "0.05",
        fill: "#7ff6ff",
        opacity: "0.035",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.radialGradient, __VLS_intrinsics.radialGradient)({
        id: (`${__VLS_unwrap(ids, {})[0]}-vignette`),
        cx: "0.5",
        cy: "0.45",
        r: "0.75",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0.6",
        'stop-color': "#000",
        'stop-opacity': "0",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "1",
        'stop-color': "#000",
        'stop-opacity': "0.45",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.linearGradient, __VLS_intrinsics.linearGradient)({
        id: (`${__VLS_unwrap(ids, {})[0]}-metal`),
        x1: "0",
        y1: "0",
        x2: "1",
        y2: "0",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0",
        'stop-color': "#3b4470",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0.45",
        'stop-color': "#a9b6e8",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0.6",
        'stop-color': "#6b78b0",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "1",
        'stop-color': "#262c4d",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.linearGradient, __VLS_intrinsics.linearGradient)({
        id: (`${__VLS_unwrap(ids, {})[0]}-dome`),
        x1: "0",
        y1: "0",
        x2: "0",
        y2: "1",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0",
        'stop-color': "#5b67a3",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "1",
        'stop-color': "#1a1f3d",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        width: (__VLS_unwrap(COLS, {})[0]),
        height: (BOARD_HEIGHT.value),
        fill: (`url(#${__VLS_unwrap(ids, {})[0]}-panel)`),
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        width: (__VLS_unwrap(COLS, {})[0]),
        height: (BOARD_HEIGHT.value),
        fill: (`url(#${__VLS_unwrap(ids, {})[0]}-hex)`),
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        width: (__VLS_unwrap(COLS, {})[0]),
        height: (BOARD_HEIGHT.value),
        fill: (`url(#${__VLS_unwrap(ids, {})[0]}-scan)`),
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        width: (__VLS_unwrap(COLS, {})[0]),
        height: (BOARD_HEIGHT.value),
        fill: (`url(#${__VLS_unwrap(ids, {})[0]}-vignette)`),
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.line)({
        ...{ class: "rail rail--glow" },
        x1: "0.03",
        y1: "0",
        x2: "0.03",
        y2: (__VLS_unwrap(DANGER_Y, {})[0]),
    });
    /** @type {__VLS_StyleScopedClasses['rail']} */ ;
    /** @type {__VLS_StyleScopedClasses['rail--glow']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.line)({
        ...{ class: "rail rail--glow" },
        x1: (__VLS_unwrap(COLS, {})[0] - 0.03),
        y1: "0",
        x2: (__VLS_unwrap(COLS, {})[0] - 0.03),
        y2: (__VLS_unwrap(DANGER_Y, {})[0]),
    });
    /** @type {__VLS_StyleScopedClasses['rail']} */ ;
    /** @type {__VLS_StyleScopedClasses['rail--glow']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.line)({
        ...{ class: "rail" },
        x1: "0.03",
        y1: "0",
        x2: "0.03",
        y2: (__VLS_unwrap(DANGER_Y, {})[0]),
    });
    /** @type {__VLS_StyleScopedClasses['rail']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.line)({
        ...{ class: "rail" },
        x1: (__VLS_unwrap(COLS, {})[0] - 0.03),
        y1: "0",
        x2: (__VLS_unwrap(COLS, {})[0] - 0.03),
        y2: (__VLS_unwrap(DANGER_Y, {})[0]),
    });
    /** @type {__VLS_StyleScopedClasses['rail']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        ...{ class: "ceiling" },
        x: "0",
        y: "-0.02",
        width: (__VLS_unwrap(COLS, {})[0]),
        height: "0.1",
    });
    /** @type {__VLS_StyleScopedClasses['ceiling']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        ...{ class: "laser" },
        ...{ class: ({ 'laser--hot': __VLS_ctx.danger }) },
    });
    /** @type {__VLS_StyleScopedClasses['laser']} */ ;
    /** @type {__VLS_StyleScopedClasses['laser--hot']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.line)({
        ...{ class: "laser__glow" },
        x1: "0.25",
        x2: (__VLS_unwrap(COLS, {})[0] - 0.25),
        y1: (__VLS_unwrap(DANGER_Y, {})[0]),
        y2: (__VLS_unwrap(DANGER_Y, {})[0]),
    });
    /** @type {__VLS_StyleScopedClasses['laser__glow']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.line)({
        ...{ class: "laser__beam" },
        x1: "0.25",
        x2: (__VLS_unwrap(COLS, {})[0] - 0.25),
        y1: (__VLS_unwrap(DANGER_Y, {})[0]),
        y2: (__VLS_unwrap(DANGER_Y, {})[0]),
    });
    /** @type {__VLS_StyleScopedClasses['laser__beam']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        ...{ class: "laser__emitter" },
        x: "0",
        y: (__VLS_unwrap(DANGER_Y, {})[0] - 0.14),
        width: "0.3",
        height: "0.28",
        rx: "0.05",
    });
    /** @type {__VLS_StyleScopedClasses['laser__emitter']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        ...{ class: "laser__emitter" },
        x: (__VLS_unwrap(COLS, {})[0] - 0.3),
        y: (__VLS_unwrap(DANGER_Y, {})[0] - 0.14),
        width: "0.3",
        height: "0.28",
        rx: "0.05",
    });
    /** @type {__VLS_StyleScopedClasses['laser__emitter']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        key: (__VLS_ctx.pushKey),
        ...{ class: "bubbles" },
        ...{ class: ({ 'bubbles--pushed': __VLS_ctx.pushKey > 0 }) },
    });
    /** @type {__VLS_StyleScopedClasses['bubbles']} */ ;
    /** @type {__VLS_StyleScopedClasses['bubbles--pushed']} */ ;
    const __VLS_5 = __VLS_tryAsConstant((__VLS_unwrap(bubbles, {})[0]));
    for (const [b] of __VLS_vFor(__VLS_nonNull(__VLS_5))) {
        const __VLS_6 = BubbleArt;
        // @ts-ignore
        const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new {}({
            // @ts-ignore
            key: (b.cell),
            // @ts-ignore
            value: (b.value),
            // @ts-ignore
            x: (b.x),
            // @ts-ignore
            y: (b.y),
            // @ts-ignore
            marked: (b.marked),
            // @ts-ignore
            symbols: (__VLS_ctx.symbols),
            // @ts-ignore
            ids: (__VLS_unwrap(ids, {})[0]),
        }));
        const __VLS_8 = __VLS_7({
            key: (b.cell),
            value: (b.value),
            x: (b.x),
            y: (b.y),
            marked: (b.marked),
            symbols: (__VLS_ctx.symbols),
            ids: (__VLS_unwrap(ids, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_7));
        // @ts-ignore
        [dragging, locked, danger, danger, COLS, COLS, COLS, COLS, COLS, COLS, COLS, COLS, COLS, COLS, COLS, COLS, COLS, COLS, BOARD_HEIGHT, BOARD_HEIGHT, BOARD_HEIGHT, BOARD_HEIGHT, BOARD_HEIGHT, BOARD_HEIGHT, t, ids, ids, ids, ids, ids, ids, ids, ids, ids, ids, ids, ids, HEX_W, HEX_W, HEX_W, HEX_W, HEX_W, HEX_W, HEX_W, HEX_W, HEX_H, HEX_H, HEX_H, HEX_H, HEX_H, DANGER_Y, DANGER_Y, DANGER_Y, DANGER_Y, DANGER_Y, DANGER_Y, DANGER_Y, DANGER_Y, DANGER_Y, DANGER_Y, pushKey, pushKey, bubbles, symbols,];
    }
    if (coachCentres.value.length > 0) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "coach-mark" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['coach-mark']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.mask, __VLS_intrinsics.mask)({
            id: (`${__VLS_unwrap(ids, {})[0]}-coach`),
            maskUnits: "userSpaceOnUse",
            x: "0",
            y: "0",
            width: (__VLS_unwrap(COLS, {})[0]),
            height: (BOARD_HEIGHT.value),
        });
        const __VLS_11 = __VLS_tryAsConstant((coachCentres.value));
        for (const [c, i] of __VLS_vFor(__VLS_nonNull(__VLS_11))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                key: (`o${i}`),
                cx: (c.x),
                cy: (c.y),
                r: "0.7",
                fill: "#fff",
            });
            // @ts-ignore
            [COLS, BOARD_HEIGHT, ids, coachCentres, coachCentres,];
        }
        const __VLS_12 = __VLS_tryAsConstant((coachCentres.value));
        for (const [c, i] of __VLS_vFor(__VLS_nonNull(__VLS_12))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                key: (`i${i}`),
                cx: (c.x),
                cy: (c.y),
                r: "0.58",
                fill: "#000",
            });
            // @ts-ignore
            [coachCentres,];
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            width: (__VLS_unwrap(COLS, {})[0]),
            height: (BOARD_HEIGHT.value),
            ...{ class: "coach-mark__band" },
            mask: (`url(#${__VLS_unwrap(ids, {})[0]}-coach)`),
        });
        /** @type {__VLS_StyleScopedClasses['coach-mark__band']} */ ;
    }
    if (__VLS_ctx.coachLine) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            ...{ class: "coach-mark coach-mark__line" },
            x: "0.12",
            y: (__VLS_unwrap(DANGER_Y, {})[0] - 0.3),
            width: (__VLS_unwrap(COLS, {})[0] - 0.24),
            height: "0.6",
            rx: "0.3",
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['coach-mark']} */ ;
        /** @type {__VLS_StyleScopedClasses['coach-mark__line']} */ ;
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        ...{ class: "ghosts" },
    });
    /** @type {__VLS_StyleScopedClasses['ghosts']} */ ;
    const __VLS_13 = __VLS_tryAsConstant((__VLS_ctx.ghosts));
    for (const [g] of __VLS_vFor(__VLS_nonNull(__VLS_13))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.template)({
            key: (g.id),
        });
        if (g.kind === 'blast') {
            __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                ...{ class: "shock" },
                ...{ style: ({ animationDelay: `${g.delay}ms` }) },
            });
            /** @type {__VLS_StyleScopedClasses['shock']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: (g.x),
                cy: (g.y),
                r: "1.6",
                ...{ class: "shock__ring" },
            });
            /** @type {__VLS_StyleScopedClasses['shock__ring']} */ ;
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                ...{ class: (`ghost ghost--${g.kind}`) },
                ...{ style: ({ animationDelay: `${g.delay}ms` }) },
            });
            const __VLS_14 = BubbleArt;
            // @ts-ignore
            const __VLS_15 = __VLS_asFunctionalComponent1(__VLS_14, new {}({
                // @ts-ignore
                value: (g.value),
                // @ts-ignore
                x: (g.x),
                // @ts-ignore
                y: (g.y),
                // @ts-ignore
                symbols: (__VLS_ctx.symbols),
                // @ts-ignore
                ids: (__VLS_unwrap(ids, {})[0]),
            }));
            const __VLS_16 = __VLS_15({
                value: (g.value),
                x: (g.x),
                y: (g.y),
                symbols: (__VLS_ctx.symbols),
                ids: (__VLS_unwrap(ids, {})[0]),
            }, ...__VLS_functionalComponentArgsRest(__VLS_15));
        }
        // @ts-ignore
        [COLS, COLS, BOARD_HEIGHT, ids, ids, DANGER_Y, symbols, coachLine, ghosts,];
    }
    if (aimShown.value && !cancelling.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "aim" },
            ...{ style: ({ '--glow': __VLS_unwrap(aimGlow, {})[0] }) },
        });
        /** @type {__VLS_StyleScopedClasses['aim']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            ...{ class: "aim__glow" },
            d: (__VLS_unwrap(aimPath, {})[0]),
        });
        /** @type {__VLS_StyleScopedClasses['aim__glow']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            ...{ class: "aim__beam" },
            d: (__VLS_unwrap(aimPath, {})[0]),
        });
        /** @type {__VLS_StyleScopedClasses['aim__beam']} */ ;
        const __VLS_19 = __VLS_tryAsConstant((__VLS_unwrap(bounces, {})[0]));
        for (const [p, i] of __VLS_vFor(__VLS_nonNull(__VLS_19))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                key: (i),
                ...{ class: "aim__bounce" },
                cx: (p.x),
                cy: (p.y),
                r: "0.12",
            });
            /** @type {__VLS_StyleScopedClasses['aim__bounce']} */ ;
            // @ts-ignore
            [aimShown, cancelling, aimGlow, aimPath, aimPath, bounces,];
        }
        if (landing.value) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                ...{ class: "aim__landing" },
            });
            /** @type {__VLS_StyleScopedClasses['aim__landing']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: (landing.value.x),
                cy: (landing.value.y),
                r: "0.46",
                ...{ class: "aim__ghost" },
            });
            /** @type {__VLS_StyleScopedClasses['aim__ghost']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                cx: (landing.value.x),
                cy: (landing.value.y),
                r: "0.08",
                ...{ class: "aim__dot" },
            });
            /** @type {__VLS_StyleScopedClasses['aim__dot']} */ ;
        }
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        ...{ class: "turret" },
        ...{ style: ({ '--glow': __VLS_unwrap(aimGlow, {})[0] }) },
    });
    /** @type {__VLS_StyleScopedClasses['turret']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        ...{ class: "turret__deck" },
        d: (`M0 ${BOARD_HEIGHT.value} V${__VLS_unwrap(SHOOTER_Y, {})[0] + 0.62} H${__VLS_unwrap(COLS, {})[0]} V${BOARD_HEIGHT.value} Z`),
    });
    /** @type {__VLS_StyleScopedClasses['turret__deck']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        ...{ class: "turret__deck-line" },
        d: (`M0 ${__VLS_unwrap(SHOOTER_Y, {})[0] + 0.62} H${__VLS_unwrap(COLS, {})[0]}`),
    });
    /** @type {__VLS_StyleScopedClasses['turret__deck-line']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        ...{ class: "turret__dome" },
        d: (`M${__VLS_unwrap(SHOOTER_X, {})[0] - 1.55} ${BOARD_HEIGHT.value} A1.55 1.25 0 0 1 ${__VLS_unwrap(SHOOTER_X, {})[0] + 1.55} ${BOARD_HEIGHT.value} Z`),
        fill: (`url(#${__VLS_unwrap(ids, {})[0]}-dome)`),
    });
    /** @type {__VLS_StyleScopedClasses['turret__dome']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        ...{ class: "turret__band" },
        d: (`M${__VLS_unwrap(SHOOTER_X, {})[0] - 1.3} ${BOARD_HEIGHT.value - 0.02} A1.3 1.02 0 0 1 ${__VLS_unwrap(SHOOTER_X, {})[0] + 1.3} ${BOARD_HEIGHT.value - 0.02}`),
    });
    /** @type {__VLS_StyleScopedClasses['turret__band']} */ ;
    const __VLS_20 = __VLS_tryAsConstant(([-0.95, 0, 0.95]));
    for (const [dx] of __VLS_vFor(__VLS_nonNull(__VLS_20))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            key: (dx),
            ...{ class: "turret__light" },
            cx: (__VLS_unwrap(SHOOTER_X, {})[0] + dx),
            cy: (BOARD_HEIGHT.value - (dx === 0 ? 0.22 : 0.3)),
            r: "0.06",
        });
        /** @type {__VLS_StyleScopedClasses['turret__light']} */ ;
        // @ts-ignore
        [COLS, COLS, BOARD_HEIGHT, BOARD_HEIGHT, BOARD_HEIGHT, BOARD_HEIGHT, BOARD_HEIGHT, BOARD_HEIGHT, BOARD_HEIGHT, ids, aimGlow, landing, landing, landing, landing, landing, SHOOTER_Y, SHOOTER_Y, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X,];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        key: (__VLS_unwrap(recoil, {})[0]),
        transform: (__VLS_unwrap(barrel, {})[0]),
        ...{ class: "turret__barrel" },
        ...{ class: ({ 'turret__barrel--fired': __VLS_unwrap(recoil, {})[0] > 0 }) },
    });
    /** @type {__VLS_StyleScopedClasses['turret__barrel']} */ ;
    /** @type {__VLS_StyleScopedClasses['turret__barrel--fired']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        ...{ class: "turret__fin" },
        d: (`M${__VLS_unwrap(SHOOTER_X, {})[0] - 0.36} ${__VLS_unwrap(SHOOTER_Y, {})[0] - 0.55} L${__VLS_unwrap(SHOOTER_X, {})[0] - 0.62} ${__VLS_unwrap(SHOOTER_Y, {})[0] - 0.25} L${__VLS_unwrap(SHOOTER_X, {})[0] - 0.36} ${__VLS_unwrap(SHOOTER_Y, {})[0] - 0.2} Z M${__VLS_unwrap(SHOOTER_X, {})[0] + 0.36} ${__VLS_unwrap(SHOOTER_Y, {})[0] - 0.55} L${__VLS_unwrap(SHOOTER_X, {})[0] + 0.62} ${__VLS_unwrap(SHOOTER_Y, {})[0] - 0.25} L${__VLS_unwrap(SHOOTER_X, {})[0] + 0.36} ${__VLS_unwrap(SHOOTER_Y, {})[0] - 0.2} Z`),
    });
    /** @type {__VLS_StyleScopedClasses['turret__fin']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: (`M${__VLS_unwrap(SHOOTER_X, {})[0] - 0.4} ${__VLS_unwrap(SHOOTER_Y, {})[0] - 0.1} L${__VLS_unwrap(SHOOTER_X, {})[0] - 0.27} ${__VLS_unwrap(SHOOTER_Y, {})[0] - 1.42} H${__VLS_unwrap(SHOOTER_X, {})[0] + 0.27} L${__VLS_unwrap(SHOOTER_X, {})[0] + 0.4} ${__VLS_unwrap(SHOOTER_Y, {})[0] - 0.1} Z`),
        fill: (`url(#${__VLS_unwrap(ids, {})[0]}-metal)`),
        ...{ class: "turret__body" },
    });
    /** @type {__VLS_StyleScopedClasses['turret__body']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        x: (__VLS_unwrap(SHOOTER_X, {})[0] - 0.34),
        y: (__VLS_unwrap(SHOOTER_Y, {})[0] - 1.56),
        width: "0.68",
        height: "0.24",
        rx: "0.06",
        ...{ class: "turret__muzzle" },
    });
    /** @type {__VLS_StyleScopedClasses['turret__muzzle']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        x: (__VLS_unwrap(SHOOTER_X, {})[0] - 0.17),
        y: (__VLS_unwrap(SHOOTER_Y, {})[0] - 1.3),
        width: "0.07",
        height: "0.9",
        rx: "0.035",
        ...{ class: "turret__stripe" },
    });
    /** @type {__VLS_StyleScopedClasses['turret__stripe']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        x: (__VLS_unwrap(SHOOTER_X, {})[0] + 0.1),
        y: (__VLS_unwrap(SHOOTER_Y, {})[0] - 1.3),
        width: "0.07",
        height: "0.9",
        rx: "0.035",
        ...{ class: "turret__stripe" },
    });
    /** @type {__VLS_StyleScopedClasses['turret__stripe']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: (__VLS_unwrap(SHOOTER_X, {})[0]),
        cy: (__VLS_unwrap(SHOOTER_Y, {})[0]),
        r: "0.62",
        ...{ class: "turret__chamber" },
    });
    /** @type {__VLS_StyleScopedClasses['turret__chamber']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        key: (`ring-${reload.value?.key ?? 0}`),
        cx: (__VLS_unwrap(SHOOTER_X, {})[0]),
        cy: (__VLS_unwrap(SHOOTER_Y, {})[0]),
        r: "0.62",
        ...{ class: "turret__chamber-ring" },
        ...{ class: ({ 'turret__chamber-ring--loaded': reload.value }) },
    });
    /** @type {__VLS_StyleScopedClasses['turret__chamber-ring']} */ ;
    /** @type {__VLS_StyleScopedClasses['turret__chamber-ring--loaded']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: (__VLS_unwrap(SHOOTER_X, {})[0]),
        cy: (__VLS_unwrap(SHOOTER_Y, {})[0]),
        r: "0.72",
        ...{ class: "turret__ticks" },
    });
    /** @type {__VLS_StyleScopedClasses['turret__ticks']} */ ;
    if (!__VLS_ctx.flight) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            key: (`load-${reload.value?.key ?? 0}`),
            ...{ class: "chamber-orb" },
            ...{ class: ({ 'chamber-orb--loading': reload.value }) },
            ...{ style: (reload.value ? { '--dx': `${reload.value.dx}px`, '--dy': `${reload.value.dy}px`, transformOrigin: `${__VLS_unwrap(SHOOTER_X, {})[0]}px ${__VLS_unwrap(SHOOTER_Y, {})[0]}px` } : undefined) },
        });
        /** @type {__VLS_StyleScopedClasses['chamber-orb']} */ ;
        /** @type {__VLS_StyleScopedClasses['chamber-orb--loading']} */ ;
        const __VLS_21 = BubbleArt;
        // @ts-ignore
        const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new {}({
            // @ts-ignore
            value: (__VLS_ctx.current),
            // @ts-ignore
            x: (__VLS_unwrap(SHOOTER_X, {})[0]),
            // @ts-ignore
            y: (__VLS_unwrap(SHOOTER_Y, {})[0]),
            // @ts-ignore
            symbols: (__VLS_ctx.symbols),
            // @ts-ignore
            ids: (__VLS_unwrap(ids, {})[0]),
        }));
        const __VLS_23 = __VLS_22({
            value: (__VLS_ctx.current),
            x: (__VLS_unwrap(SHOOTER_X, {})[0]),
            y: (__VLS_unwrap(SHOOTER_Y, {})[0]),
            symbols: (__VLS_ctx.symbols),
            ids: (__VLS_unwrap(ids, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_22));
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        ...{ class: "hold" },
        ...{ class: ({ 'hold--empty': __VLS_ctx.held === null }) },
    });
    /** @type {__VLS_StyleScopedClasses['hold']} */ ;
    /** @type {__VLS_StyleScopedClasses['hold--empty']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: (HOLD.value.x),
        cy: (HOLD.value.y),
        r: "0.5",
        ...{ class: "pod__shell" },
    });
    /** @type {__VLS_StyleScopedClasses['pod__shell']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: (HOLD.value.x),
        cy: (HOLD.value.y),
        r: "0.5",
        ...{ class: "hold__ring" },
    });
    /** @type {__VLS_StyleScopedClasses['hold__ring']} */ ;
    if (__VLS_ctx.held !== null) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            key: (__VLS_unwrap(holdKey, {})[0]),
            ...{ class: "slot-orb" },
            ...{ style: ({ transformOrigin: `${HOLD.value.x}px ${HOLD.value.y}px` }) },
        });
        /** @type {__VLS_StyleScopedClasses['slot-orb']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            transform: (`translate(${HOLD.value.x} ${HOLD.value.y}) scale(0.74) translate(${-HOLD.value.x} ${-HOLD.value.y})`),
        });
        const __VLS_26 = BubbleArt;
        // @ts-ignore
        const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new {}({
            // @ts-ignore
            value: (__VLS_ctx.held),
            // @ts-ignore
            x: (HOLD.value.x),
            // @ts-ignore
            y: (HOLD.value.y),
            // @ts-ignore
            symbols: (__VLS_ctx.symbols),
            // @ts-ignore
            ids: (__VLS_unwrap(ids, {})[0]),
            // @ts-ignore
            halo: (false),
        }));
        const __VLS_28 = __VLS_27({
            value: (__VLS_ctx.held),
            x: (HOLD.value.x),
            y: (HOLD.value.y),
            symbols: (__VLS_ctx.symbols),
            ids: (__VLS_unwrap(ids, {})[0]),
            halo: (false),
        }, ...__VLS_functionalComponentArgsRest(__VLS_27));
    }
    else {
        __VLS_asFunctionalElement1(__VLS_intrinsics.text, __VLS_intrinsics.text)({
            x: (HOLD.value.x),
            y: (HOLD.value.y + 0.08),
            ...{ class: "hold__label" },
        });
        /** @type {__VLS_StyleScopedClasses['hold__label']} */ ;
        (__VLS_unwrap(t, {})[0]('bubbles.play.holdLabel'));
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        ...{ class: "pod" },
    });
    /** @type {__VLS_StyleScopedClasses['pod']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: (NEXT.value.x),
        cy: (NEXT.value.y),
        r: "0.5",
        ...{ class: "pod__shell" },
    });
    /** @type {__VLS_StyleScopedClasses['pod__shell']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: (NEXT.value.x),
        cy: (NEXT.value.y),
        r: "0.5",
        ...{ class: "pod__ring" },
    });
    /** @type {__VLS_StyleScopedClasses['pod__ring']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        key: (__VLS_unwrap(podKey, {})[0]),
        ...{ class: "slot-orb" },
        ...{ style: ({ transformOrigin: `${NEXT.value.x}px ${NEXT.value.y}px` }) },
    });
    /** @type {__VLS_StyleScopedClasses['slot-orb']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        transform: (`translate(${NEXT.value.x} ${NEXT.value.y}) scale(0.74) translate(${-NEXT.value.x} ${-NEXT.value.y})`),
    });
    const __VLS_31 = BubbleArt;
    // @ts-ignore
    const __VLS_32 = __VLS_asFunctionalComponent1(__VLS_31, new {}({
        // @ts-ignore
        value: (__VLS_ctx.next),
        // @ts-ignore
        x: (NEXT.value.x),
        // @ts-ignore
        y: (NEXT.value.y),
        // @ts-ignore
        symbols: (__VLS_ctx.symbols),
        // @ts-ignore
        ids: (__VLS_unwrap(ids, {})[0]),
        // @ts-ignore
        halo: (false),
    }));
    const __VLS_33 = __VLS_32({
        value: (__VLS_ctx.next),
        x: (NEXT.value.x),
        y: (NEXT.value.y),
        symbols: (__VLS_ctx.symbols),
        ids: (__VLS_unwrap(ids, {})[0]),
        halo: (false),
    }, ...__VLS_functionalComponentArgsRest(__VLS_32));
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        ...{ class: "pod__swap" },
        d: (`M${NEXT.value.x - 0.95} ${NEXT.value.y - 0.12} q0.2 -0.22 0.42 0 m0 0 l-0.1 -0.08 m0.1 0.08 l-0.12 0.04 M${NEXT.value.x - 0.53} ${NEXT.value.y + 0.12} q-0.2 0.22 -0.42 0 m0 0 l0.1 0.08 m-0.1 -0.08 l0.12 -0.04`),
    });
    /** @type {__VLS_StyleScopedClasses['pod__swap']} */ ;
    if (flyingAt.value && __VLS_ctx.flight) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "flying" },
            ...{ style: ({ '--glow': glowOf(__VLS_ctx.flight.value) }) },
        });
        /** @type {__VLS_StyleScopedClasses['flying']} */ ;
        const __VLS_36 = __VLS_tryAsConstant((__VLS_unwrap(tail, {})[0]));
        for (const [p, i] of __VLS_vFor(__VLS_nonNull(__VLS_36))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                key: (i),
                ...{ class: "flying__tail" },
                cx: (p.x),
                cy: (p.y),
                r: (0.42 * (1 - i / __VLS_unwrap(TAIL, {})[0])),
                opacity: (0.42 * (1 - i / __VLS_unwrap(TAIL, {})[0])),
            });
            /** @type {__VLS_StyleScopedClasses['flying__tail']} */ ;
            // @ts-ignore
            [t, ids, ids, ids, ids, symbols, symbols, symbols, SHOOTER_Y, SHOOTER_Y, SHOOTER_Y, SHOOTER_Y, SHOOTER_Y, SHOOTER_Y, SHOOTER_Y, SHOOTER_Y, SHOOTER_Y, SHOOTER_Y, SHOOTER_Y, SHOOTER_Y, SHOOTER_Y, SHOOTER_Y, SHOOTER_Y, SHOOTER_Y, SHOOTER_Y, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, SHOOTER_X, recoil, recoil, barrel, reload, reload, reload, reload, reload, reload, reload, flight, flight, flight, current, held, held, held, HOLD, HOLD, HOLD, HOLD, HOLD, HOLD, HOLD, HOLD, HOLD, HOLD, HOLD, HOLD, HOLD, HOLD, holdKey, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, NEXT, podKey, next, flyingAt, tail, TAIL, TAIL,];
        }
        const __VLS_37 = BubbleArt;
        // @ts-ignore
        const __VLS_38 = __VLS_asFunctionalComponent1(__VLS_37, new {}({
            // @ts-ignore
            value: (__VLS_ctx.flight.value),
            // @ts-ignore
            x: (flyingAt.value.x),
            // @ts-ignore
            y: (flyingAt.value.y),
            // @ts-ignore
            symbols: (__VLS_ctx.symbols),
            // @ts-ignore
            ids: (__VLS_unwrap(ids, {})[0]),
        }));
        const __VLS_39 = __VLS_38({
            value: (__VLS_ctx.flight.value),
            x: (flyingAt.value.x),
            y: (flyingAt.value.y),
            symbols: (__VLS_ctx.symbols),
            ids: (__VLS_unwrap(ids, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_38));
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.canvas)({
        ref: "canvas",
        ...{ class: "particles" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['particles']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                void $event;
                return (__VLS_unwrap(emit, {})[0]('swap'));
                // @ts-ignore
                [ids, symbols, flight, flyingAt, flyingAt, emit,];
            } },
        type: "button",
        ...{ class: "swap" },
        ...{ style: (__VLS_unwrap(nextStyle, {})[0]) },
        disabled: (__VLS_ctx.locked),
        'aria-label': (__VLS_unwrap(t, {})[0]('bubbles.play.next', { bubble: bubbleName(__VLS_ctx.next) })),
    });
    /** @type {__VLS_StyleScopedClasses['swap']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                void $event;
                return (__VLS_unwrap(emit, {})[0]('hold'));
                // @ts-ignore
                [locked, t, next, emit, nextStyle,];
            } },
        type: "button",
        ...{ class: "swap" },
        ...{ style: (__VLS_unwrap(holdStyle, {})[0]) },
        disabled: (__VLS_ctx.locked),
        'aria-label': (__VLS_ctx.held === null ? __VLS_unwrap(t, {})[0]('bubbles.play.holdEmpty') : __VLS_unwrap(t, {})[0]('bubbles.play.held', { bubble: bubbleName(__VLS_ctx.held) })),
    });
    /** @type {__VLS_StyleScopedClasses['swap']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "visually-hidden" },
    });
    /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
    (__VLS_unwrap(t, {})[0]('bubbles.play.current', { bubble: bubbleName(__VLS_ctx.current) }));
    // @ts-ignore
    [locked, t, t, t, current, held, held, holdStyle,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
});
export default {};
