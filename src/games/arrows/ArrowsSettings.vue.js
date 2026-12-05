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
    arrowsSettings: {},
});
const __VLS_template = () => {
    const { arrowsSettings } = __VLS_dotValueBindings();
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    const __VLS_0 = ToggleRow;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        modelValue: (arrowsSettings.value.colorByDirection),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('arrows.settings.colorByDirection')),
        // @ts-ignore
        description: (__VLS_unwrap(t, {})[0]('arrows.settings.colorByDirectionDesc')),
    }));
    const __VLS_2 = __VLS_1({
        modelValue: (arrowsSettings.value.colorByDirection),
        label: (__VLS_unwrap(t, {})[0]('arrows.settings.colorByDirection')),
        description: (__VLS_unwrap(t, {})[0]('arrows.settings.colorByDirectionDesc')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    const __VLS_5 = ToggleRow;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        modelValue: (arrowsSettings.value.showBlockedPath),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('arrows.settings.showBlockedPath')),
        // @ts-ignore
        description: (__VLS_unwrap(t, {})[0]('arrows.settings.showBlockedPathDesc')),
    }));
    const __VLS_7 = __VLS_6({
        modelValue: (arrowsSettings.value.showBlockedPath),
        label: (__VLS_unwrap(t, {})[0]('arrows.settings.showBlockedPath')),
        description: (__VLS_unwrap(t, {})[0]('arrows.settings.showBlockedPathDesc')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    // @ts-ignore
    [arrowsSettings, arrowsSettings, t, t, t, t,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
