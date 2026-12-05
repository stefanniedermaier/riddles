/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import SegmentedControl from '@/components/SegmentedControl.vue';
import { t } from '@/core/i18n';
import { chosenSpeed, speedOptions } from './speeds';
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
const __VLS_template = () => {
    void {};
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "flyer-settings" },
    });
    /** @type {__VLS_StyleScopedClasses['flyer-settings']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "field__label" },
    });
    /** @type {__VLS_StyleScopedClasses['field__label']} */ ;
    (__VLS_unwrap(t, {})[0]('caveflyer.settings.speed'));
    const __VLS_0 = SegmentedControl;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        modelValue: (__VLS_unwrap(chosenSpeed, {})[0]),
        // @ts-ignore
        options: (__VLS_unwrap(speedOptions, {})[0]),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('caveflyer.settings.speed')),
    }));
    const __VLS_2 = __VLS_1({
        modelValue: (__VLS_unwrap(chosenSpeed, {})[0]),
        options: (__VLS_unwrap(speedOptions, {})[0]),
        label: (__VLS_unwrap(t, {})[0]('caveflyer.settings.speed')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    // @ts-ignore
    [t, t, chosenSpeed, speedOptions,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
