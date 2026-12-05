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
    crownsSettings: {},
});
const __VLS_template = () => {
    const { crownsSettings } = __VLS_dotValueBindings();
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    const __VLS_0 = ToggleRow;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        modelValue: (crownsSettings.value.autoMark),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('crowns.settings.autoMark')),
        // @ts-ignore
        description: (__VLS_unwrap(t, {})[0]('crowns.settings.autoMarkDesc')),
    }));
    const __VLS_2 = __VLS_1({
        modelValue: (crownsSettings.value.autoMark),
        label: (__VLS_unwrap(t, {})[0]('crowns.settings.autoMark')),
        description: (__VLS_unwrap(t, {})[0]('crowns.settings.autoMarkDesc')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    const __VLS_5 = ToggleRow;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        modelValue: (crownsSettings.value.instantConflicts),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('crowns.settings.instantConflicts')),
        // @ts-ignore
        description: (__VLS_unwrap(t, {})[0]('crowns.settings.instantConflictsDesc')),
    }));
    const __VLS_7 = __VLS_6({
        modelValue: (crownsSettings.value.instantConflicts),
        label: (__VLS_unwrap(t, {})[0]('crowns.settings.instantConflicts')),
        description: (__VLS_unwrap(t, {})[0]('crowns.settings.instantConflictsDesc')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    // @ts-ignore
    [crownsSettings, crownsSettings, t, t, t, t,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
