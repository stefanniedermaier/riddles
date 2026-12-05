/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import SegmentedControl from '@/components/SegmentedControl.vue';
import ToggleRow from '@/components/ToggleRow.vue';
import { t } from '@/core/i18n';
import { aimLineOptions, chosenAimLine, chosenControls, chosenSpeed, controlsOptions, speedOptions } from './options';
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
void {};
const __VLS_dotValueBindings = () => ({
    bubblesSettings: {},
});
const __VLS_template = () => {
    const { bubblesSettings } = __VLS_dotValueBindings();
    void {};
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "bubbles-settings" },
    });
    /** @type {__VLS_StyleScopedClasses['bubbles-settings']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "field__label" },
    });
    /** @type {__VLS_StyleScopedClasses['field__label']} */ ;
    (__VLS_unwrap(t, {})[0]('bubbles.settings.controls'));
    const __VLS_0 = SegmentedControl;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        modelValue: (__VLS_unwrap(chosenControls, {})[0]),
        // @ts-ignore
        options: (__VLS_unwrap(controlsOptions, {})[0]),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('bubbles.settings.controls')),
    }));
    const __VLS_2 = __VLS_1({
        modelValue: (__VLS_unwrap(chosenControls, {})[0]),
        options: (__VLS_unwrap(controlsOptions, {})[0]),
        label: (__VLS_unwrap(t, {})[0]('bubbles.settings.controls')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "field__detail" },
    });
    /** @type {__VLS_StyleScopedClasses['field__detail']} */ ;
    (__VLS_unwrap(t, {})[0](`bubbles.controlsDetail.${__VLS_unwrap(chosenControls, {})[0]}`));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "field__label" },
    });
    /** @type {__VLS_StyleScopedClasses['field__label']} */ ;
    (__VLS_unwrap(t, {})[0]('bubbles.settings.aimLine'));
    const __VLS_5 = SegmentedControl;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        modelValue: (__VLS_unwrap(chosenAimLine, {})[0]),
        // @ts-ignore
        options: (__VLS_unwrap(aimLineOptions, {})[0]),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('bubbles.settings.aimLine')),
    }));
    const __VLS_7 = __VLS_6({
        modelValue: (__VLS_unwrap(chosenAimLine, {})[0]),
        options: (__VLS_unwrap(aimLineOptions, {})[0]),
        label: (__VLS_unwrap(t, {})[0]('bubbles.settings.aimLine')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    const __VLS_10 = ToggleRow;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        modelValue: (bubblesSettings.value.symbols),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('bubbles.settings.symbols')),
        // @ts-ignore
        description: (__VLS_unwrap(t, {})[0]('bubbles.settings.symbolsDetail')),
    }));
    const __VLS_12 = __VLS_11({
        modelValue: (bubblesSettings.value.symbols),
        label: (__VLS_unwrap(t, {})[0]('bubbles.settings.symbols')),
        description: (__VLS_unwrap(t, {})[0]('bubbles.settings.symbolsDetail')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "field__label" },
    });
    /** @type {__VLS_StyleScopedClasses['field__label']} */ ;
    (__VLS_unwrap(t, {})[0]('bubbles.settings.speed'));
    const __VLS_15 = SegmentedControl;
    // @ts-ignore
    const __VLS_16 = __VLS_asFunctionalComponent1(__VLS_15, new {}({
        // @ts-ignore
        modelValue: (__VLS_unwrap(chosenSpeed, {})[0]),
        // @ts-ignore
        options: (__VLS_unwrap(speedOptions, {})[0]),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('bubbles.settings.speed')),
    }));
    const __VLS_17 = __VLS_16({
        modelValue: (__VLS_unwrap(chosenSpeed, {})[0]),
        options: (__VLS_unwrap(speedOptions, {})[0]),
        label: (__VLS_unwrap(t, {})[0]('bubbles.settings.speed')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_16));
    // @ts-ignore
    [t, t, t, t, t, t, t, t, t, chosenControls, chosenControls, controlsOptions, chosenAimLine, aimLineOptions, bubblesSettings, chosenSpeed, speedOptions,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
