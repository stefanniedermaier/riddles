/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { useId } from 'vue';
const { defineProps, defineModel, defineOptions, } = {};
/**
 * Material 3 switch (square, design guide): a native checkbox with `role="switch"` over a
 * drawn track. It is named either by a `<label for="id">` around it (`ToggleRow`) or by
 * `label` (its `aria-label`). Other attributes such as `disabled` go to the input.
 */
defineOptions({ inheritAttrs: false });
const props = defineProps();
const model = defineModel({ required: true });
const fallbackId = useId();
let __VLS_modelEmit;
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
    /** @type {__VLS_StyleScopedClasses['switch__input']} */ ;
    /** @type {__VLS_StyleScopedClasses['switch__track']} */ ;
    /** @type {__VLS_StyleScopedClasses['switch__input']} */ ;
    /** @type {__VLS_StyleScopedClasses['switch__track']} */ ;
    /** @type {__VLS_StyleScopedClasses['switch__input']} */ ;
    /** @type {__VLS_StyleScopedClasses['switch__track']} */ ;
    /** @type {__VLS_StyleScopedClasses['switch__input']} */ ;
    /** @type {__VLS_StyleScopedClasses['switch__track']} */ ;
    /** @type {__VLS_StyleScopedClasses['switch__input']} */ ;
    /** @type {__VLS_StyleScopedClasses['switch__track']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "switch" },
    });
    /** @type {__VLS_StyleScopedClasses['switch']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.input)({
        id: (props.id ?? __VLS_unwrap(fallbackId, {})[0]),
        type: "checkbox",
        role: "switch",
        ...{ class: "switch__input" },
        'aria-label': (props.label),
    });
    (__VLS_ctx.$attrs);
    (__VLS_unwrap(model, {})[0]);
    /** @type {__VLS_StyleScopedClasses['switch__input']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
        ...{ class: "switch__track" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['switch__track']} */ ;
    // @ts-ignore
    [fallbackId, $attrs, model,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
});
export default {};
