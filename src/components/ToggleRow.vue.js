/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
/**
 * A settings row: label (and optional description) with a switch; the whole row toggles `v-model`.
 */
import { useId } from 'vue';
import SwitchControl from './SwitchControl.vue';
const { defineProps, defineModel, } = {};
const __VLS_props = defineProps();
const model = defineModel({ required: true });
const id = useId();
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
    /** @type {__VLS_StyleScopedClasses['toggle-row']} */ ;
    /** @type {__VLS_StyleScopedClasses['toggle-row']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.label, __VLS_intrinsics.label)({
        ...{ class: "toggle-row" },
        for: (__VLS_unwrap(id, {})[0]),
    });
    /** @type {__VLS_StyleScopedClasses['toggle-row']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "toggle-row__text" },
    });
    /** @type {__VLS_StyleScopedClasses['toggle-row__text']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "toggle-row__label" },
    });
    /** @type {__VLS_StyleScopedClasses['toggle-row__label']} */ ;
    (__VLS_ctx.label);
    if (__VLS_ctx.description) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "toggle-row__desc" },
        });
        /** @type {__VLS_StyleScopedClasses['toggle-row__desc']} */ ;
        (__VLS_ctx.description);
    }
    const __VLS_0 = SwitchControl;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        id: (__VLS_unwrap(id, {})[0]),
        // @ts-ignore
        modelValue: (__VLS_unwrap(model, {})[0]),
    }));
    const __VLS_2 = __VLS_1({
        id: (__VLS_unwrap(id, {})[0]),
        modelValue: (__VLS_unwrap(model, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    // @ts-ignore
    [id, id, label, description, description, model,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
});
export default {};
