/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { t } from '@/core/i18n';
import AppButton from './AppButton.vue';
import AppIcon from './AppIcon.vue';
const { defineProps, defineEmits, } = {};
const __VLS_props = defineProps();
const emit = defineEmits();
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
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "hint card" },
        role: "status",
        'aria-live': "polite",
    });
    /** @type {__VLS_StyleScopedClasses['hint']} */ ;
    /** @type {__VLS_StyleScopedClasses['card']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.header, __VLS_intrinsics.header)({
        ...{ class: "hint__header" },
    });
    /** @type {__VLS_StyleScopedClasses['hint__header']} */ ;
    const __VLS_0 = AppIcon;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        name: "hint",
        // @ts-ignore
        size: (20),
        // @ts-ignore
        ...{ class: "hint__icon" },
    }));
    const __VLS_2 = __VLS_1({
        name: "hint",
        size: (20),
        ...{ class: "hint__icon" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    /** @type {__VLS_StyleScopedClasses['hint__icon']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
        ...{ class: "hint__title" },
    });
    /** @type {__VLS_StyleScopedClasses['hint__title']} */ ;
    (__VLS_ctx.title);
    __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
        ...{ onClick: (...[$event]) => {
                void $event;
                return (__VLS_unwrap(emit, {})[0]('close'));
                // @ts-ignore
                [title, emit,];
            } },
        type: "button",
        ...{ class: "hint__close" },
        'aria-label': (__VLS_unwrap(t, {})[0]('common.close')),
    });
    /** @type {__VLS_StyleScopedClasses['hint__close']} */ ;
    const __VLS_5 = AppIcon;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        name: "close",
        // @ts-ignore
        size: (18),
    }));
    const __VLS_7 = __VLS_6({
        name: "close",
        size: (18),
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "hint__body" },
    });
    /** @type {__VLS_StyleScopedClasses['hint__body']} */ ;
    var __VLS_10 = {};
    if (__VLS_ctx.actionLabel) {
        const __VLS_12 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_13 = __VLS_asFunctionalComponent1(__VLS_12, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            block: true,
        }));
        const __VLS_14 = __VLS_13({
            ...{ 'onClick': {} },
            variant: "primary",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_13));
        let __VLS_17;
        const __VLS_18 = {
            /** @type {typeof __VLS_17.click} */
            onClick: (...[$event]) => {
                void $event;
                if (!(__VLS_ctx.actionLabel))
                    throw 0;
                return (__VLS_unwrap(emit, {})[0]('apply'));
                // @ts-ignore
                [emit, t, actionLabel,];
            },
        };
        void __VLS_18;
        var __VLS_15;
        var __VLS_16;
        const { default: __VLS_19 } = __VLS_nonNull(__VLS_15.slots);
        (__VLS_ctx.actionLabel);
        // @ts-ignore
        [actionLabel,];
    }
    var __VLS_11 = __VLS_10;
    // @ts-ignore
    [];
    return {
        __VLS_Slots: {},
    };
};
void [__VLS_template, {}];
const __VLS_base = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
});
const __VLS_export = {};
export default {};
