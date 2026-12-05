/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed } from 'vue';
import { cellsOf } from './logic/engine';
import { shapeSize } from './logic/pieces';
import { blockColor } from './palette';
const { defineProps, } = {};
const props = defineProps();
const size = computed(() => shapeSize(cellsOf(props.piece)));
const __VLS_ctx = {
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
const __VLS_dotValueBindings = () => ({
    size: {},
});
const __VLS_template = () => {
    const { size } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['block-piece']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "block-piece" },
        ...{ style: ({
                width: `${size.value.cols * __VLS_ctx.cell}px`,
                height: `${size.value.rows * __VLS_ctx.cell}px`,
                '--block': __VLS_unwrap(blockColor, {})[0](__VLS_ctx.piece.color),
            }) },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['block-piece']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(cellsOf, {})[0](__VLS_ctx.piece)));
    for (const [[r, c], i] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
            key: (i),
            ...{ class: "bk-block" },
            ...{ style: ({ left: `${c * __VLS_ctx.cell}px`, top: `${r * __VLS_ctx.cell}px`, width: `${__VLS_ctx.cell}px`, height: `${__VLS_ctx.cell}px` }) },
        });
        /** @type {__VLS_StyleScopedClasses['bk-block']} */ ;
        // @ts-ignore
        [size, size, cell, cell, cell, cell, cell, cell, blockColor, piece, piece, cellsOf,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
