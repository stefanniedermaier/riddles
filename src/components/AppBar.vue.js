/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { useRouter } from 'vue-router';
import { t } from '@/core/i18n';
import AppIcon from './AppIcon.vue';
const { defineProps, } = {};
const props = defineProps();
const router = useRouter();
function goBack() {
    // Vue Router stores the previous location in history.state.back.
    const hasHistory = typeof window !== 'undefined' && window.history.state?.back != null;
    if (hasHistory)
        router.back();
    else
        void router.replace(props.backTo ?? '/');
}
const __VLS_ctx = {
    ...{},
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
const __VLS_template = () => {
    void {};
    /** @type {__VLS_StyleScopedClasses['app-bar__title']} */ ;
    /** @type {__VLS_StyleScopedClasses['app-bar__actions']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.header, __VLS_intrinsics.header)({
        ...{ class: "app-bar" },
    });
    /** @type {__VLS_StyleScopedClasses['app-bar']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "app-bar__inner" },
    });
    /** @type {__VLS_StyleScopedClasses['app-bar__inner']} */ ;
    if (__VLS_ctx.backTo !== undefined) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (goBack) },
            type: "button",
            ...{ class: "app-bar__icon-btn" },
            'aria-label': (__VLS_unwrap(t, {})[0]('common.back')),
        });
        /** @type {__VLS_StyleScopedClasses['app-bar__icon-btn']} */ ;
        const __VLS_0 = AppIcon;
        // @ts-ignore
        const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
            // @ts-ignore
            name: "back",
        }));
        const __VLS_2 = __VLS_1({
            name: "back",
        }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "app-bar__title" },
    });
    /** @type {__VLS_StyleScopedClasses['app-bar__title']} */ ;
    var __VLS_5 = {};
    __VLS_asFunctionalElement1(__VLS_intrinsics.h1, __VLS_intrinsics.h1)({});
    (__VLS_ctx.title);
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "app-bar__actions" },
    });
    /** @type {__VLS_StyleScopedClasses['app-bar__actions']} */ ;
    var __VLS_7 = {};
    var __VLS_6 = __VLS_5, __VLS_8 = __VLS_7;
    // @ts-ignore
    [backTo, t, title,];
    return {
        __VLS_Slots: {},
    };
};
void [__VLS_template, {}];
const __VLS_base = (await import('vue')).defineComponent({
    __typeProps: {},
});
const __VLS_export = {};
export default {};
