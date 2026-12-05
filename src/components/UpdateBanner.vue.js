import { watch } from 'vue';
import { t } from '@/core/i18n';
import { showToast } from '@/core/toast';
import { applyUpdate, initUpdates, offlineReady } from '@/core/update';
import AppButton from './AppButton.vue';
initUpdates();
watch(offlineReady, (ready) => {
    if (ready)
        showToast(t('pwa.offlineReady'));
});
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
void {};
const __VLS_dotValueBindings = () => ({
    updateAvailable: {},
});
const __VLS_template = () => {
    const { updateAvailable } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['update-banner']} */ ;
    let __VLS_0;
    /** @ts-ignore @type { | typeof __VLS_components.Transition | typeof __VLS_components.Transition} */
    Transition;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        name: "banner",
    }));
    const __VLS_2 = __VLS_1({
        name: "banner",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    if (updateAvailable.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "update-banner" },
            role: "status",
        });
        /** @type {__VLS_StyleScopedClasses['update-banner']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        (__VLS_unwrap(t, {})[0]('pwa.updateAvailable'));
        const __VLS_6 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
        }));
        const __VLS_8 = __VLS_7({
            ...{ 'onClick': {} },
            variant: "primary",
        }, ...__VLS_functionalComponentArgsRest(__VLS_7));
        let __VLS_11;
        const __VLS_12 = {
            /** @type {typeof __VLS_11.click} */
            onClick: (__VLS_unwrap(applyUpdate, {})[0]),
        };
        void __VLS_12;
        var __VLS_9;
        var __VLS_10;
        const { default: __VLS_13 } = __VLS_nonNull(__VLS_9.slots);
        (__VLS_unwrap(t, {})[0]('pwa.reload'));
        // @ts-ignore
        [updateAvailable, t, t, applyUpdate,];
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
