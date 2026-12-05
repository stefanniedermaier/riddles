/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed } from 'vue';
import { onRovingKey, rovingTabindex } from '@/core/rovingFocus';
import AppIcon from './AppIcon.vue';
const { defineProps, defineSlots, defineModel, } = {};
const __VLS_export = ((__VLS_props, __VLS_ctx, __VLS_exposed, __VLS_setup = (async () => {
    const props = defineProps();
    const __VLS_slots = defineSlots();
    void __VLS_slots;
    const model = defineModel({ required: true });
    const selected = computed(() => props.options.findIndex((option) => option.value === model.value));
    function onKey(event) {
        const target = onRovingKey(event);
        const option = target === null ? undefined : props.options[target];
        if (option)
            model.value = option.value;
    }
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
    void {};
    void {};
    void {};
    void {};
    void {};
    const __VLS_dotValueBindings = () => ({
        model: {},
    });
    const __VLS_template = () => {
        const { model } = __VLS_dotValueBindings();
        void {};
        /** @type {__VLS_StyleScopedClasses['segmented__option']} */ ;
        /** @type {__VLS_StyleScopedClasses['segmented__option']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "segmented" },
            role: "radiogroup",
            'aria-label': (__VLS_ctx.label),
        });
        /** @type {__VLS_StyleScopedClasses['segmented']} */ ;
        const __VLS_0 = __VLS_tryAsConstant((__VLS_ctx.options));
        for (const [option, index] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (...[$event]) => {
                        void $event;
                        return (model.value = option.value);
                        // @ts-ignore
                        [label, options, model,];
                    } },
                ...{ onKeydown: (onKey) },
                key: (option.value),
                type: "button",
                role: "radio",
                ...{ class: "segmented__option" },
                ...{ class: ({ 'segmented__option--active': model.value === option.value }) },
                'aria-checked': (model.value === option.value),
                tabindex: (__VLS_unwrap(rovingTabindex, {})[0](index, __VLS_unwrap(selected, {})[0])),
                lang: (option.lang),
            });
            /** @type {__VLS_StyleScopedClasses['segmented__option']} */ ;
            /** @type {__VLS_StyleScopedClasses['segmented__option--active']} */ ;
            const __VLS_2 = __VLS_asFunctionalSlot(__VLS_slots.icon);
            __VLS_2({
                value: (option.value),
                active: (model.value === option.value),
            });
            if (model.value === option.value) {
                const __VLS_3 = AppIcon;
                // @ts-ignore
                const __VLS_4 = __VLS_asFunctionalComponent1(__VLS_3, new {}({
                    // @ts-ignore
                    name: "check",
                    // @ts-ignore
                    size: (16),
                    // @ts-ignore
                    ...{ class: "segmented__check" },
                }));
                const __VLS_5 = __VLS_4({
                    name: "check",
                    size: (16),
                    ...{ class: "segmented__check" },
                }, ...__VLS_functionalComponentArgsRest(__VLS_4));
                /** @type {__VLS_StyleScopedClasses['segmented__check']} */ ;
            }
            (option.label);
            // @ts-ignore
            [model, model, model, model, rovingTabindex, selected,];
        }
        // @ts-ignore
        [];
        return {};
    };
    void [__VLS_template];
    return {};
})()) => ({}));
export default {};
