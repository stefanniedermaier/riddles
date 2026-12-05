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
void {};
void {};
const __VLS_dotValueBindings = () => ({
    sudokuSettings: {},
});
const __VLS_template = () => {
    const { sudokuSettings } = __VLS_dotValueBindings();
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    const __VLS_0 = ToggleRow;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        modelValue: (sudokuSettings.value.highlightPeers),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('sudoku.settings.highlightPeers')),
    }));
    const __VLS_2 = __VLS_1({
        modelValue: (sudokuSettings.value.highlightPeers),
        label: (__VLS_unwrap(t, {})[0]('sudoku.settings.highlightPeers')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    const __VLS_5 = ToggleRow;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        modelValue: (sudokuSettings.value.highlightSameDigits),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('sudoku.settings.highlightSameDigits')),
    }));
    const __VLS_7 = __VLS_6({
        modelValue: (sudokuSettings.value.highlightSameDigits),
        label: (__VLS_unwrap(t, {})[0]('sudoku.settings.highlightSameDigits')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    const __VLS_10 = ToggleRow;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        modelValue: (sudokuSettings.value.autoCleanNotes),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('sudoku.settings.autoCleanNotes')),
        // @ts-ignore
        description: (__VLS_unwrap(t, {})[0]('sudoku.settings.autoCleanNotesDetail')),
    }));
    const __VLS_12 = __VLS_11({
        modelValue: (sudokuSettings.value.autoCleanNotes),
        label: (__VLS_unwrap(t, {})[0]('sudoku.settings.autoCleanNotes')),
        description: (__VLS_unwrap(t, {})[0]('sudoku.settings.autoCleanNotesDetail')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    const __VLS_15 = ToggleRow;
    // @ts-ignore
    const __VLS_16 = __VLS_asFunctionalComponent1(__VLS_15, new {}({
        // @ts-ignore
        modelValue: (sudokuSettings.value.instantMistakes),
        // @ts-ignore
        label: (__VLS_unwrap(t, {})[0]('sudoku.settings.instantMistakes')),
        // @ts-ignore
        description: (__VLS_unwrap(t, {})[0]('sudoku.settings.instantMistakesDetail')),
    }));
    const __VLS_17 = __VLS_16({
        modelValue: (sudokuSettings.value.instantMistakes),
        label: (__VLS_unwrap(t, {})[0]('sudoku.settings.instantMistakes')),
        description: (__VLS_unwrap(t, {})[0]('sudoku.settings.instantMistakesDetail')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_16));
    // @ts-ignore
    [sudokuSettings, sudokuSettings, sudokuSettings, sudokuSettings, t, t, t, t, t, t,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
