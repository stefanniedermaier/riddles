/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed } from 'vue';
import { isDailyOnHome, setDailyOnHome } from '@/core/daily';
import { t } from '@/core/i18n';
import { getGame } from '@/games/registry';
import { ownSettingsPanelOf } from '@/games/settingsPanels';
import ToggleRow from './ToggleRow.vue';
const { defineProps, } = {};
const props = defineProps();
const ownPanel = computed(() => ownSettingsPanelOf(props.game));
const seeded = computed(() => getGame(props.game).seeded !== undefined);
const dailyOnHome = computed({
    get: () => isDailyOnHome(props.game),
    set: (shown) => setDailyOnHome(props.game, shown),
});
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
void {};
void {};
const __VLS_dotValueBindings = () => ({
    ownPanel: {},
    seeded: {},
});
const __VLS_template = () => {
    const { ownPanel, seeded } = __VLS_dotValueBindings();
    void {};
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "game-settings-panel" },
    });
    /** @type {__VLS_StyleScopedClasses['game-settings-panel']} */ ;
    if (ownPanel.value) {
        const __VLS_0 = (ownPanel.value);
        // @ts-ignore
        const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({}));
        const __VLS_2 = __VLS_1({}, ...__VLS_functionalComponentArgsRest(__VLS_1));
    }
    if (seeded.value) {
        const __VLS_5 = ToggleRow;
        // @ts-ignore
        const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
            // @ts-ignore
            modelValue: (__VLS_unwrap(dailyOnHome, {})[0]),
            // @ts-ignore
            ...{ class: "game-settings-panel__daily" },
            // @ts-ignore
            ...{ class: ({ 'game-settings-panel__daily--below': ownPanel.value }) },
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0]('settings.dailyShow')),
            // @ts-ignore
            description: (__VLS_unwrap(t, {})[0]('settings.dailyShowHint')),
        }));
        const __VLS_7 = __VLS_6({
            modelValue: (__VLS_unwrap(dailyOnHome, {})[0]),
            ...{ class: "game-settings-panel__daily" },
            ...{ class: ({ 'game-settings-panel__daily--below': ownPanel.value }) },
            label: (__VLS_unwrap(t, {})[0]('settings.dailyShow')),
            description: (__VLS_unwrap(t, {})[0]('settings.dailyShowHint')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_6));
        /** @type {__VLS_StyleScopedClasses['game-settings-panel__daily']} */ ;
        /** @type {__VLS_StyleScopedClasses['game-settings-panel__daily--below']} */ ;
    }
    // @ts-ignore
    [ownPanel, ownPanel, ownPanel, seeded, dailyOnHome, t, t,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
