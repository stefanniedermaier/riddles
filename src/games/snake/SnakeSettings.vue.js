/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import SegmentedControl from '@/components/SegmentedControl.vue';
import ToggleRow from '@/components/ToggleRow.vue';
import { t } from '@/core/i18n';
import { chosenSpeed, speedOptions } from './speeds';
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
void {};
const __VLS_dotValueBindings = () => ({
    snakeSettings: {},
});
const __VLS_template = () => {
    const { snakeSettings } = __VLS_dotValueBindings();
    void {};
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "snake-settings" },
    });
    /** @type {__VLS_StyleScopedClasses['snake-settings']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "field__label" },
    });
    /** @type {__VLS_StyleScopedClasses['field__label']} */ ;
    (__VLS_unwrap(t, {})[0]('snake.settings.speed'));
    const __VLS_0 = SegmentedControl;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        modelValue: (__VLS_unwrap(chosenSpeed, {})[0]),
        // @ts-ignore
        options: (__VLS_unwrap(speedOptions, {})[0]),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('snake.settings.speed')),
    }));
    const __VLS_2 = __VLS_1({
        modelValue: (__VLS_unwrap(chosenSpeed, {})[0]),
        options: (__VLS_unwrap(speedOptions, {})[0]),
        label: (__VLS_unwrap(t, {})[0]('snake.settings.speed')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    const __VLS_5 = ToggleRow;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        modelValue: (snakeSettings.value.pad),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('snake.settings.pad')),
        // @ts-ignore
        description: (__VLS_unwrap(t, {})[0]('snake.settings.padDetail')),
    }));
    const __VLS_7 = __VLS_6({
        modelValue: (snakeSettings.value.pad),
        label: (__VLS_unwrap(t, {})[0]('snake.settings.pad')),
        description: (__VLS_unwrap(t, {})[0]('snake.settings.padDetail')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    // @ts-ignore
    [t, t, t, t, chosenSpeed, speedOptions, snakeSettings,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
