/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, nextTick, ref, watch } from 'vue';
import { t } from '@/core/i18n';
import { rovingTabindex } from '@/core/rovingFocus';
import { digitsOf, geometryOfCells } from './logic/board';
const { defineProps, defineEmits, } = {};
const props = defineProps();
const emit = defineEmits();
const board = ref(null);
/*
 * One tab stop (the selected cell, roving tabindex). While focus is inside the board, it
 * follows the selection, so arrow keys (handled by the play view) move the focus as well and
 * screen readers announce the new cell.
 */
watch(() => props.selected, async (cell) => {
    const el = board.value;
    if (cell === null || !el || !el.contains(document.activeElement))
        return;
    await nextTick();
    el.querySelector(`[data-cell="${cell}"]`)?.focus();
});
/** Geometry (9×9 or 6×6) derived from the number of cells. */
const geo = computed(() => geometryOfCells(props.values.length));
const rowOf = (cell) => geo.value.rowOf[cell];
const colOf = (cell) => geo.value.colOf[cell];
const boxOf = (cell) => geo.value.boxOf[cell];
const selectedDigit = computed(() => props.selected === null ? 0 : (props.values[props.selected] ?? 0));
const focusSet = computed(() => new Set(props.focusCells ?? []));
const wrongSet = computed(() => new Set(props.wrongCells ?? []));
const markSet = computed(() => new Set(props.markCells ?? []));
/** A marked cell draws the sides of the mark that face unmarked cells or the board's edge. */
function markStyle(cell) {
    if (!markSet.value.has(cell))
        return undefined;
    const n = geo.value.size;
    const row = rowOf(cell);
    const col = colOf(cell);
    const side = (inside, other) => (inside && markSet.value.has(other) ? '0' : 'var(--mark-width)');
    // In a corner of the board the mark follows its rounded corner (radius minus border).
    const corner = (rowEdge, colEdge) => (row === rowEdge && col === colEdge ? '6px' : '0');
    return {
        '--mark-radius': `${corner(0, 0)} ${corner(0, n - 1)} ${corner(n - 1, n - 1)} ${corner(n - 1, 0)}`,
        '--mark-top': side(row > 0, cell - n),
        '--mark-right': side(col < n - 1, cell + 1),
        '--mark-bottom': side(row < n - 1, cell + n),
        '--mark-left': side(col > 0, cell - 1),
    };
}
function isPeer(cell) {
    const s = props.selected;
    if (s === null || s === cell)
        return false;
    return rowOf(s) === rowOf(cell) || colOf(s) === colOf(cell) || boxOf(s) === boxOf(cell);
}
function cellClasses(cell) {
    const value = props.values[cell];
    const row = rowOf(cell);
    const col = colOf(cell);
    const { size, boxRows, boxCols } = geo.value;
    return {
        'cell--given': props.givens[cell] !== 0,
        'cell--entry': props.givens[cell] === 0 && value !== 0,
        'cell--selected': props.selected === cell,
        'cell--peer': props.highlightPeers && isPeer(cell),
        'cell--same': props.highlightSameDigits && selectedDigit.value !== 0 && value === selectedDigit.value,
        'cell--focus': focusSet.value.has(cell),
        'cell--target': props.targetCell === cell,
        'cell--wrong': wrongSet.value.has(cell),
        'cell--mark': markSet.value.has(cell),
        'cell--box-right': col < size - 1 && (col + 1) % boxCols === 0,
        'cell--box-bottom': row < size - 1 && (row + 1) % boxRows === 0,
        'cell--last-col': col === size - 1,
        'cell--last-row': row === size - 1,
    };
}
function cellLabel(cell) {
    const position = t('sudoku.play.cellLabel', { row: rowOf(cell) + 1, col: colOf(cell) + 1 });
    const value = props.values[cell];
    let content;
    if (props.givens[cell] !== 0)
        content = t('sudoku.play.cellGiven', { digit: value });
    else if (value !== 0)
        content = t('sudoku.play.cellValue', { digit: value });
    else if (props.notes[cell])
        content = t('sudoku.play.cellNotes', { digits: digitsOf(props.notes[cell]).join(' ') });
    else
        content = t('sudoku.play.cellEmpty');
    return `${position}: ${content}`;
}
function noteHighlighted(cell, digit) {
    return (props.highlightSameDigits &&
        selectedDigit.value === digit &&
        props.values[cell] === 0 &&
        (props.notes[cell] & (1 << digit)) !== 0);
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
const __VLS_dotValueBindings = () => ({
    geo: {},
});
const __VLS_template = () => {
    const { geo } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['cell']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__value']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--wrong']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__value']} */ ;
    /** @type {__VLS_StyleScopedClasses['board--mini']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__notes']} */ ;
    /** @type {__VLS_StyleScopedClasses['board--mini']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__note']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ref: "board",
        ...{ class: "board no-select" },
        ...{ class: ({ 'board--mini': geo.value.size === 6 }) },
        ...{ style: ({ '--n': geo.value.size }) },
        role: "group",
        'aria-label': (__VLS_unwrap(t, {})[0]('sudoku.name')),
    });
    /** @type {__VLS_StyleScopedClasses['board']} */ ;
    /** @type {__VLS_StyleScopedClasses['no-select']} */ ;
    /** @type {__VLS_StyleScopedClasses['board--mini']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_ctx.values));
    for (const [value, cell] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onPointerdown: (...[$event]) => {
                    void $event;
                    return (__VLS_unwrap(emit, {})[0]('select', cell));
                    // @ts-ignore
                    [geo, geo, t, values, emit,];
                } },
            ...{ onClick: (...[$event]) => {
                    void $event;
                    return (__VLS_unwrap(emit, {})[0]('select', cell));
                    // @ts-ignore
                    [emit,];
                } },
            key: (cell),
            type: "button",
            ...{ class: "cell" },
            ...{ class: (cellClasses(cell)) },
            ...{ style: (markStyle(cell)) },
            'data-cell': (cell),
            tabindex: (__VLS_unwrap(rovingTabindex, {})[0](cell, __VLS_ctx.selected ?? -1)),
            'aria-label': (cellLabel(cell)),
            'aria-pressed': (__VLS_ctx.selected === cell),
        });
        /** @type {__VLS_StyleScopedClasses['cell']} */ ;
        if (value !== 0) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "cell__value" },
            });
            /** @type {__VLS_StyleScopedClasses['cell__value']} */ ;
            (value);
        }
        else if (__VLS_ctx.notes[cell]) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "cell__notes" },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['cell__notes']} */ ;
            const __VLS_1 = __VLS_tryAsConstant((geo.value.digits));
            for (const [digit] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                    key: (digit),
                    ...{ class: "cell__note" },
                    ...{ class: ({ 'cell__note--hl': noteHighlighted(cell, digit) }) },
                });
                /** @type {__VLS_StyleScopedClasses['cell__note']} */ ;
                /** @type {__VLS_StyleScopedClasses['cell__note--hl']} */ ;
                (__VLS_ctx.notes[cell] & (1 << digit) ? digit : '');
                // @ts-ignore
                [geo, rovingTabindex, selected, selected, notes, notes,];
            }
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
