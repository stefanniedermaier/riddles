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
const __VLS_dotValueBindings = () => ({
    linksSettings: {},
});
const __VLS_template = () => {
    const { linksSettings } = __VLS_dotValueBindings();
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    const __VLS_0 = ToggleRow;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        modelValue: (linksSettings.value.showLabels),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('links.settings.showLabels')),
        // @ts-ignore
        description: (__VLS_unwrap(t, {})[0]('links.settings.showLabelsDesc')),
    }));
    const __VLS_2 = __VLS_1({
        modelValue: (linksSettings.value.showLabels),
        label: (__VLS_unwrap(t, {})[0]('links.settings.showLabels')),
        description: (__VLS_unwrap(t, {})[0]('links.settings.showLabelsDesc')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    // @ts-ignore
    [linksSettings, t, t,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
