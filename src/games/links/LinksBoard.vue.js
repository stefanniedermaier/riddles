/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref, useId, watch } from 'vue';
import { gridCursorTarget } from '@/core/grid';
import { t } from '@/core/i18n';
import { resolvedTheme } from '@/core/theme';
import { useGridStroke } from '@/core/useGridPointer';
import { areAdjacent } from './logic/grid';
import { colorLabel, lineColor } from './palette';
const { defineProps, defineEmits, } = {};
const props = defineProps();
const emit = defineEmits();
const board = ref(null);
const total = computed(() => props.size * props.size);
const colorOf = (color) => lineColor(resolvedTheme.value, color);
/** Colour covering each cell (for the tint), -1 if none. */
const owners = computed(() => {
    const owners = new Array(total.value).fill(-1);
    props.paths.forEach((path, color) => path.forEach((cell) => (owners[cell] = color)));
    return owners;
});
function cellStyle(cell) {
    const owner = owners.value[cell];
    if (owner < 0)
        return undefined;
    return { background: `color-mix(in srgb, ${colorOf(owner)} 24%, var(--links-cell))` };
}
const center = (cell) => ({ x: (cell % props.size) + 0.5, y: Math.floor(cell / props.size) + 0.5 });
const lines = computed(() => props.paths
    .map((path, color) => ({
    color,
    points: path.map((cell) => `${center(cell).x},${center(cell).y}`).join(' '),
    length: path.length,
}))
    .filter((line) => line.length >= 2));
