/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppButton from '@/components/AppButton.vue';
import AppDialog from '@/components/AppDialog.vue';
import AppIcon from '@/components/AppIcon.vue';
import { t } from '@/core/i18n';
const { defineProps, defineEmits, withDefaults, defineModel, defineOptions, } = {};
/**
 * App bar of an arcade game's play view: the title (game and mode), back to the lobby, a
 * rules button that opens the rules (default slot) in a dialog – with the game's tutorial – and
 * the pause button.
 * Attributes (e.g. a class) go to the bar.
 */
defineOptions({ inheritAttrs: false });
const __VLS_props = withDefaults(defineProps(), { canPause: true, pauseDisabled: false, tutorial: undefined });
const router = useRouter();
const emit = defineEmits();
const rulesOpen = defineModel('rulesOpen', { default: (__VLS_asDefaultFactory(false, () => __VLS_props)) });
const __VLS_defaultModels = {
    'rulesOpen': __VLS_asDefaultFactory(false, () => __VLS_props),
};
void __VLS_defaultModels;
let __VLS_modelEmit;
const __VLS_defaults = { canPause: true, pauseDisabled: false, tutorial: undefined };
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
    (__VLS_ctx.$attrs);
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    {
        const { actions: __VLS_6 } = __VLS_nonNull(__VLS_3.slots);
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    void $event;
                    return (rulesOpen.value = true);
                    // @ts-ignore
                    [title, backTo, $attrs, rulesOpen,];
                } },
            type: "button",
            ...{ class: "icon-btn" },
            'aria-label': (__VLS_unwrap(t, {})[0]('common.rules')),
        });
        /** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
        const __VLS_7 = AppIcon;
        // @ts-ignore
        const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new {}({
            // @ts-ignore
            name: "info",
        }));
        const __VLS_9 = __VLS_8({
            name: "info",
        }, ...__VLS_functionalComponentArgsRest(__VLS_8));
        if (__VLS_ctx.canPause) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (...[$event]) => {
                        void $event;
                        if (!(__VLS_ctx.canPause))
                            throw 0;
                        return (__VLS_unwrap(emit, {})[0]('pause'));
                        // @ts-ignore
                        [t, canPause, emit,];
                    } },
                type: "button",
                ...{ class: "icon-btn" },
                'aria-label': (__VLS_unwrap(t, {})[0]('common.pause')),
                disabled: (__VLS_ctx.pauseDisabled),
            });
            /** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
            const __VLS_12 = AppIcon;
            // @ts-ignore
            const __VLS_13 = __VLS_asFunctionalComponent1(__VLS_12, new {}({
                // @ts-ignore
                name: "pause",
            }));
            const __VLS_14 = __VLS_13({
                name: "pause",
            }, ...__VLS_functionalComponentArgsRest(__VLS_13));
        }
        // @ts-ignore
        [t, pauseDisabled,];
    }
    // @ts-ignore
    [];
    const __VLS_17 = AppDialog || AppDialog;
    // @ts-ignore
    const __VLS_18 = __VLS_asFunctionalComponent1(__VLS_17, new {}({
        // @ts-ignore
        ...{ 'onClose': {} },
        // @ts-ignore
        open: (rulesOpen.value),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.arcade.howToPlay')),
    }));
    const __VLS_19 = __VLS_18({
        ...{ 'onClose': {} },
        open: (rulesOpen.value),
        title: (__VLS_unwrap(t, {})[0]('common.arcade.howToPlay')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_18));
    let __VLS_22;
    const __VLS_23 = {
        /** @type {typeof __VLS_22.close} */
        onClose: (...[$event]) => {
            void $event;
            return (rulesOpen.value = false);
            // @ts-ignore
            [rulesOpen, rulesOpen, t,];
        },
    };
    void __VLS_23;
    var __VLS_20;
    var __VLS_21;
    const { default: __VLS_24 } = __VLS_nonNull(__VLS_20.slots);
    var __VLS_25 = {};
    if (__VLS_ctx.tutorial) {
        {
            const { actions: __VLS_27 } = __VLS_nonNull(__VLS_20.slots);
            const __VLS_28 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_29 = __VLS_asFunctionalComponent1(__VLS_28, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                icon: "play",
                // @ts-ignore
                block: true,
            }));
            const __VLS_30 = __VLS_29({
                ...{ 'onClick': {} },
                icon: "play",
                block: true,
            }, ...__VLS_functionalComponentArgsRest(__VLS_29));
            let __VLS_33;
            const __VLS_34 = {
                /** @type {typeof __VLS_33.click} */
                onClick: (...[$event]) => {
                    void $event;
                    if (!(__VLS_ctx.tutorial))
                        throw 0;
                    return (router.value.push(__VLS_ctx.tutorial));
                    // @ts-ignore
                    [tutorial, tutorial, router,];
                },
            };
            void __VLS_34;
            var __VLS_31;
            var __VLS_32;
            const { default: __VLS_35 } = __VLS_nonNull(__VLS_31.slots);
            (__VLS_unwrap(t, {})[0]('common.tutorial.start'));
            // @ts-ignore
            [t,];
            // @ts-ignore
            [];
        }
    }
    // @ts-ignore
    [];
    var __VLS_26 = __VLS_25;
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
