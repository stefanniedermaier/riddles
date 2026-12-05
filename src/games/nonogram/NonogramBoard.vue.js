/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue';
import { gridCursorTarget } from '@/core/grid';
import { t } from '@/core/i18n';
import { useGridStroke } from '@/core/useGridPointer';
import { CROSSED, FILLED } from './logic/types';
const { defineProps, defineEmits, } = {};
/** Smallest cell size in CSS px (WCAG 2.5.8 target size). */
const MIN_CELL_PX = 24;
const props = defineProps();
const emit = defineEmits();
const wrap = ref(null);
const board = ref(null);
// --- Sizing: fit grid + clues into the available area --------------------------------------
const area = ref({ width: 336, height: 420 });
const maxRowClueChars = computed(() => Math.max(1, ...props.rowClues.map((clue) => (clue.length ? clue.join(' ').length : 1))));
const maxColClueCount = computed(() => Math.max(1, ...props.colClues.map((clue) => Math.max(1, clue.length))));
/** Cell size, clue font size and clue extents in px. */
const layout = computed(() => {
    let cell = 32;
    let font = 12;
    let rowClueW = 0;
    let colClueH = 0;
    for (let i = 0; i < 3; i++) {
        font = Math.max(9, Math.min(15, cell * 0.58));
        rowClueW = Math.ceil(maxRowClueChars.value * font * 0.62 + 8);
        colClueH = Math.ceil(maxColClueCount.value * font * 1.12 + 6);
        cell = Math.floor(Math.min((area.value.width - rowClueW - 6) / props.width, (area.value.height - colClueH - 6) / props.height, 56));
        // Cells stay tappable (WCAG 2.5.8); a board too big for the screen scrolls instead.
        cell = Math.max(cell, MIN_CELL_PX);
    }
    return { cell, font, rowClueW, colClueH };
});
let observer = null;
function measure() {
    const el = wrap.value;
    if (!el)
        return;
    const width = el.clientWidth;
    const height = el.clientHeight;
    if (width > 0 && height > 0)
        area.value = { width, height };
}
onMounted(() => {
    measure();
    if (typeof ResizeObserver !== 'undefined' && wrap.value) {
        observer = new ResizeObserver(measure);
        observer.observe(wrap.value);
    }
});
onBeforeUnmount(() => observer?.disconnect());
// --- Appearance ---------------------------------------------------------------------------
const focusRow = computed(() => props.focusCell === null || props.focusCell === undefined ? -1 : Math.floor(props.focusCell / props.width));
const focusCol = computed(() => props.focusCell === null || props.focusCell === undefined ? -1 : props.focusCell % props.width);
function cellClasses(cell) {
    const r = Math.floor(cell / props.width);
    const c = cell % props.width;
    const mark = props.cells[cell];
    return {
        'cell--filled': mark === FILLED,
        'cell--crossed': mark === CROSSED,
        'cell--wrong': props.wrong?.has(cell) ?? false,
        'cell--hint': props.hintCells?.has(cell) ?? false,
        'cell--focus-line': r === focusRow.value || c === focusCol.value,
        'cell--guide-right': (c + 1) % 5 === 0 && c < props.width - 1,
        'cell--guide-bottom': (r + 1) % 5 === 0 && r < props.height - 1,
        'cell--cursor': cursor.value === cell,
    };
}
const markRow = computed(() => (props.markLine?.kind === 'row' ? props.markLine.index : -1));
const markCol = computed(() => (props.markLine?.kind === 'col' ? props.markLine.index : -1));
/** The tutorial's outline: the bounding box of `markCells`, in % of the grid (inside the cells, never clipped). */
const markBox = computed(() => {
    const cells = props.markCells;
    if (!cells?.length)
        return null;
    const rows = cells.map((cell) => Math.floor(cell / props.width));
    const cols = cells.map((cell) => cell % props.width);
    const top = Math.min(...rows);
    const left = Math.min(...cols);
    return {
        top: `${(top / props.height) * 100}%`,
        left: `${(left / props.width) * 100}%`,
        height: `${((Math.max(...rows) - top + 1) / props.height) * 100}%`,
        width: `${((Math.max(...cols) - left + 1) / props.width) * 100}%`,
    };
});
const hintRow = computed(() => (props.hintLine?.kind === 'row' ? props.hintLine.index : -1));
const hintCol = computed(() => (props.hintLine?.kind === 'col' ? props.hintLine.index : -1));
// --- Pointer input ------------------------------------------------------------------------
const pointer = useGridStroke({
    board,
    columns: () => props.width,
    rows: () => props.height,
    disabled: () => props.disabled,
    onStart: (cell) => {
        cursor.value = cell;
        emit('start', cell);
    },
    onMove: (cell) => emit('move', cell),
    onEnd: () => emit('end'),
});
// --- Keyboard -----------------------------------------------------------------------------
/** Prefix for cell ids (the focused grid points screen readers to the cursor cell). */
const idPrefix = useId();
const cursor = ref(null);
function onKeydown(event) {
    if (props.disabled)
        return;
    const current = cursor.value ?? 0;
    if ((event.key === 'Enter' || event.key === ' ') && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        cursor.value = current;
        emit('start', current);
        emit('end');
        return;
    }
    const next = gridCursorTarget(event, current, props.width, props.height);
    if (next === null)
        return;
    event.preventDefault();
    cursor.value = next;
}
const clueText = (clue) => clue?.length ? clue.join(' ') : t('nonogram.play.clueEmpty');
/** Screen reader text of a cell: position, mark, mistake and the clues of its lines. */
function cellLabel(cell) {
    const row = Math.floor(cell / props.width);
    const col = cell % props.width;
    const mark = props.cells[cell];
    const parts = [
        t('nonogram.play.cell', { row: row + 1, col: col + 1 }),
        mark === FILLED
            ? t('nonogram.play.cellFilled')
            : mark === CROSSED
                ? t('nonogram.play.cellCrossed')
                : t('nonogram.play.cellEmpty'),
    ];
    if (props.wrong?.has(cell))
        parts.push(t('nonogram.play.cellWrong'));
    parts.push(t('nonogram.play.cellClues', { row: clueText(props.rowClues[row]), col: clueText(props.colClues[col]) }));
    return parts.join(', ');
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
void {};
void {};
void {};
void {};
void {};
void {};
void {};
void {};
const __VLS_dotValueBindings = () => ({
    layout: {},
    focusCol: {},
    hintCol: {},
    markCol: {},
    focusRow: {},
    hintRow: {},
    markRow: {},
    pointer: {},
    cursor: {},
    CROSSED: {},
    markBox: {},
});
const __VLS_template = () => {
    const { layout, focusCol, hintCol, markCol, focusRow, hintRow, markRow, pointer, cursor, CROSSED, markBox } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['cell--filled']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--filled']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--wrong']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__cross']} */ ;
    /** @type {__VLS_StyleScopedClasses['board']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell__cross']} */ ;
    /** @type {__VLS_StyleScopedClasses['nonogram--solved']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ref: "wrap",
        ...{ class: "nonogram-wrap" },
    });
    /** @type {__VLS_StyleScopedClasses['nonogram-wrap']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "nonogram" },
        ...{ class: ({ 'nonogram--solved': __VLS_ctx.solved }) },
        ...{ style: ({
                '--w': __VLS_ctx.width,
                '--h': __VLS_ctx.height,
                '--cell': `${layout.value.cell}px`,
                '--clue-font': `${layout.value.font}px`,
                '--row-clue-w': `${layout.value.rowClueW}px`,
                '--col-clue-h': `${layout.value.colClueH}px`,
            }) },
    });
    /** @type {__VLS_StyleScopedClasses['nonogram']} */ ;
    /** @type {__VLS_StyleScopedClasses['nonogram--solved']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
        ...{ class: "corner" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['corner']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "col-clues" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['col-clues']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_ctx.colClues));
    for (const [clue, c] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (c),
            ...{ class: "col-clue" },
            ...{ class: ({
                    'clue--done': __VLS_ctx.colsDone[c],
                    'clue--focus': c === focusCol.value,
                    'clue--hint': c === hintCol.value,
                    'clue--mark': c === markCol.value,
                }) },
        });
        /** @type {__VLS_StyleScopedClasses['col-clue']} */ ;
        /** @type {__VLS_StyleScopedClasses['clue--done']} */ ;
        /** @type {__VLS_StyleScopedClasses['clue--focus']} */ ;
        /** @type {__VLS_StyleScopedClasses['clue--hint']} */ ;
        /** @type {__VLS_StyleScopedClasses['clue--mark']} */ ;
        const __VLS_1 = __VLS_tryAsConstant((clue.length ? clue : [0]));
        for (const [n, i] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                key: (i),
            });
            (n);
            // @ts-ignore
            [solved, width, height, layout, layout, layout, layout, colClues, colsDone, focusCol, hintCol, markCol,];
        }
        // @ts-ignore
        [];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "row-clues" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['row-clues']} */ ;
    const __VLS_2 = __VLS_tryAsConstant((__VLS_ctx.rowClues));
    for (const [clue, r] of __VLS_vFor(__VLS_nonNull(__VLS_2))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (r),
            ...{ class: "row-clue" },
            ...{ class: ({
                    'clue--done': __VLS_ctx.rowsDone[r],
                    'clue--focus': r === focusRow.value,
                    'clue--hint': r === hintRow.value,
                    'clue--mark': r === markRow.value,
                }) },
        });
        /** @type {__VLS_StyleScopedClasses['row-clue']} */ ;
        /** @type {__VLS_StyleScopedClasses['clue--done']} */ ;
        /** @type {__VLS_StyleScopedClasses['clue--focus']} */ ;
        /** @type {__VLS_StyleScopedClasses['clue--hint']} */ ;
        /** @type {__VLS_StyleScopedClasses['clue--mark']} */ ;
        const __VLS_3 = __VLS_tryAsConstant((clue.length ? clue : [0]));
        for (const [n, i] of __VLS_vFor(__VLS_nonNull(__VLS_3))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                key: (i),
            });
            (n);
            // @ts-ignore
            [rowClues, rowsDone, focusRow, hintRow, markRow,];
        }
        // @ts-ignore
        [];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onPointerdown: (pointer.value.onPointerDown) },
        ...{ onPointermove: (pointer.value.onPointerMove) },
        ...{ onPointerup: (pointer.value.onPointerUp) },
        ...{ onPointercancel: (pointer.value.onPointerCancel) },
        ...{ onLostpointercapture: (pointer.value.onPointerCancel) },
        ...{ onKeydown: (onKeydown) },
        ...{ onFocus: (...[$event]) => {
                void $event;
                return (cursor.value === null && (cursor.value = 0));
                // @ts-ignore
                [pointer, pointer, pointer, pointer, pointer, cursor, cursor,];
            } },
        ...{ onContextmenu: () => { } },
        ref: "board",
        ...{ class: "board no-select" },
        ...{ class: ({ 'board--disabled': __VLS_ctx.disabled }) },
        role: "grid",
        tabindex: "0",
        'aria-label': (__VLS_unwrap(t, {})[0]('nonogram.play.board', { width: __VLS_ctx.width, height: __VLS_ctx.height })),
        'aria-activedescendant': (cursor.value !== null ? `${__VLS_unwrap(idPrefix, {})[0]}-${cursor.value}` : undefined),
    });
    /** @type {__VLS_StyleScopedClasses['board']} */ ;
    /** @type {__VLS_StyleScopedClasses['no-select']} */ ;
    /** @type {__VLS_StyleScopedClasses['board--disabled']} */ ;
    const __VLS_4 = __VLS_tryAsConstant((__VLS_ctx.height));
    for (const [row] of __VLS_vFor(__VLS_nonNull(__VLS_4))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (row),
            ...{ class: "row" },
            role: "row",
        });
        /** @type {__VLS_StyleScopedClasses['row']} */ ;
        const __VLS_5 = __VLS_tryAsConstant((__VLS_ctx.width));
        for (const [col] of __VLS_vFor(__VLS_nonNull(__VLS_5))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                id: (`${__VLS_unwrap(idPrefix, {})[0]}-${(row - 1) * __VLS_ctx.width + col - 1}`),
                key: (col),
                ...{ class: "cell" },
                role: "gridcell",
                'data-cell': ((row - 1) * __VLS_ctx.width + col - 1),
                ...{ class: (cellClasses((row - 1) * __VLS_ctx.width + col - 1)) },
                'aria-label': (cellLabel((row - 1) * __VLS_ctx.width + col - 1)),
            });
            /** @type {__VLS_StyleScopedClasses['cell']} */ ;
            if (__VLS_ctx.cells[(row - 1) * __VLS_ctx.width + col - 1] === CROSSED.value) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
                    ...{ class: "cell__cross" },
                    viewBox: "0 0 10 10",
                    'aria-hidden': "true",
                });
                /** @type {__VLS_StyleScopedClasses['cell__cross']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                    d: "M2.5 2.5l5 5M7.5 2.5l-5 5",
                });
            }
            // @ts-ignore
            [width, width, width, width, width, width, width, height, height, cursor, cursor, disabled, t, idPrefix, idPrefix, cells, CROSSED,];
        }
        // @ts-ignore
        [];
    }
    if (markBox.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
            ...{ class: "mark" },
            ...{ style: (markBox.value) },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['mark']} */ ;
    }
    // @ts-ignore
    [markBox, markBox,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
});
export default {};
