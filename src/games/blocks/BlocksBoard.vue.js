/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref } from 'vue';
import { t } from '@/core/i18n';
import { SIZE } from './logic/engine';
import { blockColor } from './palette';
const { defineProps, defineEmits, defineExpose, } = {};
const props = defineProps();
const emit = defineEmits();
const root = ref(null);
const __VLS_exposed = { root };
defineExpose(__VLS_exposed);
const ghostCells = computed(() => new Set(props.ghost?.cells ?? []));
const cells = computed(() => Array.from({ length: SIZE * SIZE }, (_, cell) => cell));
function onPointerUp(event) {
    const rect = root.value?.getBoundingClientRect();
    if (!rect || rect.width === 0)
        return;
    const col = Math.floor(((event.clientX - rect.left) / rect.width) * SIZE);
    const row = Math.floor(((event.clientY - rect.top) / rect.height) * SIZE);
    if (row < 0 || row >= SIZE || col < 0 || col >= SIZE)
        return;
    emit('tap', row * SIZE + col);
}
const pos = (cell) => ({
    left: `${((cell % SIZE) / SIZE) * 100}%`,
    top: `${(Math.floor(cell / SIZE) / SIZE) * 100}%`,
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
const __VLS_dotValueBindings = () => ({
    ghostCells: {},
});
const __VLS_template = () => {
    const { ghostCells } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['blocks-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['slot']} */ ;
    /** @type {__VLS_StyleScopedClasses['slot--completing']} */ ;
    /** @type {__VLS_StyleScopedClasses['blocks-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['slot__block']} */ ;
    /** @type {__VLS_StyleScopedClasses['slot__block--placed']} */ ;
    /** @type {__VLS_StyleScopedClasses['clearing']} */ ;
    /** @type {__VLS_StyleScopedClasses['slot__block--placed']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ onPointerup: (onPointerUp) },
        ...{ onKeydown: (...[$event]) => {
                void $event;
                return (__VLS_unwrap(emit, {})[0]('keydown', $event));
                // @ts-ignore
                [emit,];
            } },
        ref: "root",
        ...{ class: "blocks-board no-select" },
        role: "application",
        tabindex: "0",
        'aria-label': (__VLS_unwrap(t, {})[0]('blocks.play.board')),
    });
    /** @type {__VLS_StyleScopedClasses['blocks-board']} */ ;
    /** @type {__VLS_StyleScopedClasses['no-select']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(cells, {})[0]));
    for (const [cell] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (cell),
            ...{ class: "slot" },
            ...{ class: ({
                    'slot--completing': __VLS_ctx.completing?.has(cell),
                    'slot--cursor': __VLS_ctx.cursor === cell,
                }) },
            ...{ style: (__VLS_unwrap(pos, {})[0](cell)) },
        });
        /** @type {__VLS_StyleScopedClasses['slot']} */ ;
        /** @type {__VLS_StyleScopedClasses['slot--completing']} */ ;
        /** @type {__VLS_StyleScopedClasses['slot--cursor']} */ ;
        if (__VLS_ctx.board[cell]) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                ...{ class: "bk-block slot__block" },
                ...{ class: ({ 'slot__block--placed': __VLS_ctx.placed?.has(cell) }) },
                ...{ style: ({ '--block': __VLS_unwrap(blockColor, {})[0](__VLS_ctx.board[cell]) }) },
            });
            /** @type {__VLS_StyleScopedClasses['bk-block']} */ ;
            /** @type {__VLS_StyleScopedClasses['slot__block']} */ ;
            /** @type {__VLS_StyleScopedClasses['slot__block--placed']} */ ;
        }
        else if (ghostCells.value.has(cell)) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                ...{ class: "bk-block slot__block slot__block--ghost" },
                ...{ style: ({ '--block': __VLS_unwrap(blockColor, {})[0](__VLS_ctx.ghost.color) }) },
            });
            /** @type {__VLS_StyleScopedClasses['bk-block']} */ ;
            /** @type {__VLS_StyleScopedClasses['slot__block']} */ ;
            /** @type {__VLS_StyleScopedClasses['slot__block--ghost']} */ ;
        }
        if (__VLS_ctx.marks?.includes(cell)) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                ...{ class: "slot__mark" },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['slot__mark']} */ ;
        }
        // @ts-ignore
        [t, cells, completing, cursor, pos, board, board, placed, blockColor, blockColor, ghostCells, ghost, marks,];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        key: (__VLS_ctx.clearKey),
        ...{ class: "clearing" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['clearing']} */ ;
    const __VLS_1 = __VLS_tryAsConstant((__VLS_ctx.clearing));
    for (const [block] of __VLS_vFor(__VLS_nonNull(__VLS_1))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
            key: (block.cell),
            ...{ class: "bk-block clearing__block" },
            ...{ style: ({ ...__VLS_unwrap(pos, {})[0](block.cell), '--block': __VLS_unwrap(blockColor, {})[0](block.color), animationDelay: `${block.delay}ms` }) },
        });
        /** @type {__VLS_StyleScopedClasses['bk-block']} */ ;
        /** @type {__VLS_StyleScopedClasses['clearing__block']} */ ;
        // @ts-ignore
        [pos, blockColor, clearKey, clearing,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    setup: () => __VLS_exposed,
    __typeEmits: {},
    __typeProps: {},
});
export default {};
