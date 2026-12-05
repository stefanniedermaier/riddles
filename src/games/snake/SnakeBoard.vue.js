/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onMounted, ref, useId, watch } from 'vue';
import { t } from '@/core/i18n';
import { useSwipe } from '@/core/input';
import { motionEnabled } from '@/core/theme';
const { defineProps, defineEmits, defineExpose, } = {};
const props = defineProps();
const emit = defineEmits();
const patternId = `snake-grid-${useId()}`;
const centre = (cell) => [(cell % props.size) + 0.5, Math.floor(cell / props.size) + 0.5];
/** One step from cell `a` to its neighbour `b` as a vector – across the border too (open mode). */
function stepVector(a, b) {
    const size = props.size;
    let dx = (b % size) - (a % size);
    let dy = Math.floor(b / size) - Math.floor(a / size);
    if (dx > 1)
        dx -= size;
    if (dx < -1)
        dx += size;
    if (dy > 1)
        dy -= size;
    if (dy < -1)
        dy += size;
    return [dx, dy];
}
const fmt = (value) => value.toFixed(3);
/**
 * The snake of the current step as one continuous line in "unrolled" board coordinates (a
 * snake passing through the border simply continues beyond the edge): the head, the vector
 * the head glides along (from the cell behind it), the points of the body behind the head and
 * – while the tail end glides out of the cell it gave up – the vector of the tail end.
 */
const shape = computed(() => {
    const body = props.body;
    const head = centre(body[0]);
    const headStep = body.length > 1 ? stepVector(body[1], body[0]) : [0, 0];
    const points = [];
    let [x, y] = head;
    for (let i = 1; i < body.length; i++) {
        const [dx, dy] = stepVector(body[i], body[i - 1]);
        x -= dx;
        y -= dy;
        points.push([x, y]);
    }
    const tailStep = props.leftTail !== null ? stepVector(props.leftTail, body[body.length - 1]) : null;
    const tail = [x, y];
    return { head, headStep, points, tail, tailStep };
});
/**
 * Where the line is drawn: on the board, and – where it runs over an edge – once more shifted
 * by the board size, so the part beyond the edge appears on the other side (the SVG clips the
 * rest). Decided once per step for the whole glide (both ends at either end of their way).
 */
const copies = computed(() => {
    const size = props.size;
    const { head, headStep, points, tail, tailStep } = shape.value;
    const all = [head, [head[0] - headStep[0], head[1] - headStep[1]], ...points];
    if (tailStep)
        all.push([tail[0] - tailStep[0], tail[1] - tailStep[1]]);
    const xs = all.map((point) => point[0]);
    const ys = all.map((point) => point[1]);
    const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const result = [];
    for (const ox of [-size, 0, size]) {
        for (const oy of [-size, 0, size]) {
            // The line is 0.8 wide: a copy within half a cell of the board can show.
            const margin = 0.5;
            if (maxX + ox > -margin && minX + ox < size + margin && maxY + oy > -margin && minY + oy < size + margin) {
                result.push([ox, oy]);
            }
        }
    }
    return result;
});
/** The body behind the head of every copy as path segments (`L x y …`), once per step. */
const middles = computed(() => copies.value.map(([ox, oy]) => shape.value.points.map(([x, y]) => `L${fmt(x + ox)} ${fmt(y + oy)}`).join('')));
/**
 * Heads that can show during this step – two while the head passes through the border – at
 * their place in the cell (the glide moves them all by the same vector, see `paint`).
 */
