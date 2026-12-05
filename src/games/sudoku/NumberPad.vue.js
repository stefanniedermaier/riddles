/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed } from 'vue';
import { t } from '@/core/i18n';
const { defineProps, defineEmits, } = {};
const props = defineProps();
const emit = defineEmits();
const digits = computed(() => Array.from({ length: props.size ?? 9 }, (_, i) => i + 1));
const remaining = (digit) => Math.max(0, (props.size ?? 9) - (props.counts[digit] ?? 0));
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
const __VLS_dotValueBindings = () => ({
    digits: {},
});
const __VLS_template = () => {
    const { digits } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['pad__key']} */ ;
    /** @type {__VLS_StyleScopedClasses['pad__key']} */ ;
    /** @type {__VLS_StyleScopedClasses['pad__key']} */ ;
    /** @type {__VLS_StyleScopedClasses['pad--notes']} */ ;
    /** @type {__VLS_StyleScopedClasses['pad__digit']} */ ;
    /** @type {__VLS_StyleScopedClasses['pad__count']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "pad" },
        ...{ class: ({ 'pad--notes': __VLS_ctx.notesMode }) },
        ...{ style: ({ '--n': digits.value.length }) },
    });
    /** @type {__VLS_StyleScopedClasses['pad']} */ ;
    /** @type {__VLS_StyleScopedClasses['pad--notes']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((digits.value));
    for (const [digit] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    void $event;
                    return (__VLS_unwrap(emit, {})[0]('input', digit));
                    // @ts-ignore
                    [notesMode, digits, digits, emit,];
                } },
            key: (digit),
            type: "button",
            ...{ class: "pad__key" },
            disabled: (__VLS_unwrap(remaining, {})[0](digit) === 0),
            'aria-label': (`${digit}, ${__VLS_unwrap(t, {})[0]('sudoku.play.remaining', { count: __VLS_unwrap(remaining, {})[0](digit) })}`),
        });
        /** @type {__VLS_StyleScopedClasses['pad__key']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "pad__digit" },
        });
        /** @type {__VLS_StyleScopedClasses['pad__digit']} */ ;
        (digit);
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "pad__count tabular" },
            'aria-hidden': "true",
            'data-count': (__VLS_unwrap(remaining, {})[0](digit)),
        });
        /** @type {__VLS_StyleScopedClasses['pad__count']} */ ;
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        // @ts-ignore
        [remaining, remaining, remaining, t,];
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
