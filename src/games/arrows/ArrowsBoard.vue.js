/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref, useId } from 'vue';
import { gridCursorTarget } from '@/core/grid';
import { t } from '@/core/i18n';
import { resolvedTheme } from '@/core/theme';
import { useGridPress } from '@/core/useGridPointer';
import { headOf, rayCells } from './logic/analysis';
import { DELTAS } from './logic/types';
import { arrowColor } from './palette';
import { arrowsSettings } from './settings';
const { defineProps, defineEmits, } = {};
const props = defineProps();
const emit = defineEmits();
const board = ref(null);
const total = computed(() => props.size * props.size);
const DIRECTION_KEYS = ['up', 'right', 'down', 'left'];
const leavingIds = computed(() => new Map(props.leaving.map((entry) => [entry.id, entry.key])));
/** Arrows drawn on the board: still present or currently leaving. */
const shown = computed(() => {
    const removed = new Set(props.removed);
    return props.arrows.filter((arrow) => !removed.has(arrow.id) || leavingIds.value.has(arrow.id));
});
/** Arrow id per cell for accessibility labels (leaving arrows excluded). */
const owners = computed(() => {
    const owners = new Array(total.value).fill(-1);
    const removed = new Set(props.removed);
    for (const arrow of props.arrows) {
        if (removed.has(arrow.id))
            continue;
        for (const cell of arrow.cells)
            owners[cell] = arrow.id;
    }
    return owners;
});
const center = (cell) => ({ x: (cell % props.size) + 0.5, y: Math.floor(cell / props.size) + 0.5 });
const unit = (dir) => ({ x: DELTAS[dir][1], y: DELTAS[dir][0] });
/**
 * Arrow geometry (in cells, from a cell's centre). Tip and tail end the same distance from
 * their cell's edge (`REACH`), so all arrows keep the same margin to the board's edge and to
 * each other; the head is a little wider than the shaft.
 */
