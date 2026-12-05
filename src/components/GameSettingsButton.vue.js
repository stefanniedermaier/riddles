/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref } from 'vue';
import { t } from '@/core/i18n';
import { hasSettings } from '@/games/settingsPanels';
import AppDialog from './AppDialog.vue';
import AppIcon from './AppIcon.vue';
import GameSettingsPanel from './GameSettingsPanel.vue';
const { defineProps, } = {};
const props = defineProps();
const panel = computed(() => hasSettings(props.game));
const open = ref(false);
const title = computed(() => t('common.gameSettings', { game: t(`${props.game}.name`) }));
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
    panel: {},
    open: {},
});
const __VLS_template = () => {
    const { panel, open } = __VLS_dotValueBindings();
    void {};
    if (panel.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    void $event;
                    if (!(panel.value))
                        throw 0;
                    return (open.value = true);
                    // @ts-ignore
                    [panel, open,];
                } },
            type: "button",
            ...{ class: "icon-btn" },
            'aria-label': (__VLS_unwrap(title, {})[0]),
            title: (__VLS_unwrap(title, {})[0]),
        });
        /** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
        const __VLS_0 = AppIcon;
        // @ts-ignore
        const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
            // @ts-ignore
            name: "settings",
        }));
        const __VLS_2 = __VLS_1({
            name: "settings",
        }, ...__VLS_functionalComponentArgsRest(__VLS_1));
        const __VLS_5 = AppDialog || AppDialog;
        // @ts-ignore
        const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
            // @ts-ignore
            ...{ 'onClose': {} },
            // @ts-ignore
            open: (open.value),
            // @ts-ignore
            title: (__VLS_unwrap(title, {})[0]),
        }));
        const __VLS_7 = __VLS_6({
            ...{ 'onClose': {} },
            open: (open.value),
            title: (__VLS_unwrap(title, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_6));
        let __VLS_10;
        const __VLS_11 = {
            /** @type {typeof __VLS_10.close} */
            onClose: (...[$event]) => {
                void $event;
                if (!(panel.value))
                    throw 0;
                return (open.value = false);
                // @ts-ignore
                [open, open, title, title, title,];
            },
        };
        void __VLS_11;
        var __VLS_8;
        var __VLS_9;
        const { default: __VLS_12 } = __VLS_nonNull(__VLS_8.slots);
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "game-settings" },
        });
        /** @type {__VLS_StyleScopedClasses['game-settings']} */ ;
        const __VLS_13 = GameSettingsPanel;
        // @ts-ignore
        const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new {}({
            // @ts-ignore
            game: (__VLS_ctx.game),
        }));
        const __VLS_15 = __VLS_14({
            game: (__VLS_ctx.game),
        }, ...__VLS_functionalComponentArgsRest(__VLS_14));
        // @ts-ignore
        [game,];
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
