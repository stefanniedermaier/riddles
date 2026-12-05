/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { nextTick, onMounted, ref } from 'vue';
import { t } from '@/core/i18n';
import AppIcon from './AppIcon.vue';
const { defineProps, defineEmits, } = {};
const props = defineProps();
const list = ref(null);
onMounted(async () => {
    if (!props.highlight)
        return;
    await nextTick();
    list.value?.querySelector('.choice--challenge')?.scrollIntoView?.({ block: 'center' });
});
const emit = defineEmits();
const __VLS_ctx = {
    ...{},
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
    /** @type {__VLS_StyleScopedClasses['choice']} */ ;
    /** @type {__VLS_StyleScopedClasses['choice']} */ ;
    /** @type {__VLS_StyleScopedClasses['choice']} */ ;
    /** @type {__VLS_StyleScopedClasses['choice']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.ul, __VLS_intrinsics.ul)({
        ref: "list",
        ...{ class: "choices" },
    });
    /** @type {__VLS_StyleScopedClasses['choices']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_ctx.items));
    for (const [item] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
            key: (item.id),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    void $event;
                    return (__VLS_unwrap(emit, {})[0]('select', item.id));
                    // @ts-ignore
                    [items, emit,];
                } },
            type: "button",
            ...{ class: "choice" },
            ...{ class: ({ 'choice--challenge': item.id === __VLS_ctx.highlight }) },
            disabled: (item.disabled),
        });
        /** @type {__VLS_StyleScopedClasses['choice']} */ ;
        /** @type {__VLS_StyleScopedClasses['choice--challenge']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "choice__text" },
        });
        /** @type {__VLS_StyleScopedClasses['choice__text']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "choice__label" },
        });
        /** @type {__VLS_StyleScopedClasses['choice__label']} */ ;
        (item.label);
        if (item.id === __VLS_ctx.highlight) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "choice__badge" },
            });
            /** @type {__VLS_StyleScopedClasses['choice__badge']} */ ;
            (__VLS_unwrap(t, {})[0]('challenge.badge'));
        }
        if (item.detail) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "choice__detail" },
            });
            /** @type {__VLS_StyleScopedClasses['choice__detail']} */ ;
            (item.detail);
        }
        if (item.meta) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "choice__meta tabular" },
            });
            /** @type {__VLS_StyleScopedClasses['choice__meta']} */ ;
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            (item.meta);
        }
        const __VLS_1 = AppIcon;
        // @ts-ignore
        const __VLS_2 = __VLS_asFunctionalComponent1(__VLS_1, new {}({
            // @ts-ignore
            name: "play",
            // @ts-ignore
            size: (26),
            // @ts-ignore
            ...{ class: "choice__play" },
        }));
        const __VLS_3 = __VLS_2({
            name: "play",
            size: (26),
            ...{ class: "choice__play" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_2));
        /** @type {__VLS_StyleScopedClasses['choice__play']} */ ;
        // @ts-ignore
        [highlight, highlight, t,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
});
export default {};
