/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { t } from '@/core/i18n';
import AppIcon from './AppIcon.vue';
const { defineProps, defineEmits, withDefaults, } = {};
const __VLS_props = withDefaults(defineProps(), {
    detail: undefined,
    label: undefined,
});
const emit = defineEmits();
const __VLS_defaults = {
    detail: undefined,
    label: undefined,
};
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
const __VLS_template = () => {
    void {};
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                void $event;
                return (__VLS_unwrap(emit, {})[0]('click'));
                // @ts-ignore
                [emit,];
            } },
        type: "button",
        ...{ class: "continue" },
    });
    /** @type {__VLS_StyleScopedClasses['continue']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "continue__text" },
    });
    /** @type {__VLS_StyleScopedClasses['continue__text']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "continue__label" },
    });
    /** @type {__VLS_StyleScopedClasses['continue__label']} */ ;
    (__VLS_ctx.label ?? __VLS_unwrap(t, {})[0]('common.continue'));
    if (__VLS_ctx.detail) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "continue__detail tabular" },
        });
        /** @type {__VLS_StyleScopedClasses['continue__detail']} */ ;
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        (__VLS_ctx.detail);
    }
    const __VLS_0 = AppIcon;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        name: "play",
        // @ts-ignore
        size: (26),
        // @ts-ignore
        ...{ class: "continue__play" },
    }));
    const __VLS_2 = __VLS_1({
        name: "play",
        size: (26),
        ...{ class: "continue__play" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    /** @type {__VLS_StyleScopedClasses['continue__play']} */ ;
    // @ts-ignore
    [label, t, detail, detail,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
    props: {},
});
export default {};
