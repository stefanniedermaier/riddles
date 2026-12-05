/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { useRouter } from 'vue-router';
import { t } from '@/core/i18n';
import AppButton from './AppButton.vue';
import AppIcon from './AppIcon.vue';
const { defineProps, withDefaults, } = {};
const __VLS_props = withDefaults(defineProps(), { accent: 'var(--color-accent)', tutorial: undefined });
const router = useRouter();
const __VLS_defaults = { accent: 'var(--color-accent)', tutorial: undefined };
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
void {};
const __VLS_dotValueBindings = () => ({
    router: {},
});
const __VLS_template = () => {
    const { router } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['rules-card__summary']} */ ;
    /** @type {__VLS_StyleScopedClasses['rules-card']} */ ;
    /** @type {__VLS_StyleScopedClasses['rules-card__chevron']} */ ;
    /** @type {__VLS_StyleScopedClasses['rules-card']} */ ;
    /** @type {__VLS_StyleScopedClasses['rules-card__body']} */ ;
    /** @type {__VLS_StyleScopedClasses['rules-card']} */ ;
    /** @type {__VLS_StyleScopedClasses['rules-card__body']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.details, __VLS_intrinsics.details)({
        ...{ class: "rules-card card" },
        ...{ style: ({ '--rules-accent': __VLS_ctx.accent }) },
    });
    /** @type {__VLS_StyleScopedClasses['rules-card']} */ ;
    /** @type {__VLS_StyleScopedClasses['card']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.summary, __VLS_intrinsics.summary)({
        ...{ class: "rules-card__summary" },
    });
    /** @type {__VLS_StyleScopedClasses['rules-card__summary']} */ ;
    const __VLS_0 = AppIcon;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        name: "info",
        // @ts-ignore
        size: (20),
        // @ts-ignore
        ...{ class: "rules-card__icon" },
    }));
    const __VLS_2 = __VLS_1({
        name: "info",
        size: (20),
        ...{ class: "rules-card__icon" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    /** @type {__VLS_StyleScopedClasses['rules-card__icon']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules-card__title" },
    });
    /** @type {__VLS_StyleScopedClasses['rules-card__title']} */ ;
    (__VLS_ctx.title);
    const __VLS_5 = AppIcon;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        name: "chevronDown",
        // @ts-ignore
        size: (20),
        // @ts-ignore
        ...{ class: "rules-card__chevron" },
    }));
    const __VLS_7 = __VLS_6({
        name: "chevronDown",
        size: (20),
        ...{ class: "rules-card__chevron" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    /** @type {__VLS_StyleScopedClasses['rules-card__chevron']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "rules-card__body" },
    });
    /** @type {__VLS_StyleScopedClasses['rules-card__body']} */ ;
    if (__VLS_ctx.tutorial) {
        const __VLS_10 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            icon: "play",
            // @ts-ignore
            ...{ class: "rules-card__tutorial" },
        }));
        const __VLS_12 = __VLS_11({
            ...{ 'onClick': {} },
            variant: "primary",
            icon: "play",
            ...{ class: "rules-card__tutorial" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_11));
        let __VLS_15;
        const __VLS_16 = {
            /** @type {typeof __VLS_15.click} */
            onClick: (...[$event]) => {
                void $event;
                if (!(__VLS_ctx.tutorial))
                    throw 0;
                return (router.value.push(__VLS_ctx.tutorial));
                // @ts-ignore
                [accent, title, tutorial, tutorial, router,];
            },
        };
        void __VLS_16;
        /** @type {__VLS_StyleScopedClasses['rules-card__tutorial']} */ ;
        var __VLS_13;
        var __VLS_14;
        const { default: __VLS_17 } = __VLS_nonNull(__VLS_13.slots);
        (__VLS_unwrap(t, {})[0]('common.tutorial.start'));
        // @ts-ignore
        [t,];
    }
    var __VLS_18 = {};
    var __VLS_19 = __VLS_18;
    // @ts-ignore
    [];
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