/** SVG path through the marked cells' centres (an outline around it, drawn inside the cells). */
const markPath = computed(() => {
    const cells = props.mark ?? [];
    const parts = cells.map((cell, i) => {
        const { x, y } = center(cell);
        const joined = i > 0 && areAdjacent(props.size, cells[i - 1], cell);
        // A cell on its own is a zero-length segment: its round caps draw a ring around it.
        const alone = !joined && (i === cells.length - 1 || !areAdjacent(props.size, cell, cells[i + 1]));
        return `${joined ? 'L' : 'M'}${x} ${y}${alone ? `L${x} ${y}` : ''}`;
    });
    return parts.length ? parts.join('') : null;
});
const dots = computed(() => props.endpoints.flatMap((e) => [
    { key: `${e.color}a`, color: e.color, ...center(e.a) },
    { key: `${e.color}b`, color: e.color, ...center(e.b) },
]));
/** Dot colour per cell, -1 if none. */
const dotAt = computed(() => {
    const dots = new Array(total.value).fill(-1);
    for (const e of props.endpoints)
        dots[e.a] = dots[e.b] = e.color;
    return dots;
});
function cellLabel(cell) {
    const n = props.size;
    const parts = [t('links.play.cell', { row: Math.floor(cell / n) + 1, col: (cell % n) + 1 })];
    const dot = dotAt.value[cell];
    const owner = owners.value[cell];
    if (dot >= 0)
        parts.push(t('links.play.dot', { color: colorLabel(dot) }));
    else if (owner >= 0)
        parts.push(t('links.play.line', { color: colorLabel(owner) }));
    return parts.join(', ');
}
/** Colour of the line a stroke from `cell` draws (a dot or a line on it), -1 if none. */
function colorAt(cell) {
    const dot = dotAt.value[cell];
    return dot >= 0 ? dot : owners.value[cell];
}
// --- Drawing state ------------------------------------------------------------------
//
// A line is drawn by dragging, or step by step (WCAG 2.5.1/2.5.7: no dragging needed):
// - tap mode: a tap on a dot or a line starts it, every further tap extends it to the tapped
//   cell (gaps are filled along the row, then the column), tapping the last cell again,
//   reaching the matching dot or leaving the board finishes it;
// - keyboard: Enter/Space starts and ends a line at the cursor, the arrow keys draw.
/** Keyboard cursor; also follows the pointer. */
const cursor = ref(0);
/** A line is drawn by taps or keys (not by a drag in progress). */
const drawing = ref(false);
/** Colour of the line drawn in tap mode, -1 if not in tap mode. */
const tapColor = ref(-1);
function stopDrawing() {
    tapColor.value = -1;
    if (!drawing.value)
        return;
    drawing.value = false;
    emit('end');
}
// The line just reached its matching dot: a tapped line is finished.
watch(() => tapColor.value >= 0 && props.connected[tapColor.value] === true, (done) => done && stopDrawing());
// --- Pointer input ------------------------------------------------------------------
const pointer = useGridStroke({
    board,
    columns: () => props.size,
    rows: () => props.size,
    disabled: () => props.disabled,
    onStart: (cell) => {
        if (drawing.value) {
            // Tap mode (or a key-drawn line): the last cell again finishes, others extend.
            if (cell === cursor.value) {
                stopDrawing();
                return false;
            }
            cursor.value = cell;
            emit('move', cell);
            return;
        }
        // A refused start ignores the whole gesture (no tap mode either).
        if (props.startable && !props.startable(cell))
            return false;
        cursor.value = cell;
        emit('start', cell);
    },
    onMove: (cell) => {
        cursor.value = cell;
        emit('move', cell);
    },
    onEnd: ({ start, moved, cancelled }) => {
        if (cancelled)
            stopDrawing();
        // A drag in tap mode keeps the line open for further taps.
        if (drawing.value)
            return;
        if (!moved && !cancelled && colorAt(start) >= 0) {
            // A tap on a dot or a line: draw it on with further taps.
            drawing.value = true;
            tapColor.value = colorAt(start);
            return;
        }
        emit('end');
    },
});
// --- Keyboard input -------------------------------------------------------------------
/** Prefix for cell ids (the focused grid points screen readers to the cursor cell). */
const idPrefix = useId();
function onKeydown(event) {
    if (props.disabled)
        return;
    const plain = !event.ctrlKey && !event.metaKey && !event.altKey;
    switch (event.key) {
        case ' ':
        case 'Enter':
            if (!plain)
                return;
            event.preventDefault();
            if (drawing.value)
                stopDrawing();
            else if (!props.startable || props.startable(cursor.value)) {
                drawing.value = true;
                emit('start', cursor.value);
            }
            return;
        case 'Escape':
            if (!drawing.value)
                return;
            event.preventDefault();
            event.stopPropagation();
            stopDrawing();
            return;
    }
    const next = gridCursorTarget(event, cursor.value, props.size);
    if (next === null)
        return;
    event.preventDefault();
    if (next === cursor.value)
        return;
    cursor.value = next;
    if (drawing.value)
        emit('move', next);
}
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
const __VLS_dotValueBindings = () => ({
    pointer: {},
    drawing: {},
    cursor: {},
    markPath: {},
});
const __VLS_template = () => {
    const { pointer, drawing, cursor, markPath } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['links-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['links-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['cursor']} */ ;
    /** @type {__VLS_StyleScopedClasses['cursor--drawing']} */ ;
    /** @type {__VLS_StyleScopedClasses['dot__label']} */ ;
    /** @type {__VLS_StyleScopedClasses['line--flash']} */ ;
    /** @type {__VLS_StyleScopedClasses['dot--flash']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onPointerdown: (pointer.value.onPointerDown) },
        ...{ onPointermove: (pointer.value.onPointerMove) },
        ...{ onPointerup: (pointer.value.onPointerUp) },
        ...{ onPointercancel: (pointer.value.onPointerCancel) },
        ...{ onLostpointercapture: (pointer.value.onPointerCancel) },
        ...{ onKeydown: (onKeydown) },
        ...{ onBlur: (stopDrawing) },
        ...{ onContextmenu: () => { } },
        ref: "board",
        ...{ class: "links-board no-select" },
        ...{ class: ({ 'links-board--disabled': __VLS_ctx.disabled }) },
        ...{ style: ({ '--n': __VLS_ctx.size }) },
        role: "grid",
        'aria-label': (__VLS_unwrap(t, {})[0]('links.play.board', { size: __VLS_ctx.size })),
        'aria-activedescendant': (`${__VLS_unwrap(idPrefix, {})[0]}-${cursor.value}`),
        tabindex: "0",
    });
    /** @type {__VLS_StyleScopedClasses['links-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['no-select']} */ ;
    /** @type {__VLS_StyleScopedClasses['links-board--disabled']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_ctx.size));
    for (const [row] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (row),
            ...{ class: "row" },
            role: "row",
        });
        /** @type {__VLS_StyleScopedClasses['row']} */ ;
        const __VLS_1 = __VLS_tryAsConstant((__VLS_ctx.size));
        for (const [col] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
                id: (`${__VLS_unwrap(idPrefix, {})[0]}-${(row - 1) * __VLS_ctx.size + col - 1}`),
                key: (col),
                ...{ class: "cell" },
                role: "gridcell",
                'data-cell': ((row - 1) * __VLS_ctx.size + col - 1),
                'aria-label': (cellLabel((row - 1) * __VLS_ctx.size + col - 1)),
                'aria-selected': (drawing.value && cursor.value === (row - 1) * __VLS_ctx.size + col - 1 ? true : undefined),
                ...{ style: (cellStyle((row - 1) * __VLS_ctx.size + col - 1)) },
            });
            /** @type {__VLS_StyleScopedClasses['cell']} */ ;
            // @ts-ignore
            [pointer, pointer, pointer, pointer, pointer, disabled, size, size, size, size, size, size, size, size, size, t, idPrefix, idPrefix, cursor, cursor, drawing,];
        }
        // @ts-ignore
        [];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "overlay" },
        viewBox: (`0 0 ${__VLS_ctx.size} ${__VLS_ctx.size}`),
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['overlay']} */ ;
    if (markPath.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.mask, __VLS_intrinsics.mask)({
            id: (`${__VLS_unwrap(idPrefix, {})[0]}-mark`),
            maskUnits: "userSpaceOnUse",
            x: "0",
            y: "0",
            width: (__VLS_ctx.size),
            height: (__VLS_ctx.size),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            width: (__VLS_ctx.size),
            height: (__VLS_ctx.size),
            fill: "#fff",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            ...{ class: "mark mark--cut" },
            d: (markPath.value),
        });
        /** @type {__VLS_StyleScopedClasses['mark']} */ ;
        /** @type {__VLS_StyleScopedClasses['mark--cut']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            ...{ class: "mark" },
            d: (markPath.value),
            mask: (`url(#${__VLS_unwrap(idPrefix, {})[0]}-mark)`),
        });
        /** @type {__VLS_StyleScopedClasses['mark']} */ ;
    }
    const __VLS_2 = __VLS_tryAsConstant((__VLS_unwrap(lines, {})[0]));
    for (const [line] of __VLS_vFor(__VLS_nonNull(__VLS_2))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.polyline)({
            key: (line.color),
            ...{ class: "line" },
            ...{ class: ({ 'line--done': __VLS_ctx.connected[line.color], 'line--flash': __VLS_ctx.flash === line.color }) },
            points: (line.points),
            stroke: (__VLS_unwrap(colorOf, {})[0](line.color)),
        });
        /** @type {__VLS_StyleScopedClasses['line']} */ ;
        /** @type {__VLS_StyleScopedClasses['line--done']} */ ;
        /** @type {__VLS_StyleScopedClasses['line--flash']} */ ;
        // @ts-ignore
        [size, size, size, size, size, size, idPrefix, idPrefix, markPath, markPath, markPath, lines, connected, flash, colorOf,];
    }
    const __VLS_3 = __VLS_tryAsConstant((__VLS_unwrap(dots, {})[0]));
    for (const [dot] of __VLS_vFor(__VLS_nonNull(__VLS_3))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            key: (dot.key),
            ...{ class: ({ 'dot--flash': __VLS_ctx.flash === dot.color }) },
        });
        /** @type {__VLS_StyleScopedClasses['dot--flash']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            ...{ class: "dot" },
            cx: (dot.x),
            cy: (dot.y),
            r: "0.34",
            fill: (__VLS_unwrap(colorOf, {})[0](dot.color)),
        });
        /** @type {__VLS_StyleScopedClasses['dot']} */ ;
        if (__VLS_ctx.showLabels) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.text, __VLS_intrinsics.text)({
                ...{ class: "dot__label" },
                x: (dot.x),
                y: (dot.y),
                'text-anchor': "middle",
                'dominant-baseline': "central",
            });
            /** @type {__VLS_StyleScopedClasses['dot__label']} */ ;
            (__VLS_unwrap(colorLabel, {})[0](dot.color));
        }
        // @ts-ignore
        [flash, colorOf, dots, showLabels, colorLabel,];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        ...{ class: "cursor" },
        ...{ class: ({ 'cursor--drawing': drawing.value }) },
        x: ((cursor.value % __VLS_ctx.size) + 0.06),
        y: (Math.floor(cursor.value / __VLS_ctx.size) + 0.06),
        width: "0.88",
        height: "0.88",
    });
    /** @type {__VLS_StyleScopedClasses['cursor']} */ ;
    /** @type {__VLS_StyleScopedClasses['cursor--drawing']} */ ;
    // @ts-ignore
    [size, size, cursor, cursor, drawing,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
});
export default {};
