/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref, useId, watch } from 'vue';
import { gridAreaOf, gridCursorTarget } from '@/core/grid';
import { t } from '@/core/i18n';
import { useGridPress } from '@/core/useGridPointer';
import { MIXED, rotate } from './logic/rules';
import { DIRECTIONS, DOWN, LEFT, RIGHT, UP } from './logic/types';
const { defineProps, defineEmits, } = {};
const props = defineProps();
const emit = defineEmits();
const board = ref(null);
/** Prefix for cell ids (the focused grid points screen readers to the cursor cell). */
const idPrefix = useId();
const total = computed(() => props.width * props.height);
/**
 * Displayed angle per cell. It only grows (or shrinks by one step for undo), so a turn from
 * 270° to 0° spins forwards instead of all the way back.
 */
const angles = ref(props.turns.map((turn) => turn * 90));
watch(() => [...props.turns], (next, prev) => {
    if (next.length !== angles.value.length) {
        angles.value = next.map((turn) => turn * 90);
        return;
    }
    angles.value = angles.value.map((angle, cell) => {
        const delta = ((next[cell] - (prev?.[cell] ?? 0)) % 4 + 4) % 4;
        return angle + (delta === 3 ? -90 : delta * 90);
    });
});
const END = { [UP]: 'M0.5 0.5V0', [RIGHT]: 'M0.5 0.5H1', [DOWN]: 'M0.5 0.5V1', [LEFT]: 'M0.5 0.5H0' };
const DIRECTION_KEYS = { [UP]: 'up', [RIGHT]: 'right', [DOWN]: 'down', [LEFT]: 'left' };
const tiles = computed(() => Array.from({ length: total.value }, (_, cell) => {
    const mask = props.solution[cell];
    const ends = DIRECTIONS.filter((dir) => mask & dir);
    const current = rotate(mask, props.turns[cell] ?? 0);
    const parts = [
        t('pipes.play.cell', { row: Math.floor(cell / props.width) + 1, col: (cell % props.width) + 1 }),
        t('pipes.play.directions', {
            list: DIRECTIONS.filter((dir) => current & dir)
                .map((dir) => t(`pipes.directions.${DIRECTION_KEYS[dir]}`))
                .join(', '),
        }),
    ];
    const source = props.sources.indexOf(cell);
    const water = props.water[cell] ?? -1;
    const several = props.sources.length > 1;
    if (source >= 0)
        parts.push(several ? t('pipes.play.sourceN', { n: source + 1 }) : t('pipes.play.source'));
    if (water === MIXED)
        parts.push(t('pipes.play.mixed'));
    else if (water >= 0)
        parts.push(several ? t('pipes.play.waterN', { n: water + 1 }) : t('pipes.play.water'));
    if (props.locked.has(cell))
        parts.push(t('pipes.play.locked'));
    return {
        cell,
        x: cell % props.width,
        y: Math.floor(cell / props.width),
        path: ends.map((dir) => END[dir]).join(''),
        single: ends.length === 1,
        source,
        water,
        number: several && source >= 0 ? String(source + 1) : '',
        label: parts.join(', '),
    };
}));
/** The block the tutorial marks: the grid lines around the marked cells (1-based, end exclusive). */
const markArea = computed(() => gridAreaOf(props.mark ?? [], props.width));
// --- Pointer input: tap rotates, long press / right click locks --------------------
const { pressing, ...pointer } = useGridPress({
    board,
    columns: () => props.width,
    rows: () => props.height,
    disabled: () => props.disabled,
    onPress: (cell) => (cursor.value = cell),
    onTap: (cell) => emit('rotate', cell),
    onAlt: (cell) => emit('lock', cell),
    longPress: () => true,
});
// --- Keyboard --------------------------------------------------------------------
const cursor = ref(-1);
function onKeydown(event) {
    if (props.disabled || event.ctrlKey || event.metaKey || event.altKey)
        return;
    if (cursor.value < 0)
        cursor.value = 0;
    switch (event.key) {
        case 'Enter':
        case ' ':
            event.preventDefault();
            emit('rotate', cursor.value);
            return;
        case 'l':
        case 'L':
            event.preventDefault();
            emit('lock', cursor.value);
            return;
    }
    const next = gridCursorTarget(event, cursor.value, props.width, props.height);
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
    cursor: {},
    tiles: {},
    pressing: {},
    MIXED: {},
    angles: {},
    markArea: {},
});
const __VLS_template = () => {
    const { pointer, cursor, tiles, pressing, MIXED, angles, markArea } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['cell--locked']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__pipe']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__line']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__pipe--water']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__end']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__pipe--c1']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__flow']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__pipe--c2']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__flow']} */ ;
    /** @type {__VLS_StyleScopedClasses['pipes-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__pipe']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__line']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--pressing']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onPointerdown: (pointer.value.onPointerDown) },
        ...{ onPointermove: (pointer.value.onPointerMove) },
        ...{ onPointerup: (pointer.value.onPointerUp) },
        ...{ onPointercancel: (pointer.value.onPointerCancel) },
        ...{ onKeydown: (onKeydown) },
        ...{ onFocus: (...[$event]) => {
                void $event;
                return (cursor.value < 0 && (cursor.value = 0));
                // @ts-ignore
                [pointer, pointer, pointer, pointer, cursor, cursor,];
            } },
        ...{ onContextmenu: () => { } },
        ref: "board",
        ...{ class: "pipes-board no-select" },
        ...{ class: ({ 'pipes-board--disabled': __VLS_ctx.disabled, 'pipes-board--solved': __VLS_ctx.solved }) },
        ...{ style: ({ '--w': __VLS_ctx.width, '--h': __VLS_ctx.height }) },
        role: "grid",
        'aria-activedescendant': (cursor.value >= 0 ? `${__VLS_unwrap(idPrefix, {})[0]}-${cursor.value}` : undefined),
        'aria-label': (__VLS_unwrap(t, {})[0]('pipes.play.board', { width: __VLS_ctx.width, height: __VLS_ctx.height })),
        tabindex: "0",
    });
    /** @type {__VLS_StyleScopedClasses['pipes-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['no-select']} */ ;
    /** @type {__VLS_StyleScopedClasses['pipes-board--disabled']} */ ;
    /** @type {__VLS_StyleScopedClasses['pipes-board--solved']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_ctx.height));
    for (const [r] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (r),
            ...{ class: "row" },
            role: "row",
        });
        /** @type {__VLS_StyleScopedClasses['row']} */ ;
        const __VLS_1 = __VLS_tryAsConstant((tiles.value.slice((r - 1) * __VLS_ctx.width, r * __VLS_ctx.width)));
        for (const [tile] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                id: (`${__VLS_unwrap(idPrefix, {})[0]}-${tile.cell}`),
                key: (tile.cell),
                ...{ class: "cell" },
                ...{ class: ({
                        'cell--locked': __VLS_ctx.locked.has(tile.cell),
                        'cell--cursor': cursor.value === tile.cell,
                        'cell--pressing': pressing.value === tile.cell,
                        'cell--hint': __VLS_ctx.highlight === tile.cell,
                    }) },
                role: "gridcell",
                'data-cell': (tile.cell),
                'aria-label': (tile.label),
            });
            /** @type {__VLS_StyleScopedClasses['cell']} */ ;
            /** @type {__VLS_StyleScopedClasses['cell--locked']} */ ;
            /** @type {__VLS_StyleScopedClasses['cell--cursor']} */ ;
            /** @type {__VLS_StyleScopedClasses['cell--pressing']} */ ;
            /** @type {__VLS_StyleScopedClasses['cell--hint']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
                ...{ class: "tile" },
                viewBox: "0 0 1 1",
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['tile']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                ...{ class: "tile__pipe" },
                ...{ class: ([
                        tile.water >= 0 && `tile__pipe--water tile__pipe--c${tile.water}`,
                        tile.water === MIXED.value && 'tile__pipe--water tile__pipe--mixed',
                        tile.source >= 0 && `tile__pipe--s${tile.source}`,
                    ]) },
                ...{ style: ({ transform: `rotate(${angles.value[tile.cell] ?? 0}deg)` }) },
            });
            /** @type {__VLS_StyleScopedClasses['tile__pipe']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                ...{ class: "tile__casing" },
                d: (tile.path),
            });
            /** @type {__VLS_StyleScopedClasses['tile__casing']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                ...{ class: "tile__line" },
                d: (tile.path),
            });
            /** @type {__VLS_StyleScopedClasses['tile__line']} */ ;
            if (tile.water >= 0) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                    ...{ class: "tile__flow" },
                    d: (tile.path),
                });
                /** @type {__VLS_StyleScopedClasses['tile__flow']} */ ;
            }
            if (tile.source >= 0) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                    ...{ class: "tile__source" },
                    cx: "0.5",
                    cy: "0.5",
                    r: "0.27",
                });
                /** @type {__VLS_StyleScopedClasses['tile__source']} */ ;
            }
            else if (tile.single) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                    ...{ class: "tile__end" },
                    cx: "0.5",
                    cy: "0.5",
                    r: "0.17",
                });
                /** @type {__VLS_StyleScopedClasses['tile__end']} */ ;
            }
            if (tile.number) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.text, __VLS_intrinsics.text)({
                    ...{ class: "tile__number" },
                    x: "0.5",
                    y: "0.5",
                });
                /** @type {__VLS_StyleScopedClasses['tile__number']} */ ;
                (tile.number);
            }
            // @ts-ignore
            [cursor, cursor, cursor, disabled, solved, width, width, width, width, height, height, height, idPrefix, idPrefix, t, tiles, locked, pressing, highlight, MIXED, angles,];
        }
        // @ts-ignore
        [];
    }
    if (markArea.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
            ...{ class: "mark" },
            ...{ style: (markArea.value) },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['mark']} */ ;
    }
    // @ts-ignore
    [markArea, markArea,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
});
export default {};
