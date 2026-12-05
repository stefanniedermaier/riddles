/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref, useId } from 'vue';
import { gridAreaOf, gridCursorTarget } from '@/core/grid';
import { t } from '@/core/i18n';
import { resolvedTheme } from '@/core/theme';
import { useGridPress } from '@/core/useGridPointer';
import { FLAGGED, REVEALED } from './logic/types';
import { numberColor } from './palette';
const { defineProps, defineEmits, } = {};
const props = defineProps();
const emit = defineEmits();
const board = ref(null);
/** Prefix for cell ids (the focused grid points screen readers to the cursor cell). */
const idPrefix = useId();
/** Gradient ids for the flag and mine artwork (unique per board). */
const grad = {
    cloth: `${idPrefix}-cloth`,
    pole: `${idPrefix}-pole`,
    bomb: `${idPrefix}-bomb`,
};
const total = computed(() => props.width * props.height);
const view = computed(() => {
    const theme = resolvedTheme.value;
    const result = [];
    for (let cell = 0; cell < total.value; cell++) {
        const state = props.cells[cell];
        const revealed = state === REVEALED;
        const isShownMine = props.mines?.has(cell) ?? false;
        const mineVisible = (revealed && cell === props.hit) || (isShownMine && state !== FLAGGED);
        const number = revealed && !mineVisible ? props.counts[cell] : 0;
        const wrong = state === FLAGGED && (props.wrong?.has(cell) ?? false);
        const position = t('mines.play.cell', { row: Math.floor(cell / props.width) + 1, col: (cell % props.width) + 1 });
        let what;
        if (mineVisible)
            what = t('mines.play.mine');
        else if (state === FLAGGED)
            what = wrong ? t('mines.play.wrongFlag') : t('mines.play.flagged');
        else if (revealed)
            what = number ? t('mines.play.number', { count: number }) : t('mines.play.empty');
        else
            what = t('mines.play.covered');
        if (props.hintSafe?.has(cell))
            what += `, ${t('mines.play.hintSafe')}`;
        if (props.hintMines?.has(cell))
            what += `, ${t('mines.play.hintMine')}`;
        result.push({
            cell,
            number,
            color: number ? numberColor(theme, number) : undefined,
            icon: mineVisible ? 'mine' : state === FLAGGED ? 'flag' : null,
            label: `${position}, ${what}`,
            classes: {
                'cell--open': revealed || mineVisible,
                'cell--hit': cell === props.hit,
                'cell--wrong': wrong,
                'cell--cursor': cursor.value === cell,
                'cell--pressing': pressing.value === cell,
                'cell--source': props.hintSources?.has(cell) ?? false,
                'cell--safe': props.hintSafe?.has(cell) ?? false,
                'cell--danger': props.hintMines?.has(cell) ?? false,
            },
        });
    }
    return result;
});
/** The block the tutorial marks: the grid lines around the marked cells (1-based, end exclusive). */
const markArea = computed(() => gridAreaOf(props.mark ?? [], props.width));
// --- Pointer input: tap, long press, right click -----------------------------------
const { pressing, ...pointer } = useGridPress({
    board,
    columns: () => props.width,
    rows: () => props.height,
    disabled: () => props.disabled,
    onPress: (cell) => (cursor.value = cell),
    onTap: (cell) => emit('tap', cell),
    onAlt: (cell) => emit('alt', cell),
    longPress: (cell) => Boolean(props.longPress) && props.cells[cell] !== REVEALED,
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
            emit('tap', cursor.value);
            return;
        case 'f':
        case 'F':
            event.preventDefault();
            emit('flag', cursor.value);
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
void {};
void {};
const __VLS_dotValueBindings = () => ({
    pointer: {},
    cursor: {},
    grad: {},
    view: {},
    markArea: {},
});
const __VLS_template = () => {
    const { pointer, cursor, grad, view, markArea } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['mines-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['mine__spikes']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--hit']} */ ;
    /** @type {__VLS_StyleScopedClasses['mine__spikes']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--safe']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--open']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--danger']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--open']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--safe']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--open']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--danger']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--open']} */ ;
    /** @type {__VLS_StyleScopedClasses['mines-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['cell--open']} */ ;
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
        ...{ class: "mines-board no-select" },
        ...{ class: ({ 'mines-board--disabled': __VLS_ctx.disabled, 'mines-board--solved': __VLS_ctx.solved }) },
        ...{ style: ({ '--w': __VLS_ctx.width, '--h': __VLS_ctx.height }) },
        role: "grid",
        'aria-activedescendant': (cursor.value >= 0 ? `${__VLS_unwrap(idPrefix, {})[0]}-${cursor.value}` : undefined),
        'aria-label': (__VLS_unwrap(t, {})[0]('mines.play.board', { width: __VLS_ctx.width, height: __VLS_ctx.height })),
        tabindex: "0",
    });
    /** @type {__VLS_StyleScopedClasses['mines-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['no-select']} */ ;
    /** @type {__VLS_StyleScopedClasses['mines-board--disabled']} */ ;
    /** @type {__VLS_StyleScopedClasses['mines-board--solved']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "defs" },
        'aria-hidden': "true",
        focusable: "false",
    });
    /** @type {__VLS_StyleScopedClasses['defs']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.defs, __VLS_intrinsics.defs)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.linearGradient, __VLS_intrinsics.linearGradient)({
        id: (grad.value.cloth),
        x1: "0",
        y1: "0",
        x2: "0",
        y2: "1",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0",
        'stop-color': "#ff7a88",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0.5",
        'stop-color': "#f2263f",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "1",
        'stop-color': "#b0101f",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.linearGradient, __VLS_intrinsics.linearGradient)({
        id: (grad.value.pole),
        x1: "0",
        y1: "0",
        x2: "1",
        y2: "0",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0",
        'stop-color': "#c98a52",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "1",
        'stop-color': "#7a4a1f",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.radialGradient, __VLS_intrinsics.radialGradient)({
        id: (grad.value.bomb),
        cx: "0.36",
        cy: "0.3",
        r: "0.78",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0",
        'stop-color': "#8d96ab",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0.5",
        'stop-color': "#2d3242",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "1",
        'stop-color': "#0b0d14",
    });
    const __VLS_0 = __VLS_tryAsConstant((__VLS_ctx.height));
    for (const [r] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (r),
            ...{ class: "row" },
            role: "row",
        });
        /** @type {__VLS_StyleScopedClasses['row']} */ ;
        const __VLS_1 = __VLS_tryAsConstant((view.value.slice((r - 1) * __VLS_ctx.width, r * __VLS_ctx.width)));
        for (const [c] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                id: (`${__VLS_unwrap(idPrefix, {})[0]}-${c.cell}`),
                key: (c.cell),
                ...{ class: "cell" },
                ...{ class: (c.classes) },
                role: "gridcell",
                'data-cell': (c.cell),
                'aria-label': (c.label),
            });
            /** @type {__VLS_StyleScopedClasses['cell']} */ ;
            if (c.number) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                    ...{ class: "cell__number" },
                    ...{ style: ({ color: c.color }) },
                    'aria-hidden': "true",
                });
                /** @type {__VLS_StyleScopedClasses['cell__number']} */ ;
                (c.number);
            }
            else if (c.icon === 'flag') {
                __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
                    ...{ class: "cell__icon" },
                    viewBox: "0 0 24 24",
                    'aria-hidden': "true",
                });
                /** @type {__VLS_StyleScopedClasses['cell__icon']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                    ...{ class: "flag__mound" },
                    cx: "9",
                    cy: "20.6",
                    rx: "6.2",
                    ry: "2.1",
                });
                /** @type {__VLS_StyleScopedClasses['flag__mound']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
                    ...{ class: "flag__pole" },
                    x: "6.7",
                    y: "3",
                    width: "1.9",
                    height: "17.6",
                    rx: "0.95",
                    fill: (`url(#${grad.value.pole})`),
                });
                /** @type {__VLS_StyleScopedClasses['flag__pole']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                    ...{ class: "flag__cloth" },
                    d: "M8.5 3.9Q13 2.6 19 5.9Q14.6 7.7 19 11.4Q13.2 9.7 8.5 11.2Z",
                    fill: (`url(#${grad.value.cloth})`),
                });
                /** @type {__VLS_StyleScopedClasses['flag__cloth']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                    ...{ class: "flag__shine" },
                    d: "M9.8 5.2Q12.4 4.5 15 5.6",
                });
                /** @type {__VLS_StyleScopedClasses['flag__shine']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                    ...{ class: "flag__knob" },
                    cx: "7.65",
                    cy: "3",
                    r: "1.4",
                });
                /** @type {__VLS_StyleScopedClasses['flag__knob']} */ ;
                if (c.classes['cell--wrong']) {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                        ...{ class: "flag__cross" },
                        d: "M4 4l16 16M20 4L4 20",
                    });
                    /** @type {__VLS_StyleScopedClasses['flag__cross']} */ ;
                }
            }
            else if (c.icon === 'mine') {
                __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
                    ...{ class: "cell__icon" },
                    viewBox: "0 0 24 24",
                    'aria-hidden': "true",
                });
                /** @type {__VLS_StyleScopedClasses['cell__icon']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
                    ...{ class: "mine__spikes" },
                });
                /** @type {__VLS_StyleScopedClasses['mine__spikes']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
                    d: "M12 2.6v4M12 17.4v4M2.6 12h4M17.4 12h4M5.4 5.4l2.8 2.8M15.8 15.8l2.8 2.8M18.6 5.4l-2.8 2.8M8.2 15.8l-2.8 2.8",
                });
                __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                    ...{ class: "mine__body" },
                    cx: "12",
                    cy: "12",
                    r: "6.6",
                    fill: (`url(#${grad.value.bomb})`),
                });
                /** @type {__VLS_StyleScopedClasses['mine__body']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
                    ...{ class: "mine__shine" },
                    cx: "9.8",
                    cy: "9.4",
                    rx: "2.2",
                    ry: "1.4",
                    transform: "rotate(-35 9.8 9.4)",
                });
                /** @type {__VLS_StyleScopedClasses['mine__shine']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
                    ...{ class: "mine__light" },
                    cx: "14.2",
                    cy: "14.2",
                    r: "1.3",
                });
                /** @type {__VLS_StyleScopedClasses['mine__light']} */ ;
            }
            // @ts-ignore
            [cursor, cursor, disabled, solved, width, width, width, width, height, height, height, idPrefix, idPrefix, t, grad, grad, grad, grad, grad, grad, view,];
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
