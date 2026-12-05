/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed } from 'vue';
import SegmentedControl from '@/components/SegmentedControl.vue';
import ToggleRow from '@/components/ToggleRow.vue';
import { t } from '@/core/i18n';
import { CONTROLS, controlOf, mazeSettings, SENSITIVITIES, sensitivityOf } from './settings';
const controlOptions = computed(() => CONTROLS.map((value) => ({ value, label: t(`tiltmaze.settings.controls.${value}`) })));
const sensitivityOptions = computed(() => SENSITIVITIES.map((value) => ({ value, label: t(`tiltmaze.settings.sensitivities.${value}`) })));
const control = computed({
    get: () => controlOf(mazeSettings.value.control),
    set: (value) => (mazeSettings.value = { ...mazeSettings.value, control: value }),
});
const sensitivity = computed({
    get: () => sensitivityOf(mazeSettings.value.sensitivity),
    set: (value) => (mazeSettings.value = { ...mazeSettings.value, sensitivity: value }),
});
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
void {};
const __VLS_dotValueBindings = () => ({
    mazeSettings: {},
});
const __VLS_template = () => {
    const { mazeSettings } = __VLS_dotValueBindings();
    void {};
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "maze-settings" },
    });
    /** @type {__VLS_StyleScopedClasses['maze-settings']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "field__label" },
    });
    /** @type {__VLS_StyleScopedClasses['field__label']} */ ;
    (__VLS_unwrap(t, {})[0]('tiltmaze.settings.control'));
    const __VLS_0 = SegmentedControl;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        modelValue: (__VLS_unwrap(control, {})[0]),
        // @ts-ignore
        options: (__VLS_unwrap(controlOptions, {})[0]),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('tiltmaze.settings.control')),
    }));
    const __VLS_2 = __VLS_1({
        modelValue: (__VLS_unwrap(control, {})[0]),
        options: (__VLS_unwrap(controlOptions, {})[0]),
        label: (__VLS_unwrap(t, {})[0]('tiltmaze.settings.control')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "field__desc" },
    });
    /** @type {__VLS_StyleScopedClasses['field__desc']} */ ;
    (__VLS_unwrap(t, {})[0]('tiltmaze.settings.controlDesc'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "field__label" },
    });
    /** @type {__VLS_StyleScopedClasses['field__label']} */ ;
    (__VLS_unwrap(t, {})[0]('tiltmaze.settings.sensitivity'));
    const __VLS_5 = SegmentedControl;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        modelValue: (__VLS_unwrap(sensitivity, {})[0]),
        // @ts-ignore
        options: (__VLS_unwrap(sensitivityOptions, {})[0]),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('tiltmaze.settings.sensitivity')),
    }));
    const __VLS_7 = __VLS_6({
        modelValue: (__VLS_unwrap(sensitivity, {})[0]),
        options: (__VLS_unwrap(sensitivityOptions, {})[0]),
        label: (__VLS_unwrap(t, {})[0]('tiltmaze.settings.sensitivity')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    const __VLS_10 = ToggleRow;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        modelValue: (mazeSettings.value.vibration),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('tiltmaze.settings.vibration')),
        // @ts-ignore
        description: (__VLS_unwrap(t, {})[0]('tiltmaze.settings.vibrationDesc')),
    }));
    const __VLS_12 = __VLS_11({
        modelValue: (mazeSettings.value.vibration),
        label: (__VLS_unwrap(t, {})[0]('tiltmaze.settings.vibration')),
        description: (__VLS_unwrap(t, {})[0]('tiltmaze.settings.vibrationDesc')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    // @ts-ignore
    [t, t, t, t, t, t, t, control, controlOptions, sensitivity, sensitivityOptions, mazeSettings,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
