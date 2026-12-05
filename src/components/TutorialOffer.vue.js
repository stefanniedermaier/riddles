/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { gameName, t } from '@/core/i18n';
import AppButton from './AppButton.vue';
import AppDialog from './AppDialog.vue';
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
    const __VLS_0 = AppDialog || AppDialog;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        ...{ 'onClose': {} },
        // @ts-ignore
        open: (__VLS_ctx.open),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.offerTitle', { game: __VLS_unwrap(gameName, {})[0](__VLS_ctx.game) })),
    }));
    const __VLS_2 = __VLS_1({
        ...{ 'onClose': {} },
        open: (__VLS_ctx.open),
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.offerTitle', { game: __VLS_unwrap(gameName, {})[0](__VLS_ctx.game) })),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    let __VLS_5;
    const __VLS_6 = {
        /** @type {typeof __VLS_5.close} */
        onClose: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(emit, {})[0]('skip'));
            // @ts-ignore
            [open, t, gameName, game, emit,];
        },
    };
    void __VLS_6;
    var __VLS_3;
    var __VLS_4;
    const { default: __VLS_7 } = __VLS_nonNull(__VLS_3.slots);
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
    (__VLS_unwrap(t, {})[0]('common.tutorial.offerText'));
    {
        const { actions: __VLS_8 } = __VLS_nonNull(__VLS_3.slots);
        const __VLS_9 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_10 = __VLS_asFunctionalComponent1(__VLS_9, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            icon: "play",
            // @ts-ignore
            block: true,
        }));
        const __VLS_11 = __VLS_10({
            ...{ 'onClick': {} },
            variant: "primary",
            icon: "play",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_10));
        let __VLS_14;
        const __VLS_15 = {
            /** @type {typeof __VLS_14.click} */
            onClick: (...[$event]) => {
                void $event;
                return (__VLS_unwrap(emit, {})[0]('start'));
                // @ts-ignore
                [t, emit,];
            },
        };
        void __VLS_15;
        var __VLS_12;
        var __VLS_13;
        const { default: __VLS_16 } = __VLS_nonNull(__VLS_12.slots);
        (__VLS_unwrap(t, {})[0]('common.tutorial.offerStart'));
        // @ts-ignore
        [t,];
        const __VLS_17 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_18 = __VLS_asFunctionalComponent1(__VLS_17, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "ghost",
            // @ts-ignore
            block: true,
        }));
        const __VLS_19 = __VLS_18({
            ...{ 'onClick': {} },
            variant: "ghost",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_18));
        let __VLS_22;
        const __VLS_23 = {
            /** @type {typeof __VLS_22.click} */
            onClick: (...[$event]) => {
                void $event;
                return (__VLS_unwrap(emit, {})[0]('skip'));
                // @ts-ignore
                [emit,];
            },
        };
        void __VLS_23;
        var __VLS_20;
        var __VLS_21;
        const { default: __VLS_24 } = __VLS_nonNull(__VLS_20.slots);
        (__VLS_unwrap(t, {})[0]('common.tutorial.offerSkip'));
        // @ts-ignore
        [t,];
        // @ts-ignore
        [];
    }
    // @ts-ignore
    [];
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