const heads = computed(() => {
    const { head, headStep } = shape.value;
    const forward = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
    const [fx, fy] = forward[props.direction];
    const side = [-fy, fx];
    const near = (x, y) => x > -0.5 && x < props.size + 0.5 && y > -0.5 && y < props.size + 0.5;
    return copies.value
        .map(([ox, oy]) => [head[0] + ox, head[1] + oy])
        .filter(([x, y]) => near(x, y) || near(x - headStep[0], y - headStep[1]))
        .map(([x, y]) => ({
        x,
        y,
        // Eyes look the way the snake moves.
        eyes: [1, -1].map((s) => ({
            x: x + fx * 0.12 + side[0] * 0.2 * s,
            y: y + fy * 0.12 + side[1] * 0.2 * s,
            px: x + fx * 0.18 + side[0] * 0.2 * s,
            py: y + fy * 0.18 + side[1] * 0.2 * s,
        })),
    }));
});
const foodPoint = computed(() => (props.food >= 0 ? centre(props.food) : null));
const stonePoints = computed(() => props.stones.map(centre));
// --- Drawing the glide --------------------------------------------------------------
const bodyPath = ref(null);
const stripePath = ref(null);
const headGroup = ref(null);
/** 0…1 between the last step and the next (1 at rest); not reactive. */
let progress = 1;
/** Writes the line and the head offset for the current progress into the DOM. */
function paint() {
    const f = motionEnabled.value ? progress : 1;
    const { head, headStep, tail, tailStep } = shape.value;
    const back = 1 - f;
    const hx = head[0] - headStep[0] * back;
    const hy = head[1] - headStep[1] * back;
    const tailEnd = tailStep && f < 1 ? [tail[0] - tailStep[0] * back, tail[1] - tailStep[1] * back] : null;
    const middle = middles.value;
    let d = '';
    copies.value.forEach(([ox, oy], i) => {
        d += `M${fmt(hx + ox)} ${fmt(hy + oy)}${middle[i]}`;
        if (tailEnd)
            d += `L${fmt(tailEnd[0] + ox)} ${fmt(tailEnd[1] + oy)}`;
    });
    bodyPath.value?.setAttribute('d', d);
    stripePath.value?.setAttribute('d', d);
    headGroup.value?.setAttribute('transform', `translate(${fmt(-headStep[0] * back)} ${fmt(-headStep[1] * back)})`);
}
/** Moves the head and the tail end to `value` (0…1) of their way to the next cell. */
function setProgress(value) {
    progress = value;
    paint();
}
// A new step (or board) is drawn after the render that brought it.
watch([shape, copies], paint, { flush: 'post' });
watch(motionEnabled, paint);
onMounted(paint);
const __VLS_exposed = { setProgress };
defineExpose(__VLS_exposed);
// --- Swipe and tap ------------------------------------------------------------------
const { onPointerDown } = useSwipe({
    threshold: 18,
    // While the finger moves, one axis must clearly dominate (a curved thumb starts diagonally).
    dominance: 1.4,
    onSwipe: (direction) => emit('turn', direction),
    onTap: () => emit('tap'),
    // A second finger (pinch to zoom) never turns the snake: it pauses the game.
    onMultitouch: () => emit('multitouch'),
});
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
const __VLS_dotValueBindings = () => ({
    foodPoint: {},
});
const __VLS_template = () => {
    const { foodPoint } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['snake-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['border']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onPointerdown: (__VLS_unwrap(onPointerDown, {})[0]) },
        ...{ onContextmenu: () => { } },
        ...{ class: "snake-board no-select" },
        ...{ class: ({ 'snake-board--wrap': __VLS_ctx.wrap, 'snake-board--dead': __VLS_ctx.dead }) },
    });
    /** @type {__VLS_StyleScopedClasses['snake-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['no-select']} */ ;
    /** @type {__VLS_StyleScopedClasses['snake-board--wrap']} */ ;
    /** @type {__VLS_StyleScopedClasses['snake-board--dead']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        viewBox: (`0 0 ${__VLS_ctx.size} ${__VLS_ctx.size}`),
        role: "img",
        'aria-label': (__VLS_unwrap(t, {})[0]('snake.play.board')),
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.defs, __VLS_intrinsics.defs)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.pattern, __VLS_intrinsics.pattern)({
        id: (__VLS_unwrap(patternId, {})[0]),
        width: "2",
        height: "2",
        patternUnits: "userSpaceOnUse",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        width: "1",
        height: "1",
        ...{ class: "grid-cell" },
    });
    /** @type {__VLS_StyleScopedClasses['grid-cell']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        x: "1",
        y: "1",
        width: "1",
        height: "1",
        ...{ class: "grid-cell" },
    });
    /** @type {__VLS_StyleScopedClasses['grid-cell']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        width: (__VLS_ctx.size),
        height: (__VLS_ctx.size),
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        width: (__VLS_ctx.size),
        height: (__VLS_ctx.size),
        fill: (`url(#${__VLS_unwrap(patternId, {})[0]})`),
    });
    const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(stonePoints, {})[0]));
    for (const [[x, y], i] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            key: (`s${i}`),
            ...{ class: "stone" },
            x: (x - 0.45),
            y: (y - 0.45),
            width: "0.9",
            height: "0.9",
            rx: "0.22",
        });
        /** @type {__VLS_StyleScopedClasses['stone']} */ ;
        // @ts-ignore
        [onPointerDown, wrap, dead, size, size, size, size, size, size, t, patternId, patternId, stonePoints,];
    }
    if (foodPoint.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            key: (__VLS_ctx.food),
            ...{ class: "food" },
            transform: (`translate(${foodPoint.value[0]} ${foodPoint.value[1]})`),
        });
        /** @type {__VLS_StyleScopedClasses['food']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            ...{ class: "food__inner" },
        });
        /** @type {__VLS_StyleScopedClasses['food__inner']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            ...{ class: "food__leaf" },
            d: "M0.02 -0.3 C0.1 -0.48 0.3 -0.5 0.36 -0.42 C0.28 -0.3 0.12 -0.28 0.02 -0.3 Z",
        });
        /** @type {__VLS_StyleScopedClasses['food__leaf']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            ...{ class: "food__fruit" },
            r: "0.33",
            cy: "0.04",
        });
        /** @type {__VLS_StyleScopedClasses['food__fruit']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            ...{ class: "food__shine" },
            r: "0.08",
            cx: "-0.12",
            cy: "-0.08",
        });
        /** @type {__VLS_StyleScopedClasses['food__shine']} */ ;
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        ...{ class: "snake" },
    });
    /** @type {__VLS_StyleScopedClasses['snake']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        ref: "bodyPath",
        ...{ class: "snake__body" },
    });
    /** @type {__VLS_StyleScopedClasses['snake__body']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        ref: "stripePath",
        ...{ class: "snake__stripe" },
    });
    /** @type {__VLS_StyleScopedClasses['snake__stripe']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        ref: "headGroup",
    });
    const __VLS_1 = __VLS_tryAsConstant((__VLS_unwrap(heads, {})[0]));
    for (const [head, h] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            key: (h),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            ...{ class: "snake__head" },
            cx: (head.x),
            cy: (head.y),
            r: "0.47",
        });
        /** @type {__VLS_StyleScopedClasses['snake__head']} */ ;
        const __VLS_2 = __VLS_tryAsConstant((head.eyes));
        for (const [eye, i] of __VLS_vFor(__VLS_nonNull(__VLS_2))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                key: (i),
            });
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                ...{ class: "snake__eye" },
                cx: (eye.x),
                cy: (eye.y),
                r: "0.13",
            });
            /** @type {__VLS_StyleScopedClasses['snake__eye']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                ...{ class: "snake__pupil" },
                cx: (eye.px),
                cy: (eye.py),
                r: "0.065",
            });
            /** @type {__VLS_StyleScopedClasses['snake__pupil']} */ ;
            // @ts-ignore
            [foodPoint, foodPoint, foodPoint, food, heads,];
        }
        // @ts-ignore
        [];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        ...{ class: "border" },
        x: "0.04",
        y: "0.04",
        width: (__VLS_ctx.size - 0.08),
        height: (__VLS_ctx.size - 0.08),
    });
    /** @type {__VLS_StyleScopedClasses['border']} */ ;
    // @ts-ignore
    [size, size,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    setup: () => __VLS_exposed,
    __typeEmits: {},
    __typeProps: {},
});
export default {};
