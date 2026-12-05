/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import AppIcon from './AppIcon.vue';
const { defineProps, withDefaults, } = {};
const __VLS_props = withDefaults(defineProps(), { variant: 'secondary', icon: undefined, block: false, disabled: false, type: 'button', label: undefined });
const __VLS_defaults = { variant: 'secondary', icon: undefined, block: false, disabled: false, type: 'button', label: undefined };
void __VLS_defaults;
const __VLS_ctx = {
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
    /** @type {__VLS_StyleScopedClasses['app-btn']} */ ;
    /** @type {__VLS_StyleScopedClasses['app-btn--primary']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        type: (__VLS_ctx.type),
        ...{ class: "app-btn" },
        ...{ class: ([`app-btn--${__VLS_ctx.variant}`, { 'app-btn--block': __VLS_ctx.block }]) },
        disabled: (__VLS_ctx.disabled),
        'aria-label': (__VLS_ctx.label),
        title: (__VLS_ctx.label),
    });
    /** @type {__VLS_StyleScopedClasses['app-btn']} */ ;
    /** @type {__VLS_StyleScopedClasses['app-btn--block']} */ ;
    if (__VLS_ctx.icon) {
        const __VLS_0 = AppIcon;
        // @ts-ignore
        const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
            // @ts-ignore
            name: (__VLS_ctx.icon),
            // @ts-ignore
            size: (20),
        }));
        const __VLS_2 = __VLS_1({
            name: (__VLS_ctx.icon),
            size: (20),
        }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    }
    if (__VLS_ctx.$slots.default) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "app-btn__label" },
        });
        /** @type {__VLS_StyleScopedClasses['app-btn__label']} */ ;
        var __VLS_5 = {};
    }
    var __VLS_6 = __VLS_5;
    // @ts-ignore
    [type, variant, block, disabled, label, label, icon, icon, $slots,];
    return {
        __VLS_Slots: {},
    };
};
void [__VLS_template, {}];
const __VLS_base = (await import('vue')).defineComponent({
    __typeProps: {},
    props: {},
});
const __VLS_export = {};
export default {};
