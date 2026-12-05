/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed } from 'vue';
import { t } from '@/core/i18n';
import { useSwipe } from '@/core/input';
import { resolvedTheme } from '@/core/theme';
import { tileColors } from './palette';
const { defineProps, defineEmits, } = {};
const props = defineProps();
const emit = defineEmits();
function tileStyle(tile) {
    const row = Math.floor(tile.cell / props.size);
    const col = tile.cell % props.size;
    const colors = tileColors(tile.value, resolvedTheme.value);
    return {
        transform: `translate(calc(${col} * (100% + var(--gap))), calc(${row} * (100% + var(--gap))))`,
        '--tile-bg': colors.background,
        '--tile-fg': colors.color,
    };
}
function slotStyle(cell) {
    const row = Math.floor(cell / props.size);
    const col = cell % props.size;
    return { transform: `translate(calc(${col} * (100% + var(--gap))), calc(${row} * (100% + var(--gap))))` };
}
function digitsClass(value) {
    return `tile--d${Math.min(5, String(value).length)}`;
}
/** The value on every cell (0 = empty), row by row. */
const values = computed(() => {
    const grid = Array.from({ length: props.size * props.size }, () => 0);
    for (const tile of props.tiles)
        grid[tile.cell] = tile.value;
    return grid;
});
function cellLabel(row, col) {
    const value = values.value[row * props.size + col] ?? 0;
    return t('merge.play.cell', { row: row + 1, col: col + 1, value: value > 0 ? String(value) : t('merge.play.empty') });
}
// A second finger (pinch to zoom) cancels the gesture: only one finger plays.
const { onPointerDown } = useSwipe({ threshold: 24, onSwipe: (direction) => emit('move', direction) });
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
const __VLS_template = () => {
    void {};
    /** @type {__VLS_StyleScopedClasses['slot']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__face']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__face']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__face']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__face']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__face']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile--merged']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__face']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__face']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onPointerdown: (__VLS_unwrap(onPointerDown, {})[0]) },
        ...{ onContextmenu: () => { } },
        ...{ class: "merge-board no-select" },
        ...{ style: ({ '--n': __VLS_ctx.size }) },
        role: "grid",
        tabindex: "0",
        'aria-label': (__VLS_unwrap(t, {})[0]('merge.play.board')),
    });
    /** @type {__VLS_StyleScopedClasses['merge-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['no-select']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "merge-board__inner" },
    });
    /** @type {__VLS_StyleScopedClasses['merge-board__inner']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_ctx.size));
    for (const [row] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (`r${row}`),
            ...{ class: "merge-board__row" },
            role: "row",
        });
        /** @type {__VLS_StyleScopedClasses['merge-board__row']} */ ;
        const __VLS_1 = __VLS_tryAsConstant((__VLS_ctx.size));
        for (const [col] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
                key: (`s${col}`),
                ...{ class: "slot" },
                role: "gridcell",
                'aria-label': (cellLabel(row - 1, col - 1)),
                ...{ style: (slotStyle((row - 1) * __VLS_ctx.size + col - 1)) },
            });
            /** @type {__VLS_StyleScopedClasses['slot']} */ ;
            // @ts-ignore
            [onPointerDown, size, size, size, size, t,];
        }
        // @ts-ignore
        [];
    }
    if (__VLS_ctx.marks?.length) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "merge-board__tiles" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['merge-board__tiles']} */ ;
        const __VLS_2 = __VLS_tryAsConstant((__VLS_ctx.marks));
        for (const [cell] of __VLS_vFor(__VLS_nonNull(__VLS_2))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
                key: (`m${cell}`),
                ...{ class: "mark" },
                ...{ style: (slotStyle(cell)) },
            });
            /** @type {__VLS_StyleScopedClasses['mark']} */ ;
            // @ts-ignore
            [marks, marks,];
        }
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "merge-board__tiles" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['merge-board__tiles']} */ ;
    const __VLS_3 = __VLS_tryAsConstant((__VLS_ctx.tiles));
    for (const [tile] of __VLS_vFor(__VLS_nonNull(__VLS_3))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (tile.id),
            ...{ class: "tile" },
            ...{ class: ([`tile--${tile.state}`, digitsClass(tile.value)]) },
            ...{ style: (tileStyle(tile)) },
        });
        /** @type {__VLS_StyleScopedClasses['tile']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "tile__face tabular" },
        });
        /** @type {__VLS_StyleScopedClasses['tile__face']} */ ;
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        (tile.value);
        // @ts-ignore
        [tiles,];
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
