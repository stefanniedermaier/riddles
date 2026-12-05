/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { ref } from 'vue';
import { t } from '@/core/i18n';
import { installMode, promptInstall } from '@/core/install';
import { showToast } from '@/core/toast';
import AppButton from './AppButton.vue';
import AppDialog from './AppDialog.vue';
import AppIcon from './AppIcon.vue';
/** Install call-to-action for the home screen; renders nothing once the app is installed. */
const showIosHelp = ref(false);
async function install() {
    if (installMode.value === 'ios') {
        showIosHelp.value = true;
        return;
    }
    if (await promptInstall())
        showToast(t('install.done'));
}
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
void {};
void {};
void {};
void {};
const __VLS_dotValueBindings = () => ({
    installMode: {},
    showIosHelp: {},
});
const __VLS_template = () => {
    const { installMode, showIosHelp } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['steps']} */ ;
    if (installMode.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "install" },
        });
        /** @type {__VLS_StyleScopedClasses['install']} */ ;
        const __VLS_0 = AppIcon;
        // @ts-ignore
        const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
            // @ts-ignore
            name: "download",
            // @ts-ignore
            size: (22),
            // @ts-ignore
            ...{ class: "install__icon" },
        }));
        const __VLS_2 = __VLS_1({
            name: "download",
            size: (22),
            ...{ class: "install__icon" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_1));
        /** @type {__VLS_StyleScopedClasses['install__icon']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "install__hint" },
        });
        /** @type {__VLS_StyleScopedClasses['install__hint']} */ ;
        (__VLS_unwrap(t, {})[0]('install.hint'));
        const __VLS_5 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            ...{ class: "install__button" },
        }));
        const __VLS_7 = __VLS_6({
            ...{ 'onClick': {} },
            variant: "primary",
            ...{ class: "install__button" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_6));
        let __VLS_10;
        const __VLS_11 = {
            /** @type {typeof __VLS_10.click} */
            onClick: (install),
        };
        void __VLS_11;
        /** @type {__VLS_StyleScopedClasses['install__button']} */ ;
        var __VLS_8;
        var __VLS_9;
        const { default: __VLS_12 } = __VLS_nonNull(__VLS_8.slots);
        (__VLS_unwrap(t, {})[0]('install.button'));
        // @ts-ignore
        [installMode, t, t,];
    }
    const __VLS_13 = AppDialog || AppDialog;
    // @ts-ignore
    const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new {}({
        // @ts-ignore
        ...{ 'onClose': {} },
        // @ts-ignore
        open: (showIosHelp.value),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('install.iosTitle')),
    }));
    const __VLS_15 = __VLS_14({
        ...{ 'onClose': {} },
        open: (showIosHelp.value),
        title: (__VLS_unwrap(t, {})[0]('install.iosTitle')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_14));
    let __VLS_18;
    const __VLS_19 = {
        /** @type {typeof __VLS_18.close} */
        onClose: (...[$event]) => {
            void $event;
            return (showIosHelp.value = false);
            // @ts-ignore
            [t, showIosHelp, showIosHelp,];
        },
    };
    void __VLS_19;
    var __VLS_16;
    var __VLS_17;
    const { default: __VLS_20 } = __VLS_nonNull(__VLS_16.slots);
    __VLS_asFunctionalElement1(__VLS_intrinsics.ol, __VLS_intrinsics.ol)({
        ...{ class: "steps" },
    });
    /** @type {__VLS_StyleScopedClasses['steps']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({});
    const __VLS_21 = AppIcon;
    // @ts-ignore
    const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new {}({
        // @ts-ignore
        name: "share",
        // @ts-ignore
        size: (22),
        // @ts-ignore
        ...{ class: "steps__icon" },
    }));
    const __VLS_23 = __VLS_22({
        name: "share",
        size: (22),
        ...{ class: "steps__icon" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_22));
    /** @type {__VLS_StyleScopedClasses['steps__icon']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_unwrap(t, {})[0]('install.iosStep1'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({});
    const __VLS_26 = AppIcon;
    // @ts-ignore
    const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new {}({
        // @ts-ignore
        name: "addSquare",
        // @ts-ignore
        size: (22),
        // @ts-ignore
        ...{ class: "steps__icon" },
    }));
    const __VLS_28 = __VLS_27({
        name: "addSquare",
        size: (22),
        ...{ class: "steps__icon" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_27));
    /** @type {__VLS_StyleScopedClasses['steps__icon']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_unwrap(t, {})[0]('install.iosStep2'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({});
    const __VLS_31 = AppIcon;
    // @ts-ignore
    const __VLS_32 = __VLS_asFunctionalComponent1(__VLS_31, new {}({
        // @ts-ignore
        name: "check",
        // @ts-ignore
        size: (22),
        // @ts-ignore
        ...{ class: "steps__icon" },
    }));
    const __VLS_33 = __VLS_32({
        name: "check",
        size: (22),
        ...{ class: "steps__icon" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_32));
    /** @type {__VLS_StyleScopedClasses['steps__icon']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_unwrap(t, {})[0]('install.iosStep3'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "note" },
    });
    /** @type {__VLS_StyleScopedClasses['note']} */ ;
    (__VLS_unwrap(t, {})[0]('install.iosNote'));
    {
        const { actions: __VLS_36 } = __VLS_nonNull(__VLS_16.slots);
        const __VLS_37 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_38 = __VLS_asFunctionalComponent1(__VLS_37, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            block: true,
        }));
        const __VLS_39 = __VLS_38({
            ...{ 'onClick': {} },
            variant: "primary",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_38));
        let __VLS_42;
        const __VLS_43 = {
            /** @type {typeof __VLS_42.click} */
            onClick: (...[$event]) => {
                void $event;
                return (showIosHelp.value = false);
                // @ts-ignore
                [t, t, t, t, showIosHelp,];
            },
        };
        void __VLS_43;
        var __VLS_40;
        var __VLS_41;
        const { default: __VLS_44 } = __VLS_nonNull(__VLS_40.slots);
        (__VLS_unwrap(t, {})[0]('common.ok'));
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
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