const REACH = 0.34;
const SHAFT = 0.15;
const HEAD_BACK = 0.1;
const HEAD_HALF = 0.27;
const drawn = computed(() => shown.value.map((arrow) => {
    const d = unit(arrow.dir);
    const c = center(headOf(arrow));
    const body = arrow.cells.map(center);
    // The tail: from the first cell's centre away from the second one (or against the
    // direction for a one-cell arrow), so that its round cap ends at REACH.
    const second = body[1];
    const back = second ? { x: body[0].x - second.x, y: body[0].y - second.y } : { x: -d.x, y: -d.y };
    const tail = { x: body[0].x + back.x * (REACH - SHAFT), y: body[0].y + back.y * (REACH - SHAFT) };
    if (body.length === 1)
        body.unshift(tail);
    else
        body[0] = tail;
    // End the shaft inside the arrowhead so the round cap does not poke out.
    body[body.length - 1] = { x: c.x + d.x * 0.05, y: c.y + d.y * 0.05 };
    const p = { x: -d.y, y: d.x };
    const tip = { x: c.x + d.x * REACH, y: c.y + d.y * REACH };
    const b1 = { x: c.x - d.x * HEAD_BACK + p.x * HEAD_HALF, y: c.y - d.y * HEAD_BACK + p.y * HEAD_HALF };
    const b2 = { x: c.x - d.x * HEAD_BACK - p.x * HEAD_HALF, y: c.y - d.y * HEAD_BACK - p.y * HEAD_HALF };
    let length = 0;
    for (let i = 1; i < body.length; i++) {
        length += Math.hypot(body[i].x - body[i - 1].x, body[i].y - body[i - 1].y);
    }
    // Far enough for the tail to follow the head out of the board along a straight line.
    const travel = props.size + length + 1;
    const end = body[body.length - 1];
    const exit = [...body, { x: end.x + d.x * travel, y: end.y + d.y * travel }];
    return {
        id: arrow.id,
        color: arrowColor(resolvedTheme.value, arrow.dir, arrowsSettings.value.colorByDirection),
        points: body.map((pt) => `${pt.x},${pt.y}`).join(' '),
        head: `M${tip.x},${tip.y}L${b1.x},${b1.y}L${b2.x},${b2.y}Z`,
        exitPoints: exit.map((pt) => `${pt.x},${pt.y}`).join(' '),
        length,
        travel,
        dx: d.x,
        dy: d.y,
        leaveKey: leavingIds.value.get(arrow.id),
    };
}));
/** Cells between a bumped arrow's head and its blocker (for the optional highlight). */
const bumpPath = computed(() => {
    const bump = props.bump;
    if (!bump || !props.showBlockedPath)
        return [];
    const arrow = props.arrows[bump.arrow];
    const blocker = props.arrows[bump.blocker];
    if (!arrow || !blocker)
        return [];
    const blockerCells = new Set(blocker.cells);
    const path = [];
    for (const cell of rayCells(props.size, headOf(arrow), arrow.dir)) {
        if (blockerCells.has(cell))
            break;
        path.push(cell);
    }
    return path.map((cell) => ({ key: `${bump.key}-${cell}`, ...center(cell) }));
});
function arrowClasses(arrow) {
    return {
        'arrow--leaving': arrow.leaveKey !== undefined,
        'arrow--bump': props.bump?.arrow === arrow.id,
        'arrow--blocker': props.bump?.blocker === arrow.id,
        'arrow--hint': props.highlight === arrow.id,
    };
}
function arrowStyle(arrow) {
    return {
        '--dx': `${arrow.dx * arrow.travel}px`,
        '--dy': `${arrow.dy * arrow.travel}px`,
        '--bx': `${arrow.dx * 0.22}px`,
        '--by': `${arrow.dy * 0.22}px`,
        // The body is a dash of its own length sliding along the extended path: the head runs
        // ahead in the arrow's direction while the tail follows the bends and straightens out.
        '--length': `${arrow.length}`,
        '--gap': `${arrow.length + arrow.travel + 1}`,
        '--travel': `${-arrow.travel}`,
    };
}
function cellLabel(cell) {
    const position = t('arrows.play.cell', {
        row: Math.floor(cell / props.size) + 1,
        col: (cell % props.size) + 1,
    });
    const owner = owners.value[cell];
    if (owner < 0)
        return position;
    const direction = t(`arrows.directions.${DIRECTION_KEYS[props.arrows[owner].dir]}`);
    return `${position}, ${t('arrows.play.arrowLabel', { direction })}`;
}
// --- Pointer input: a tap is a press and release on the same cell -----------------
const pointer = useGridPress({
    board,
    columns: () => props.size,
    rows: () => props.size,
    disabled: () => props.disabled,
    onPress: (cell) => (cursor.value = cell),
    onTap: (cell) => emit('tap', cell),
    // Accept a slightly moved finger as long as it stays on the same arrow.
    sameTarget: (start, cell) => cell === start || owners.value[cell] === owners.value[start],
});
// --- Keyboard --------------------------------------------------------------------
/** Prefix for cell ids (the focused grid points screen readers to the cursor cell). */
const idPrefix = useId();
const cursor = ref(0);
function onKeydown(event) {
    if (props.disabled)
        return;
    if ((event.key === 'Enter' || event.key === ' ') && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        emit('tap', cursor.value);
        return;
    }
    const next = gridCursorTarget(event, cursor.value, props.size);
    if (next === null)
        return;
    event.preventDefault();
    cursor.value = next;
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
const __VLS_dotValueBindings = () => ({
    pointer: {},
    cursor: {},
});
const __VLS_template = () => {
    const { pointer, cursor } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['arrows-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow__mark']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow__mark-outer']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow__mark-inner']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow__mark-head']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow__body']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow--leaving']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow__head']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow--bump']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow__body']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow__body']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow--bump']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow__head']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow--blocker']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow__head']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow--leaving']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrow--bump']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onPointerdown: (pointer.value.onPointerDown) },
        ...{ onPointerup: (pointer.value.onPointerUp) },
        ...{ onPointercancel: (pointer.value.onPointerCancel) },
        ...{ onKeydown: (onKeydown) },
        ...{ onContextmenu: () => { } },
        ref: "board",
        ...{ class: "arrows-board no-select" },
        ...{ class: ({ 'arrows-board--disabled': __VLS_ctx.disabled }) },
        ...{ style: ({ '--n': __VLS_ctx.size }) },
        role: "grid",
        'aria-label': (__VLS_unwrap(t, {})[0]('arrows.play.board', { size: __VLS_ctx.size })),
        'aria-activedescendant': (`${__VLS_unwrap(idPrefix, {})[0]}-${cursor.value}`),
        tabindex: "0",
    });
    /** @type {__VLS_StyleScopedClasses['arrows-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['no-select']} */ ;
    /** @type {__VLS_StyleScopedClasses['arrows-board--disabled']} */ ;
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
                ...{ class: ({ 'cell--cursor': cursor.value === (row - 1) * __VLS_ctx.size + col - 1 }) },
                role: "gridcell",
                'data-cell': ((row - 1) * __VLS_ctx.size + col - 1),
                'aria-label': (cellLabel((row - 1) * __VLS_ctx.size + col - 1)),
            });
            /** @type {__VLS_StyleScopedClasses['cell']} */ ;
            /** @type {__VLS_StyleScopedClasses['cell--cursor']} */ ;
            // @ts-ignore
            [pointer, pointer, pointer, disabled, size, size, size, size, size, size, size, size, t, idPrefix, idPrefix, cursor, cursor,];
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
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        ...{ class: "ray" },
    });
    /** @type {__VLS_StyleScopedClasses['ray']} */ ;
    const __VLS_2 = __VLS_tryAsConstant((__VLS_unwrap(bumpPath, {})[0]));
    for (const [dot] of __VLS_vFor(__VLS_nonNull(__VLS_2))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
            key: (dot.key),
            cx: (dot.x),
            cy: (dot.y),
            r: "0.12",
        });
        // @ts-ignore
        [size, size, bumpPath,];
    }
    const __VLS_3 = __VLS_tryAsConstant((__VLS_unwrap(drawn, {})[0]));
    for (const [arrow] of __VLS_vFor(__VLS_nonNull(__VLS_3))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
            key: (arrow.leaveKey !== undefined ? `${arrow.id}-${arrow.leaveKey}` : arrow.id),
            ...{ class: "arrow" },
            ...{ class: (arrowClasses(arrow)) },
            ...{ style: (arrowStyle(arrow)) },
            'data-arrow': (arrow.id),
        });
        /** @type {__VLS_StyleScopedClasses['arrow']} */ ;
        if (__VLS_ctx.highlight === arrow.id && arrow.leaveKey === undefined) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                ...{ class: "arrow__mark" },
            });
            /** @type {__VLS_StyleScopedClasses['arrow__mark']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.polyline)({
                ...{ class: "arrow__mark-outer" },
                points: (arrow.points),
            });
            /** @type {__VLS_StyleScopedClasses['arrow__mark-outer']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                ...{ class: "arrow__mark-outer arrow__mark-head" },
                d: (arrow.head),
            });
            /** @type {__VLS_StyleScopedClasses['arrow__mark-outer']} */ ;
            /** @type {__VLS_StyleScopedClasses['arrow__mark-head']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.polyline)({
                ...{ class: "arrow__mark-inner" },
                points: (arrow.points),
            });
            /** @type {__VLS_StyleScopedClasses['arrow__mark-inner']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                ...{ class: "arrow__mark-inner arrow__mark-head" },
                d: (arrow.head),
            });
            /** @type {__VLS_StyleScopedClasses['arrow__mark-inner']} */ ;
            /** @type {__VLS_StyleScopedClasses['arrow__mark-head']} */ ;
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.polyline)({
            ...{ class: "arrow__body" },
            points: (arrow.leaveKey !== undefined ? arrow.exitPoints : arrow.points),
            stroke: (arrow.color),
        });
        /** @type {__VLS_StyleScopedClasses['arrow__body']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            ...{ class: "arrow__head" },
            d: (arrow.head),
            fill: (arrow.color),
            stroke: (arrow.color),
        });
        /** @type {__VLS_StyleScopedClasses['arrow__head']} */ ;
        // @ts-ignore
        [drawn, highlight,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
});
export default {};
