/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import SegmentedControl from '@/components/SegmentedControl.vue';
import ToggleRow from '@/components/ToggleRow.vue';
import { t } from '@/core/i18n';
const { defineProps, } = {};
const props = defineProps();
/** The game's persisted settings ref (a store, not component state). */
const store = props.settings;
const scoringOptions = [
    { value: 'time', label: t('cards.settings.time') },
    { value: 'points', label: t('cards.settings.points') },
];
const __VLS_ctx = {
    ...{},
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
void {};
void {};
const __VLS_dotValueBindings = () => ({
    store: {},
});
const __VLS_template = () => {
    const { store } = __VLS_dotValueBindings();
    void {};
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "field" },
    });
    /** @type {__VLS_StyleScopedClasses['field']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "field__label" },
    });
    /** @type {__VLS_StyleScopedClasses['field__label']} */ ;
    (__VLS_unwrap(t, {})[0]('cards.settings.scoring'));
    const __VLS_0 = SegmentedControl;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        modelValue: (store.value.scoring),
        // @ts-ignore
        options: (__VLS_unwrap(scoringOptions, {})[0]),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('cards.settings.scoring')),
    }));
    const __VLS_2 = __VLS_1({
        modelValue: (store.value.scoring),
        options: (__VLS_unwrap(scoringOptions, {})[0]),
        label: (__VLS_unwrap(t, {})[0]('cards.settings.scoring')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    const __VLS_5 = __VLS_tryAsConstant((__VLS_ctx.options));
    for (const [option] of __VLS_vFor(__VLS_nonNull(__VLS_5))) {
        const __VLS_6 = ToggleRow;
        // @ts-ignore
        const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new {}({
            // @ts-ignore
            key: (option),
            // @ts-ignore
            modelValue: store.value[option],
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0](`cards.settings.${option}`)),
            // @ts-ignore
            description: (__VLS_unwrap(t, {})[0](`cards.settings.${option}Desc`)),
        }));
        const __VLS_8 = __VLS_7({
            key: (option),
            modelValue: store.value[option],
            label: (__VLS_unwrap(t, {})[0](`cards.settings.${option}`)),
            description: (__VLS_unwrap(t, {})[0](`cards.settings.${option}Desc`)),
        }, ...__VLS_functionalComponentArgsRest(__VLS_7));
        // @ts-ignore
        [t, t, t, t, store, store, scoringOptions, options,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
