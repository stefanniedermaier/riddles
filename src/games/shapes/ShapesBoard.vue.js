/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref } from 'vue';
import { t } from '@/core/i18n';
import { createTouchGuard } from '@/core/touchGuard';
import { CLASSIC, areAdjacent, exitCells, isPlayable } from './logic/types';
import ObstacleArt from './ObstacleArt.vue';
import PotArt from './PotArt.vue';
import ShapePiece from './ShapePiece.vue';
const { defineProps, defineEmits, withDefaults, } = {};
const props = withDefaults(defineProps(), { geo: () => CLASSIC, field: null, collapse: false, showExits: false, marks: () => [] });
const emit = defineEmits();
const boardEl = ref(null);
const width = computed(() => props.geo.width);
const height = computed(() => props.geo.height);
const shaped = computed(() => props.geo.mask.includes(0));
let gesture = null;
/** A second finger (pinch to zoom) cancels the swipe: its movement is no move. */
const touches = createTouchGuard();
const cellAt = (row, col) => row * width.value + col;
const playable = (row, col) => row >= 0 && row < height.value && col >= 0 && col < width.value && isPlayable(props.geo, cellAt(row, col));
function cellFromPoint(x, y) {
    const rect = boardEl.value?.getBoundingClientRect();
    if (!rect || rect.width === 0)
        return null;
    const col = Math.floor(((x - rect.left) / rect.width) * width.value);
    const row = Math.floor(((y - rect.top) / rect.height) * height.value);
    return playable(row, col) ? cellAt(row, col) : null;
}
function onPointerDown(event) {
    emit('interact');
    if (!touches.down(event)) {
        gesture = null;
        return;
    }
    if (props.locked || !event.isPrimary)
        return;
    const cell = cellFromPoint(event.clientX, event.clientY);
    if (cell === null)
        return;
    gesture = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, cell };
    boardEl.value?.setPointerCapture?.(event.pointerId);
}
function onPointerMove(event) {
    if (!gesture || touches.multi || gesture.pointerId !== event.pointerId || props.locked)
        return;
    const rect = boardEl.value?.getBoundingClientRect();
    const threshold = Math.max(12, ((rect?.width ?? 320) / width.value) * 0.35);
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (Math.abs(dx) < threshold && Math.abs(dy) < threshold)
        return;
    const from = gesture.cell;
    gesture = null;
    const row = Math.floor(from / width.value);
    const col = from % width.value;
    let to = null;
    if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0 && playable(row, col + 1))
            to = from + 1;
        if (dx < 0 && playable(row, col - 1))
            to = from - 1;
    }
    else {
        if (dy > 0 && playable(row + 1, col))
            to = from + width.value;
        if (dy < 0 && playable(row - 1, col))
            to = from - width.value;
    }
    emit('select', null);
    if (to !== null)
        emit('swap', from, to);
}
function onPointerUp(event) {
    touches.up(event);
    if (!gesture || gesture.pointerId !== event.pointerId)
        return;
    const cell = gesture.cell;
    gesture = null;
    if (props.locked)
        return;
    tap(cell);
}
/** A tap (or Enter on the keyboard cursor): select, deselect, or swap with the selected neighbour. */
function tap(cell) {
    if (!isPlayable(props.geo, cell))
        return;
    if (props.selected === null)
        emit('select', cell);
    else if (props.selected === cell)
        emit('select', null);
    else if (areAdjacent(props.selected, cell, props.geo)) {
        const from = props.selected;
        emit('select', null);
        emit('swap', from, cell);
    }
    else
        emit('select', cell);
}
function onPointerCancel(event) {
    touches.up(event);
    gesture = null;
}
// --- Keyboard: a cursor; Enter/Space taps the cell under it --------------------------
/** Start cell of the cursor: the playable cell closest to the middle. */
function centreCell() {
    const midRow = height.value / 2 - 1;
    const midCol = width.value / 2 - 1;
    let best = 0;
    let bestDistance = Infinity;
    props.geo.mask.forEach((on, cell) => {
        if (on !== 1)
            return;
        const d = Math.abs(Math.floor(cell / width.value) - midRow) + Math.abs((cell % width.value) - midCol);
        if (d < bestDistance) {
            best = cell;
            bestDistance = d;
        }
    });
    return best;
}
const cursor = ref(centreCell());
/** Read out after each cursor move (the pieces themselves are decorative). */
const cursorText = ref('');
const SPECIAL_KEY = { 'line-h': 'lineH', 'line-v': 'lineV', burst: 'burst', prism: 'prism' };
function cellText(cell) {
    const row = Math.floor(cell / width.value);
    const col = cell % width.value;
    const piece = props.pieces.find((p) => p.row === row && p.col === col && !p.clearing);
    let text = t('shapes.board.empty');
    if (piece) {
        text = t(`shapes.kinds.k${piece.kind}`);
        if (piece.special !== 'none')
            text += `, ${t(`shapes.specials.${SPECIAL_KEY[piece.special]}`)}`;
    }
    return t('shapes.board.cell', { row: row + 1, col: col + 1, piece: text });
}
function onKeydown(event) {
    const row = Math.floor(cursor.value / width.value);
    const col = cursor.value % width.value;
    let step = null;
    switch (event.key) {
        case 'ArrowUp':
            step = [-1, 0];
            break;
        case 'ArrowDown':
            step = [1, 0];
            break;
        case 'ArrowLeft':
            step = [0, -1];
            break;
        case 'ArrowRight':
            step = [0, 1];
            break;
        case ' ':
        case 'Enter':
            event.preventDefault();
            emit('interact');
            if (!props.locked)
                tap(cursor.value);
            return;
        case 'Escape':
            if (props.selected === null)
                return;
            event.preventDefault();
            event.stopPropagation();
            emit('select', null);
            return;
        default:
            return;
    }
    event.preventDefault();
    emit('interact');
    // Void cells are skipped; at the edge the cursor stays.
    let [r, c] = [row + step[0], col + step[1]];
    while (r >= 0 && r < height.value && c >= 0 && c < width.value && !playable(r, c)) {
        r += step[0];
        c += step[1];
    }
    if (playable(r, c))
        cursor.value = cellAt(r, c);
    cursorText.value = cellText(cursor.value);
}
const hintIds = computed(() => {
    if (!props.hint)
        return new Set();
    const [a, b] = props.hint;
    const cells = new Set([a, b]);
    return new Set(props.pieces.filter((p) => cells.has(cellAt(p.row, p.col)) && !p.clearing).map((p) => p.id));
});
/** Beams and waves are DOM effects; juice splashes are canvas particles (BoardParticles). */
const beamEffects = computed(() => props.effects.filter((effect) => effect.type !== 'pop'));
function effectStyle(effect) {
    return {
        left: `${((effect.col + 0.5) / width.value) * 100}%`,
        top: `${((effect.row + 0.5) / height.value) * 100}%`,
        '--fx-color': `var(--fx-${effect.kind < 0 ? 'item' : effect.kind})`,
    };
}
const cellsWith = (values) => {
    const cells = [];
    values?.forEach((value, cell) => {
        if (value > 0)
            cells.push(cell);
    });
    return cells;
};
const targetCells = computed(() => cellsWith(props.field?.targets));
const crateCells = computed(() => cellsWith(props.field?.crates));
const chainCells = computed(() => cellsWith(props.field?.chains));
const potCells = computed(() => cellsWith(props.field?.pots));
const weedCells = computed(() => cellsWith(props.field?.weeds));
const hiveCells = computed(() => cellsWith(props.field?.hives));
const beltCells = computed(() => cellsWith(props.field?.belts));
const exits = computed(() => (props.showExits ? exitCells(props.geo).filter((cell) => cell >= 0) : []));
function cellStyle(cell) {
    return {
        left: `${((cell % width.value) / width.value) * 100}%`,
        top: `${(Math.floor(cell / width.value) / height.value) * 100}%`,
    };
}
/** Checkered tiles of the playable cells (void cells show the wooden frame). */
const tiles = computed(() => props.geo.mask.flatMap((on, cell) => {
    if (on !== 1)
        return [];
    const row = Math.floor(cell / width.value);
    const col = cell % width.value;
    return [{ cell, x: col, y: row, dark: (row + col) % 2 === 1 }];
}));
/** Outline of the playable area: edges between a playable cell and a void / the outside. */
const outline = computed(() => {
    const parts = [];
    for (const { x, y } of tiles.value) {
        if (!playable(y - 1, x))
            parts.push(`M${x} ${y}h1`);
        if (!playable(y + 1, x))
            parts.push(`M${x} ${y + 1}h1`);
        if (!playable(y, x - 1))
            parts.push(`M${x} ${y}v1`);
        if (!playable(y, x + 1))
            parts.push(`M${x + 1} ${y}v1`);
    }
    return parts.join('');
});
/** How far (in cells) growing pieces may reach beyond their cell before they are cut off. */
const MASK_MARGIN = 0.2;
/**
 * Where pieces are visible, as a CSS mask: every playable cell plus a margin, so pieces
 * popping, landing or wiggling at the edge of the shape or of the board are not cut off.
 * Upwards the margin only reaches into a playable cell: new pieces queue above a column's
 * first cell and fall in from there, and pieces falling through a void stay hidden in it.
 *
 * A mask (unlike a clip path in `objectBoundingBox` units) always refers to the element's
 * own box – a clip path's box grows with the new pieces waiting above the board, which
 * shifted and stretched the visible area while pieces fell. The masked layer is larger than
 * the board by the margin (left, right, bottom); `pieceGrid` puts the pieces back in place.
 */
