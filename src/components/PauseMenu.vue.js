/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import AppButton from '@/components/AppButton.vue';
import AppDialog from '@/components/AppDialog.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import { t } from '@/core/i18n';
const { defineProps, defineEmits, defineModel, } = {};
const props = defineProps();
const emit = defineEmits();
const open = defineModel('open', { required: true });
const confirm = defineModel('confirm', { default: (__VLS_asDefaultFactory(false, () => props)) });
function resume() {
    open.value = false;
    emit('resume');
}
const label = () => props.newLabel ?? t('common.newGame');
const __VLS_defaultModels = {
    'confirm': __VLS_asDefaultFactory(false, () => props),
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
const __VLS_dotValueBindings = () => ({
    confirm: {},
});
const __VLS_template = () => {
    const { confirm } = __VLS_dotValueBindings();
    void {};
    const __VLS_0 = AppDialog || AppDialog;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        ...{ 'onClose': {} },
        // @ts-ignore
        open: (__VLS_unwrap(open, {})[0]),
        // @ts-ignore
        title: (__VLS_ctx.title ?? __VLS_unwrap(t, {})[0]('common.arcade.paused')),
    }));
    const __VLS_2 = __VLS_1({
        ...{ 'onClose': {} },
        open: (__VLS_unwrap(open, {})[0]),
        title: (__VLS_ctx.title ?? __VLS_unwrap(t, {})[0]('common.arcade.paused')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    let __VLS_5;
    const __VLS_6 = {
        /** @type {typeof __VLS_5.close} */
        onClose: (resume),
    };
    void __VLS_6;
    var __VLS_3;
    var __VLS_4;
    const { default: __VLS_7 } = __VLS_nonNull(__VLS_3.slots);
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "menu" },
    });
    /** @type {__VLS_StyleScopedClasses['menu']} */ ;
    const __VLS_8 = AppButton || AppButton;
    // @ts-ignore
    const __VLS_9 = __VLS_asFunctionalComponent1(__VLS_8, new {}({
        // @ts-ignore
        ...{ 'onClick': {} },
        // @ts-ignore
        variant: "primary",
        // @ts-ignore
        icon: "play",
        // @ts-ignore
        block: true,
    }));
    const __VLS_10 = __VLS_9({
        ...{ 'onClick': {} },
        variant: "primary",
        icon: "play",
        block: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_9));
    let __VLS_13;
    const __VLS_14 = {
        /** @type {typeof __VLS_13.click} */
        onClick: (resume),
    };
    void __VLS_14;
    var __VLS_11;
    var __VLS_12;
    const { default: __VLS_15 } = __VLS_nonNull(__VLS_11.slots);
    (__VLS_unwrap(t, {})[0]('common.resume'));
    // @ts-ignore
    [open, title, t, t,];
    var __VLS_16 = {};
    const __VLS_18 = AppButton || AppButton;
    // @ts-ignore
    const __VLS_19 = __VLS_asFunctionalComponent1(__VLS_18, new {}({
        // @ts-ignore
        ...{ 'onClick': {} },
        // @ts-ignore
        icon: (__VLS_ctx.newIcon ?? 'restart'),
        // @ts-ignore
        block: true,
    }));
    const __VLS_20 = __VLS_19({
        ...{ 'onClick': {} },
        icon: (__VLS_ctx.newIcon ?? 'restart'),
        block: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_19));
    let __VLS_23;
    const __VLS_24 = {
        /** @type {typeof __VLS_23.click} */
        onClick: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(emit, {})[0]('new'));
            // @ts-ignore
            [newIcon, emit,];
        },
    };
    void __VLS_24;
    var __VLS_21;
    var __VLS_22;
    const { default: __VLS_25 } = __VLS_nonNull(__VLS_21.slots);
    (__VLS_unwrap(label, {})[0]());
    // @ts-ignore
    [label,];
    var __VLS_26 = {};
    const __VLS_28 = AppButton || AppButton;
    // @ts-ignore
    const __VLS_29 = __VLS_asFunctionalComponent1(__VLS_28, new {}({
        // @ts-ignore
        ...{ 'onClick': {} },
        // @ts-ignore
        variant: "ghost",
        // @ts-ignore
        icon: "back",
        // @ts-ignore
        block: true,
    }));
    const __VLS_30 = __VLS_29({
        ...{ 'onClick': {} },
        variant: "ghost",
        icon: "back",
        block: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_29));
    let __VLS_33;
    const __VLS_34 = {
        /** @type {typeof __VLS_33.click} */
        onClick: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(emit, {})[0]('quit'));
            // @ts-ignore
            [emit,];
        },
    };
    void __VLS_34;
    var __VLS_31;
    var __VLS_32;
    const { default: __VLS_35 } = __VLS_nonNull(__VLS_31.slots);
    (__VLS_ctx.quitLabel ?? __VLS_unwrap(t, {})[0]('common.arcade.backToMenu'));
    // @ts-ignore
    [t, quitLabel,];
    // @ts-ignore
    [];
    if (__VLS_ctx.confirmMessage) {
        const __VLS_36 = ConfirmDialog;
        // @ts-ignore
        const __VLS_37 = __VLS_asFunctionalComponent1(__VLS_36, new {}({
            // @ts-ignore
            ...{ 'onConfirm': {} },
            // @ts-ignore
            ...{ 'onCancel': {} },
            // @ts-ignore
            open: (confirm.value),
            // @ts-ignore
            message: (__VLS_ctx.confirmMessage),
            // @ts-ignore
            confirmLabel: (__VLS_unwrap(label, {})[0]()),
        }));
        const __VLS_38 = __VLS_37({
            ...{ 'onConfirm': {} },
            ...{ 'onCancel': {} },
            open: (confirm.value),
            message: (__VLS_ctx.confirmMessage),
            confirmLabel: (__VLS_unwrap(label, {})[0]()),
        }, ...__VLS_functionalComponentArgsRest(__VLS_37));
        let __VLS_41;
        const __VLS_42 = {
            /** @type {typeof __VLS_41.confirm} */
            onConfirm: (...[$event]) => {
                void $event;
                if (!(__VLS_ctx.confirmMessage))
                    throw 0;
                return (__VLS_unwrap(emit, {})[0]('confirmed'));
                // @ts-ignore
                [emit, label, confirmMessage, confirmMessage, confirm,];
            },
        };
        void __VLS_42;
        const __VLS_43 = {
            /** @type {typeof __VLS_41.cancel} */
            onCancel: (...[$event]) => {
                void $event;
                if (!(__VLS_ctx.confirmMessage))
                    throw 0;
                return (confirm.value = false);
                // @ts-ignore
                [confirm,];
            },
        };
        void __VLS_43;
        var __VLS_39;
        var __VLS_40;
    }
    var __VLS_17 = __VLS_16, __VLS_27 = __VLS_26;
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
