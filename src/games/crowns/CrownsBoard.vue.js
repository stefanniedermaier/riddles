/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { ref, useId } from 'vue';
import { gridCursorTarget } from '@/core/grid';
import { t } from '@/core/i18n';
import { resolvedTheme } from '@/core/theme';
import { useGridStroke } from '@/core/useGridPointer';
import StarGlyph from './StarGlyph.vue';
import { CROWN, EMPTY, MARK } from './logic/types';
import { regionColor } from './palette';
const { defineProps, defineEmits, } = {};
const props = defineProps();
const emit = defineEmits();
const board = ref(null);
// --- Appearance --------------------------------------------------------------
const THICK = '1.5px';
const THIN = '0.5px';
function cellStyle(cell) {
    const n = props.size;
    const r = Math.floor(cell / n);
    const c = cell % n;
    const region = props.regions[cell];
    const side = (other, inside) => !inside ? '0' : props.regions[other] === region ? THIN : THICK;
    const sideColor = (other, inside) => inside && props.regions[other] !== region ? 'var(--crowns-line-strong)' : 'var(--crowns-line)';
    return {
        backgroundColor: regionColor(resolvedTheme.value, region ?? 0),
        borderTopWidth: side(cell - n, r > 0),
        borderBottomWidth: side(cell + n, r < n - 1),
        borderLeftWidth: side(cell - 1, c > 0),
        borderRightWidth: side(cell + 1, c < n - 1),
        borderTopColor: sideColor(cell - n, r > 0),
        borderBottomColor: sideColor(cell + n, r < n - 1),
        borderLeftColor: sideColor(cell - 1, c > 0),
        borderRightColor: sideColor(cell + 1, c < n - 1),
    };
}
/** The sides of a marked cell that face unmarked cells or the board's edge (1 = drawn). */
function markSides(cell) {
    const marked = props.mark;
    if (!marked?.includes(cell))
        return {};
    const n = props.size;
    const r = Math.floor(cell / n);
    const c = cell % n;
    const side = (inside, other) => (inside && marked.includes(other) ? '0' : '1');
    // In a corner of the board the mark follows its rounded corner (radius minus border).
    const corner = (rowEdge, colEdge) => (r === rowEdge && c === colEdge ? '8px' : '0');
    return {
        '--mark-radius': `${corner(0, 0)} ${corner(0, n - 1)} ${corner(n - 1, n - 1)} ${corner(n - 1, 0)}`,
        '--mark-top': side(r > 0, cell - n),
        '--mark-right': side(c < n - 1, cell + 1),
        '--mark-bottom': side(r < n - 1, cell + n),
        '--mark-left': side(c > 0, cell - 1),
    };
}
/** The cells of row `row` (0-based). */
const cellsOfRow = (row) => Array.from({ length: props.size }, (_, col) => row * props.size + col);
function cellLabel(cell) {
    const n = props.size;
    const state = props.cells[cell];
    const symbol = state === CROWN ? '♛' : state === MARK ? '✕' : '';
    return `${t('crowns.unit.row', { n: Math.floor(cell / n) + 1 })}, ${t('crowns.unit.col', {
        n: (cell % n) + 1,
    })} ${symbol}`.trim();
}
// --- Pointer input: tap or drag-to-mark ----------------------------------------
/** Value painted while dragging, `null` when the stroke started on a crown. */
let paintValue = null;
let painted = new Set();
function paintCell(cell) {
    if (paintValue === null || painted.has(cell))
        return;
    painted.add(cell);
    const current = props.cells[cell];
    if (paintValue === MARK && current === EMPTY)
        emit('paint', cell, MARK);
    else if (paintValue === EMPTY && current === MARK)
        emit('paint', cell, EMPTY);
}
let strokeStart = -1;
let strokeMoved = false;
const pointer = useGridStroke({
    board,
    columns: () => props.size,
    rows: () => props.size,
    disabled: () => props.disabled,
    onStart: (cell) => {
        const state = props.cells[cell];
        paintValue = state === EMPTY ? MARK : state === MARK ? EMPTY : null;
        painted = new Set();
        strokeStart = cell;
        strokeMoved = false;
        focusCell.value = cell;
    },
    onMove: (cell) => {
        if (!strokeMoved) {
            strokeMoved = true;
            paintCell(strokeStart);
        }
        paintCell(cell);
    },
    onEnd: ({ start, moved, cancelled }) => {
        if (moved)
            emit('strokeEnd');
        else if (!cancelled)
            emit('tap', start);
    },
});
// --- Keyboard input -------------------------------------------------------------
/** Prefix for cell ids (the focused grid points screen readers to the cursor cell). */
const idPrefix = useId();
const focusCell = ref(0);
function onKeydown(event) {
    if (props.disabled)
        return;
    if ((event.key === 'Enter' || event.key === ' ') && !event.ctrlKey && !event.metaKey && !event.altKey) {
        emit('tap', focusCell.value);
        event.preventDefault();
        return;
    }
    const next = gridCursorTarget(event, focusCell.value, props.size);
    if (next === null)
        return;
    event.preventDefault();
    focusCell.value = next;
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
const __VLS_dotValueBindings = () => ({
    pointer: {},
    focusCell: {},
    CROWN: {},
    MARK: {},
    EMPTY: {},
});
const __VLS_template = () => {
    const { pointer, focusCell, CROWN, MARK, EMPTY } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['cell--mark']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--mark']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--mark']} */ ;
    /** @type {__VLS_StyleScopedClasses['crowns-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__crown']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__crown']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__crown']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--wrong']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__mark']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--wrong']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__mark']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--wrong']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__mark']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__dot']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__ghost']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__mark']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__ghost']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__crown']} */ ;
    /** @type {__VLS_StyleScopedClasses['crowns-board--solved']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__ghost']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__crown']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__crown']} */ ;
    /** @type {__VLS_StyleScopedClasses['crowns-board--solved']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onPointerdown: (pointer.value.onPointerDown) },
        ...{ onPointermove: (pointer.value.onPointerMove) },
        ...{ onPointerup: (pointer.value.onPointerUp) },
        ...{ onPointercancel: (pointer.value.onPointerCancel) },
        ...{ onLostpointercapture: (pointer.value.onPointerCancel) },
        ...{ onKeydown: (onKeydown) },
        ...{ onContextmenu: () => { } },
        ref: "board",
        ...{ class: "crowns-board no-select" },
        ...{ class: ({ 'crowns-board--solved': __VLS_ctx.solved, 'crowns-board--disabled': __VLS_ctx.disabled }) },
        ...{ style: ({ '--n': __VLS_ctx.size }) },
        role: "grid",
        'aria-label': (__VLS_unwrap(t, {})[0]('crowns.name')),
        'aria-activedescendant': (`${__VLS_unwrap(idPrefix, {})[0]}-${focusCell.value}`),
        tabindex: "0",
    });
    /** @type {__VLS_StyleScopedClasses['crowns-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['no-select']} */ ;
    /** @type {__VLS_StyleScopedClasses['crowns-board--solved']} */ ;
    /** @type {__VLS_StyleScopedClasses['crowns-board--disabled']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_ctx.size));
    for (const [row] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (row),
            ...{ class: "row" },
            role: "row",
        });
        /** @type {__VLS_StyleScopedClasses['row']} */ ;
        const __VLS_1 = __VLS_tryAsConstant((__VLS_unwrap(cellsOfRow, {})[0](row - 1)));
        for (const [cell] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                id: (`${__VLS_unwrap(idPrefix, {})[0]}-${cell}`),
                key: (cell),
                ...{ class: "cell" },
                role: "gridcell",
                'data-cell': (cell),
                'aria-label': (cellLabel(cell)),
                ...{ class: ({
                        'cell--tint': __VLS_ctx.highlight?.tint.has(cell),
                        'cell--focus': __VLS_ctx.highlight?.focus.has(cell),
                        'cell--cursor': focusCell.value === cell,
                        'cell--wrong': __VLS_ctx.wrong?.has(cell),
                        'cell--mark': __VLS_ctx.mark?.includes(cell),
                    }) },
                ...{ style: ({ ...cellStyle(cell), ...markSides(cell) }) },
            });
            /** @type {__VLS_StyleScopedClasses['cell']} */ ;
            /** @type {__VLS_StyleScopedClasses['cell--tint']} */ ;
            /** @type {__VLS_StyleScopedClasses['cell--focus']} */ ;
            /** @type {__VLS_StyleScopedClasses['cell--cursor']} */ ;
            /** @type {__VLS_StyleScopedClasses['cell--wrong']} */ ;
            /** @type {__VLS_StyleScopedClasses['cell--mark']} */ ;
            if (__VLS_ctx.cells[cell] === CROWN.value) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                    ...{ class: "cell__crown" },
                    ...{ class: ({ 'cell__crown--conflict': __VLS_ctx.conflicts?.[cell] }) },
                    ...{ style: ({ '--i': cell }) },
                });
                /** @type {__VLS_StyleScopedClasses['cell__crown']} */ ;
                /** @type {__VLS_StyleScopedClasses['cell__crown--conflict']} */ ;
                const __VLS_2 = StarGlyph;
                // @ts-ignore
                const __VLS_3 = __VLS_asFunctionalComponent1(__VLS_2, new {}({
                    // @ts-ignore
                    conflict: (Boolean(__VLS_ctx.conflicts?.[cell]) || __VLS_ctx.wrong?.has(cell)),
                }));
                const __VLS_4 = __VLS_3({
                    conflict: (Boolean(__VLS_ctx.conflicts?.[cell]) || __VLS_ctx.wrong?.has(cell)),
                }, ...__VLS_functionalComponentArgsRest(__VLS_3));
            }
            else if (__VLS_ctx.cells[cell] === MARK.value) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
                    ...{ class: "cell__mark" },
                    viewBox: "0 0 10 10",
                    'aria-hidden': "true",
                });
                /** @type {__VLS_StyleScopedClasses['cell__mark']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                    d: "M2 2l6 6M8 2l-6 6",
                });
            }
            else if (__VLS_ctx.blocked?.[cell]) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                    ...{ class: "cell__dot" },
                    'aria-hidden': "true",
                });
                /** @type {__VLS_StyleScopedClasses['cell__dot']} */ ;
            }
            if (__VLS_ctx.highlight?.ghost.has(cell) && __VLS_ctx.cells[cell] === EMPTY.value) {
                if (__VLS_ctx.highlight.ghost.get(cell) === 'crown') {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                        ...{ class: "cell__crown cell__ghost" },
                    });
                    /** @type {__VLS_StyleScopedClasses['cell__crown']} */ ;
                    /** @type {__VLS_StyleScopedClasses['cell__ghost']} */ ;
                    const __VLS_7 = StarGlyph;
                    // @ts-ignore
                    const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new {}({
                        // @ts-ignore
                        ghost: true,
                    }));
                    const __VLS_9 = __VLS_8({
                        ghost: true,
                    }, ...__VLS_functionalComponentArgsRest(__VLS_8));
                }
                else {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
                        ...{ class: "cell__mark cell__ghost" },
                        viewBox: "0 0 10 10",
                        'aria-hidden': "true",
                    });
                    /** @type {__VLS_StyleScopedClasses['cell__mark']} */ ;
                    /** @type {__VLS_StyleScopedClasses['cell__ghost']} */ ;
                    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                        d: "M2 2l6 6M8 2l-6 6",
                    });
                }
            }
            // @ts-ignore
            [pointer, pointer, pointer, pointer, pointer, solved, disabled, size, size, t, idPrefix, idPrefix, focusCell, focusCell, cellsOfRow, highlight, highlight, highlight, highlight, wrong, wrong, mark, cells, cells, cells, CROWN, conflicts, conflicts, MARK, blocked, EMPTY,];
        }
        // @ts-ignore
        [];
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
