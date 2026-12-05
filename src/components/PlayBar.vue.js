/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppButton from '@/components/AppButton.vue';
import AppDialog from '@/components/AppDialog.vue';
import AppIcon from '@/components/AppIcon.vue';
import { formatDuration } from '@/core/format';
import { t } from '@/core/i18n';
const { defineProps, defineModel, } = {};
const __VLS_props = defineProps();
const router = useRouter();
const rulesOpen = defineModel('rulesOpen', { default: (__VLS_asDefaultFactory(false, () => __VLS_props)) });
const __VLS_defaultModels = {
    'rulesOpen': __VLS_asDefaultFactory(false, () => __VLS_props),
};
void __VLS_defaultModels;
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
const __VLS_dotValueBindings = () => ({
    rulesOpen: {},
    router: {},
});
const __VLS_template = () => {
    const { rulesOpen, router } = __VLS_dotValueBindings();
    void {};
    const __VLS_0 = AppBar || AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_ctx.title),
        // @ts-ignore
        backTo: (__VLS_ctx.backTo),
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_ctx.title),
        backTo: (__VLS_ctx.backTo),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    {
        const { actions: __VLS_6 } = __VLS_nonNull(__VLS_3.slots);
        var __VLS_7 = {};
        if (__VLS_ctx.elapsedMs !== null) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "timer tabular" },
                'aria-label': (__VLS_unwrap(t, {})[0]('common.time')),
            });
            /** @type {__VLS_StyleScopedClasses['timer']} */ ;
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            const __VLS_9 = AppIcon;
            // @ts-ignore
            const __VLS_10 = __VLS_asFunctionalComponent1(__VLS_9, new {}({
                // @ts-ignore
                name: "clock",
                // @ts-ignore
                size: (18),
            }));
            const __VLS_11 = __VLS_10({
                name: "clock",
                size: (18),
            }, ...__VLS_functionalComponentArgsRest(__VLS_10));
            (__VLS_unwrap(formatDuration, {})[0](__VLS_ctx.elapsedMs));
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    void $event;
                    return (rulesOpen.value = true);
                    // @ts-ignore
                    [title, backTo, elapsedMs, elapsedMs, t, formatDuration, rulesOpen,];
                } },
            type: "button",
            ...{ class: "icon-btn" },
            'aria-label': (__VLS_ctx.rulesLabel),
        });
        /** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
        const __VLS_14 = AppIcon;
        // @ts-ignore
        const __VLS_15 = __VLS_asFunctionalComponent1(__VLS_14, new {}({
            // @ts-ignore
            name: "info",
        }));
        const __VLS_16 = __VLS_15({
            name: "info",
        }, ...__VLS_functionalComponentArgsRest(__VLS_15));
        // @ts-ignore
        [rulesLabel,];
    }
    // @ts-ignore
    [];
    const __VLS_19 = AppDialog || AppDialog;
    // @ts-ignore
    const __VLS_20 = __VLS_asFunctionalComponent1(__VLS_19, new {}({
        // @ts-ignore
        ...{ 'onClose': {} },
        // @ts-ignore
        open: (rulesOpen.value),
        // @ts-ignore
        title: (__VLS_ctx.rulesTitle),
    }));
    const __VLS_21 = __VLS_20({
        ...{ 'onClose': {} },
        open: (rulesOpen.value),
        title: (__VLS_ctx.rulesTitle),
    }, ...__VLS_functionalComponentArgsRest(__VLS_20));
    let __VLS_24;
    const __VLS_25 = {
        /** @type {typeof __VLS_24.close} */
        onClose: (...[$event]) => {
            void $event;
            return (rulesOpen.value = false);
            // @ts-ignore
            [rulesOpen, rulesOpen, rulesTitle,];
        },
    };
    void __VLS_25;
    var __VLS_22;
    var __VLS_23;
    const { default: __VLS_26 } = __VLS_nonNull(__VLS_22.slots);
    var __VLS_27 = {};
    if (__VLS_ctx.tutorial) {
        {
            const { actions: __VLS_29 } = __VLS_nonNull(__VLS_22.slots);
            const __VLS_30 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_31 = __VLS_asFunctionalComponent1(__VLS_30, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                icon: "play",
                // @ts-ignore
                block: true,
            }));
            const __VLS_32 = __VLS_31({
                ...{ 'onClick': {} },
                icon: "play",
                block: true,
            }, ...__VLS_functionalComponentArgsRest(__VLS_31));
            let __VLS_35;
            const __VLS_36 = {
                /** @type {typeof __VLS_35.click} */
                onClick: (...[$event]) => {
                    void $event;
                    if (!(__VLS_ctx.tutorial))
                        throw 0;
                    return (router.value.push(__VLS_ctx.tutorial));
                    // @ts-ignore
                    [tutorial, tutorial, router,];
                },
            };
            void __VLS_36;
            var __VLS_33;
            var __VLS_34;
            const { default: __VLS_37 } = __VLS_nonNull(__VLS_33.slots);
            (__VLS_unwrap(t, {})[0]('common.tutorial.start'));
            // @ts-ignore
            [t,];
            // @ts-ignore
            [];
        }
    }
    // @ts-ignore
    [];
    var __VLS_8 = __VLS_7, __VLS_28 = __VLS_27;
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
    props: {},
});
const __VLS_export = {};
export default {};