const pieceLayer = computed(() => {
    const m = MASK_MARGIN;
    const w = width.value;
    const h = height.value;
    const rects = tiles.value
        .map(({ x, y }) => {
        const top = playable(y - 1, x) ? m : 0;
        // Coordinates of the enlarged layer: the board starts at (m, 0).
        return `M${x} ${y - top}h${1 + 2 * m}v${1 + top + m}h${-(1 + 2 * m)}z`;
    })
        .join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w + 2 * m} ${h + m}" ` +
        `preserveAspectRatio="none"><path fill="#000" d="${rects}"/></svg>`;
    const mask = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
    return {
        layer: {
            left: `${(-m / w) * 100}%`,
            right: `${(-m / w) * 100}%`,
            bottom: `${(-m / h) * 100}%`,
            maskImage: mask,
            WebkitMaskImage: mask,
        },
        grid: {
            left: `${(m / (w + 2 * m)) * 100}%`,
            width: `${(w / (w + 2 * m)) * 100}%`,
            height: `${(h / (h + m)) * 100}%`,
        },
    };
});
/** The tutorial's ring: around the rectangle of the marked cells. */
const markStyle = computed(() => {
    if (props.marks.length === 0)
        return null;
    const rows = props.marks.map((cell) => Math.floor(cell / width.value));
    const cols = props.marks.map((cell) => cell % width.value);
    const top = Math.min(...rows);
    const left = Math.min(...cols);
    return {
        left: `${(left / width.value) * 100}%`,
        top: `${(top / height.value) * 100}%`,
        width: `${((Math.max(...cols) - left + 1) / width.value) * 100}%`,
        height: `${((Math.max(...rows) - top + 1) / height.value) * 100}%`,
    };
});
function isSelected(piece) {
    return props.selected !== null && cellAt(piece.row, piece.col) === props.selected;
}
const __VLS_defaults = { geo: () => CLASSIC, field: null, collapse: false, showExits: false, marks: () => [] };
void __VLS_defaults;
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
const __VLS_dotValueBindings = () => ({
    shaped: {},
    pieceLayer: {},
    hintIds: {},
    markStyle: {},
});
const __VLS_template = () => {
    const { shaped, pieceLayer, hintIds, markStyle } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['board']} */ ;
    /** @type {__VLS_StyleScopedClasses['board']} */ ;
    /** @type {__VLS_StyleScopedClasses['board--shaped']} */ ;
    /** @type {__VLS_StyleScopedClasses['tiles']} */ ;
    /** @type {__VLS_StyleScopedClasses['mark']} */ ;
    /** @type {__VLS_StyleScopedClasses['board']} */ ;
    /** @type {__VLS_StyleScopedClasses['cursor']} */ ;
    /** @type {__VLS_StyleScopedClasses['piece__inner']} */ ;
    /** @type {__VLS_StyleScopedClasses['piece__inner']} */ ;
    /** @type {__VLS_StyleScopedClasses['piece__inner']} */ ;
    /** @type {__VLS_StyleScopedClasses['piece__inner']} */ ;
    /** @type {__VLS_StyleScopedClasses['fx--line-h']} */ ;
    /** @type {__VLS_StyleScopedClasses['fx__beam']} */ ;
    /** @type {__VLS_StyleScopedClasses['fx--line-v']} */ ;
    /** @type {__VLS_StyleScopedClasses['fx__beam']} */ ;
    /** @type {__VLS_StyleScopedClasses['fx--hive']} */ ;
    /** @type {__VLS_StyleScopedClasses['fx__wave']} */ ;
    /** @type {__VLS_StyleScopedClasses['fx--prism']} */ ;
    /** @type {__VLS_StyleScopedClasses['fx__wave']} */ ;
    /** @type {__VLS_StyleScopedClasses['piece--hint']} */ ;
    /** @type {__VLS_StyleScopedClasses['piece__inner']} */ ;
    /** @type {__VLS_StyleScopedClasses['piece--selected']} */ ;
    /** @type {__VLS_StyleScopedClasses['piece__inner']} */ ;
    /** @type {__VLS_StyleScopedClasses['board--collapse']} */ ;
    /** @type {__VLS_StyleScopedClasses['piece__inner']} */ ;
    /** @type {__VLS_StyleScopedClasses['board--collapse']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell-layer']} */ ;
    /** @type {__VLS_StyleScopedClasses['piece__land--go']} */ ;
    /** @type {__VLS_StyleScopedClasses['piece__land--appear']} */ ;
    /** @type {__VLS_StyleScopedClasses['piece--clearing']} */ ;
    /** @type {__VLS_StyleScopedClasses['piece__inner']} */ ;
    /** @type {__VLS_StyleScopedClasses['fx']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onKeydown: (onKeydown) },
        ...{ onPointerdown: (onPointerDown) },
        ...{ onPointermove: (onPointerMove) },
        ...{ onPointerup: (onPointerUp) },
        ...{ onPointercancel: (onPointerCancel) },
        ...{ onLostpointercapture: (onPointerCancel) },
        ref: "boardEl",
        ...{ class: "board no-select" },
        ...{ class: ({ 'board--collapse': __VLS_ctx.collapse, 'board--shaped': shaped.value }) },
        ...{ style: ({ '--w': __VLS_unwrap(width, {})[0], '--h': __VLS_unwrap(height, {})[0], aspectRatio: `${__VLS_unwrap(width, {})[0]} / ${__VLS_unwrap(height, {})[0]}` }) },
        role: "application",
        'aria-label': (__VLS_unwrap(t, {})[0]('shapes.board.label', { width: __VLS_unwrap(width, {})[0], height: __VLS_unwrap(height, {})[0] })),
        tabindex: "0",
    });
    /** @type {__VLS_StyleScopedClasses['board']} */ ;
    /** @type {__VLS_StyleScopedClasses['no-select']} */ ;
    /** @type {__VLS_StyleScopedClasses['board--collapse']} */ ;
    /** @type {__VLS_StyleScopedClasses['board--shaped']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "tiles" },
        viewBox: (`0 0 ${__VLS_unwrap(width, {})[0]} ${__VLS_unwrap(height, {})[0]}`),
        preserveAspectRatio: "none",
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['tiles']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(tiles, {})[0]));
    for (const [tile] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            key: (tile.cell),
            x: (tile.x),
            y: (tile.y),
            width: "1.01",
            height: "1.01",
            ...{ class: (tile.dark ? 'tile tile--b' : 'tile tile--a') },
        });
        // @ts-ignore
        [collapse, shaped, width, width, width, width, height, height, height, height, t, tiles,];
    }
    if (shaped.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: (__VLS_unwrap(outline, {})[0]),
            ...{ class: "tiles__outline" },
        });
        /** @type {__VLS_StyleScopedClasses['tiles__outline']} */ ;
    }
    const __VLS_1 = __VLS_tryAsConstant((__VLS_unwrap(exits, {})[0]));
    for (const [cell] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (`e${cell}`),
            ...{ class: "cell-layer cell-layer--exit" },
            ...{ style: (cellStyle(cell)) },
        });
        /** @type {__VLS_StyleScopedClasses['cell-layer']} */ ;
        /** @type {__VLS_StyleScopedClasses['cell-layer--exit']} */ ;
        const __VLS_2 = ObstacleArt;
        // @ts-ignore
        const __VLS_3 = __VLS_asFunctionalComponent1(__VLS_2, new {}({
            // @ts-ignore
            type: "basket",
        }));
        const __VLS_4 = __VLS_3({
            type: "basket",
        }, ...__VLS_functionalComponentArgsRest(__VLS_3));
        // @ts-ignore
        [shaped, outline, exits,];
    }
    const __VLS_7 = __VLS_tryAsConstant((__VLS_unwrap(beltCells, {})[0]));
    for (const [cell] of __VLS_vFor(__VLS_nonNull(__VLS_7))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (`b${cell}`),
            ...{ class: "cell-layer cell-layer--belt" },
            ...{ style: (cellStyle(cell)) },
        });
        /** @type {__VLS_StyleScopedClasses['cell-layer']} */ ;
        /** @type {__VLS_StyleScopedClasses['cell-layer--belt']} */ ;
        const __VLS_8 = ObstacleArt;
        // @ts-ignore
        const __VLS_9 = __VLS_asFunctionalComponent1(__VLS_8, new {}({
            // @ts-ignore
            type: "belt",
            // @ts-ignore
            dir: (__VLS_ctx.field?.belts[cell]),
        }));
        const __VLS_10 = __VLS_9({
            type: "belt",
            dir: (__VLS_ctx.field?.belts[cell]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_9));
        // @ts-ignore
        [beltCells, field,];
    }
    let __VLS_13;
    /** @ts-ignore @type { | typeof __VLS_components.TransitionGroup | typeof __VLS_components.TransitionGroup} */
    TransitionGroup;
    // @ts-ignore
    const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new {}({
        // @ts-ignore
        name: "obstacle",
    }));
    const __VLS_15 = __VLS_14({
        name: "obstacle",
    }, ...__VLS_functionalComponentArgsRest(__VLS_14));
    var __VLS_16;
    const { default: __VLS_18 } = __VLS_nonNull(__VLS_16.slots);
    const __VLS_19 = __VLS_tryAsConstant((__VLS_unwrap(targetCells, {})[0]));
    for (const [cell] of __VLS_vFor(__VLS_nonNull(__VLS_19))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (`t${cell}-${__VLS_ctx.field?.targets[cell]}`),
            ...{ class: "cell-layer cell-layer--target" },
            ...{ style: (cellStyle(cell)) },
        });
        /** @type {__VLS_StyleScopedClasses['cell-layer']} */ ;
        /** @type {__VLS_StyleScopedClasses['cell-layer--target']} */ ;
        const __VLS_20 = ObstacleArt;
        // @ts-ignore
        const __VLS_21 = __VLS_asFunctionalComponent1(__VLS_20, new {}({
            // @ts-ignore
            type: ((__VLS_ctx.field?.targets[cell] ?? 0) >= 2 ? 'frost' : 'target'),
        }));
        const __VLS_22 = __VLS_21({
            type: ((__VLS_ctx.field?.targets[cell] ?? 0) >= 2 ? 'frost' : 'target'),
        }, ...__VLS_functionalComponentArgsRest(__VLS_21));
        // @ts-ignore
        [field, field, targetCells,];
    }
    // @ts-ignore
    [];
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "pieces" },
        ...{ class: ({ 'pieces--free': __VLS_ctx.collapse }) },
        ...{ style: (pieceLayer.value.layer) },
    });
    /** @type {__VLS_StyleScopedClasses['pieces']} */ ;
    /** @type {__VLS_StyleScopedClasses['pieces--free']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "pieces__grid" },
        ...{ style: (pieceLayer.value.grid) },
    });
    /** @type {__VLS_StyleScopedClasses['pieces__grid']} */ ;
    const __VLS_25 = __VLS_tryAsConstant((__VLS_ctx.pieces));
    for (const [piece] of __VLS_vFor(__VLS_nonNull(__VLS_25))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (piece.id),
            ...{ class: "piece" },
            ...{ class: ({
                    'piece--clearing': piece.clearing,
                    'piece--firing': piece.firing,
                    'piece--selected': isSelected(piece),
                    'piece--hint': hintIds.value.has(piece.id),
                    'piece--fall': piece.ease === 'fall',
                }) },
            ...{ style: ({
                    transform: `translate3d(${piece.col * 100}%, ${piece.row * 100}%, 0)`,
                    transitionDuration: `${piece.durationMs}ms`,
                    '--drop': __VLS_unwrap(height, {})[0] - piece.row,
                    '--delay': `${(__VLS_unwrap(height, {})[0] - 1 - piece.row) * 45 + ((piece.col * 37) % 80)}ms`,
                    '--spin': `${((piece.id * 47) % 90) - 45}deg`,
                }) },
        });
        /** @type {__VLS_StyleScopedClasses['piece']} */ ;
        /** @type {__VLS_StyleScopedClasses['piece--clearing']} */ ;
        /** @type {__VLS_StyleScopedClasses['piece--firing']} */ ;
        /** @type {__VLS_StyleScopedClasses['piece--selected']} */ ;
        /** @type {__VLS_StyleScopedClasses['piece--hint']} */ ;
        /** @type {__VLS_StyleScopedClasses['piece--fall']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "piece__inner" },
        });
        /** @type {__VLS_StyleScopedClasses['piece__inner']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (piece.land),
            ...{ class: "piece__land" },
            ...{ class: ({ 'piece__land--go': piece.land > 0 && !piece.appear, 'piece__land--appear': piece.appear }) },
            ...{ style: ({ animationDelay: `${piece.landDelayMs}ms` }) },
        });
        /** @type {__VLS_StyleScopedClasses['piece__land']} */ ;
        /** @type {__VLS_StyleScopedClasses['piece__land--go']} */ ;
        /** @type {__VLS_StyleScopedClasses['piece__land--appear']} */ ;
        const __VLS_26 = ShapePiece;
        // @ts-ignore
        const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new {}({
            // @ts-ignore
            kind: (piece.kind),
            // @ts-ignore
            special: (piece.special),
        }));
        const __VLS_28 = __VLS_27({
            kind: (piece.kind),
            special: (piece.special),
        }, ...__VLS_functionalComponentArgsRest(__VLS_27));
        // @ts-ignore
        [collapse, height, height, pieceLayer, pieceLayer, pieces, hintIds,];
    }
    let __VLS_31;
    /** @ts-ignore @type { | typeof __VLS_components.TransitionGroup | typeof __VLS_components.TransitionGroup} */
    TransitionGroup;
    // @ts-ignore
    const __VLS_32 = __VLS_asFunctionalComponent1(__VLS_31, new {}({
        // @ts-ignore
        name: "obstacle",
    }));
    const __VLS_33 = __VLS_32({
        name: "obstacle",
    }, ...__VLS_functionalComponentArgsRest(__VLS_32));
    var __VLS_34;
    const { default: __VLS_36 } = __VLS_nonNull(__VLS_34.slots);
    const __VLS_37 = __VLS_tryAsConstant((__VLS_unwrap(crateCells, {})[0]));
    for (const [cell] of __VLS_vFor(__VLS_nonNull(__VLS_37))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (`c${cell}`),
            ...{ class: "cell-layer cell-layer--crate" },
            ...{ class: ({ 'cell-layer--strong': (__VLS_ctx.field?.crates[cell] ?? 0) >= 2 }) },
            ...{ style: (cellStyle(cell)) },
        });
        /** @type {__VLS_StyleScopedClasses['cell-layer']} */ ;
        /** @type {__VLS_StyleScopedClasses['cell-layer--crate']} */ ;
        /** @type {__VLS_StyleScopedClasses['cell-layer--strong']} */ ;
        const __VLS_38 = ObstacleArt;
        // @ts-ignore
        const __VLS_39 = __VLS_asFunctionalComponent1(__VLS_38, new {}({
            // @ts-ignore
            type: "crate",
            // @ts-ignore
            hp: (__VLS_ctx.field?.crates[cell]),
        }));
        const __VLS_40 = __VLS_39({
            type: "crate",
            hp: (__VLS_ctx.field?.crates[cell]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_39));
        // @ts-ignore
        [field, field, crateCells,];
    }
    const __VLS_43 = __VLS_tryAsConstant((__VLS_unwrap(potCells, {})[0]));
    for (const [cell] of __VLS_vFor(__VLS_nonNull(__VLS_43))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (`p${cell}`),
            ...{ class: "cell-layer cell-layer--crate" },
            ...{ style: (cellStyle(cell)) },
        });
        /** @type {__VLS_StyleScopedClasses['cell-layer']} */ ;
        /** @type {__VLS_StyleScopedClasses['cell-layer--crate']} */ ;
        const __VLS_44 = PotArt;
        // @ts-ignore
        const __VLS_45 = __VLS_asFunctionalComponent1(__VLS_44, new {}({
            // @ts-ignore
            kind: ((__VLS_ctx.field?.pots[cell] ?? 1) - 1),
        }));
        const __VLS_46 = __VLS_45({
            kind: ((__VLS_ctx.field?.pots[cell] ?? 1) - 1),
        }, ...__VLS_functionalComponentArgsRest(__VLS_45));
        // @ts-ignore
        [field, potCells,];
    }
    const __VLS_49 = __VLS_tryAsConstant((__VLS_unwrap(weedCells, {})[0]));
    for (const [cell] of __VLS_vFor(__VLS_nonNull(__VLS_49))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (`w${cell}`),
            ...{ class: "cell-layer cell-layer--weed" },
            ...{ style: (cellStyle(cell)) },
        });
        /** @type {__VLS_StyleScopedClasses['cell-layer']} */ ;
        /** @type {__VLS_StyleScopedClasses['cell-layer--weed']} */ ;
        const __VLS_50 = ObstacleArt;
        // @ts-ignore
        const __VLS_51 = __VLS_asFunctionalComponent1(__VLS_50, new {}({
            // @ts-ignore
            type: "weed",
        }));
        const __VLS_52 = __VLS_51({
            type: "weed",
        }, ...__VLS_functionalComponentArgsRest(__VLS_51));
        // @ts-ignore
        [weedCells,];
    }
    const __VLS_55 = __VLS_tryAsConstant((__VLS_unwrap(hiveCells, {})[0]));
    for (const [cell] of __VLS_vFor(__VLS_nonNull(__VLS_55))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (`h${cell}`),
            ...{ class: "cell-layer cell-layer--crate" },
            ...{ style: (cellStyle(cell)) },
        });
        /** @type {__VLS_StyleScopedClasses['cell-layer']} */ ;
        /** @type {__VLS_StyleScopedClasses['cell-layer--crate']} */ ;
        const __VLS_56 = ObstacleArt;
        // @ts-ignore
        const __VLS_57 = __VLS_asFunctionalComponent1(__VLS_56, new {}({
            // @ts-ignore
            type: "hive",
            // @ts-ignore
            hp: (__VLS_ctx.field?.hives[cell]),
        }));
        const __VLS_58 = __VLS_57({
            type: "hive",
            hp: (__VLS_ctx.field?.hives[cell]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_57));
        // @ts-ignore
        [field, hiveCells,];
    }
    // @ts-ignore
    [];
    if (markStyle.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
            ...{ class: "mark" },
            ...{ style: (markStyle.value) },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['mark']} */ ;
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
        ...{ class: "cursor" },
        ...{ style: (cellStyle(__VLS_unwrap(cursor, {})[0])) },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['cursor']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "visually-hidden" },
        'aria-live': "polite",
    });
    /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
    (__VLS_unwrap(cursorText, {})[0]);
    let __VLS_61;
    /** @ts-ignore @type { | typeof __VLS_components.TransitionGroup | typeof __VLS_components.TransitionGroup} */
    TransitionGroup;
    // @ts-ignore
    const __VLS_62 = __VLS_asFunctionalComponent1(__VLS_61, new {}({
        // @ts-ignore
        name: "obstacle",
    }));
    const __VLS_63 = __VLS_62({
        name: "obstacle",
    }, ...__VLS_functionalComponentArgsRest(__VLS_62));
    var __VLS_64;
    const { default: __VLS_66 } = __VLS_nonNull(__VLS_64.slots);
    const __VLS_67 = __VLS_tryAsConstant((__VLS_unwrap(chainCells, {})[0]));
    for (const [cell] of __VLS_vFor(__VLS_nonNull(__VLS_67))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (`k${cell}`),
            ...{ class: "cell-layer cell-layer--chain" },
            ...{ style: (cellStyle(cell)) },
        });
        /** @type {__VLS_StyleScopedClasses['cell-layer']} */ ;
        /** @type {__VLS_StyleScopedClasses['cell-layer--chain']} */ ;
        const __VLS_68 = ObstacleArt;
        // @ts-ignore
        const __VLS_69 = __VLS_asFunctionalComponent1(__VLS_68, new {}({
            // @ts-ignore
            type: "chain",
        }));
        const __VLS_70 = __VLS_69({
            type: "chain",
        }, ...__VLS_functionalComponentArgsRest(__VLS_69));
        // @ts-ignore
        [markStyle, markStyle, cursor, cursorText, chainCells,];
    }
    // @ts-ignore
    [];
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "fx-layer" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['fx-layer']} */ ;
    const __VLS_73 = __VLS_tryAsConstant((__VLS_unwrap(beamEffects, {})[0]));
    for (const [effect] of __VLS_vFor(__VLS_nonNull(__VLS_73))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (`fx${effect.id}`),
            ...{ class: "fx" },
            ...{ class: (`fx--${effect.type}`) },
            ...{ style: (effectStyle(effect)) },
        });
        /** @type {__VLS_StyleScopedClasses['fx']} */ ;
        if (effect.type === 'line-h' || effect.type === 'line-v') {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                ...{ class: "fx__beam" },
            });
            /** @type {__VLS_StyleScopedClasses['fx__beam']} */ ;
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                ...{ class: "fx__wave" },
            });
            /** @type {__VLS_StyleScopedClasses['fx__wave']} */ ;
        }
        // @ts-ignore
        [beamEffects,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
    props: {},
});
export default {};
