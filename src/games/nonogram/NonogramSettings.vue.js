/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import ToggleRow from '@/components/ToggleRow.vue';
import { t } from '@/core/i18n';
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
void {};
void {};
const __VLS_dotValueBindings = () => ({
    nonogramSettings: {},
});
const __VLS_template = () => {
    const { nonogramSettings } = __VLS_dotValueBindings();
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    const __VLS_0 = ToggleRow;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        modelValue: (nonogramSettings.value.instantMistakes),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('nonogram.settings.instantMistakes')),
        // @ts-ignore
        description: (__VLS_unwrap(t, {})[0]('nonogram.settings.instantMistakesDesc')),
    }));
    const __VLS_2 = __VLS_1({
        modelValue: (nonogramSettings.value.instantMistakes),
        label: (__VLS_unwrap(t, {})[0]('nonogram.settings.instantMistakes')),
        description: (__VLS_unwrap(t, {})[0]('nonogram.settings.instantMistakesDesc')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    const __VLS_5 = ToggleRow;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        modelValue: (nonogramSettings.value.highlightLines),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('nonogram.settings.highlightLines')),
        // @ts-ignore
        description: (__VLS_unwrap(t, {})[0]('nonogram.settings.highlightLinesDesc')),
    }));
    const __VLS_7 = __VLS_6({
        modelValue: (nonogramSettings.value.highlightLines),
        label: (__VLS_unwrap(t, {})[0]('nonogram.settings.highlightLines')),
        description: (__VLS_unwrap(t, {})[0]('nonogram.settings.highlightLinesDesc')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    // @ts-ignore
    [nonogramSettings, nonogramSettings, t, t, t, t,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
