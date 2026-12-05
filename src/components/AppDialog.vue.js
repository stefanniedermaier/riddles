/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { pushDialog } from '@/core/dialogs';
import { t } from '@/core/i18n';
import AppIcon from './AppIcon.vue';
const { defineProps, defineEmits, withDefaults, } = {};
const props = withDefaults(defineProps(), { title: undefined, label: undefined, dismissible: true, panelClass: undefined, panelStyle: undefined });
const emit = defineEmits();
const panel = ref(null);
const titleId = useId();
let previouslyFocused = null;
let release = null;
function close() {
    if (props.dismissible)
        emit('close');
}
function unregister() {
    release?.();
    release = null;
}
watch(() => props.open, async (open) => {
    if (open) {
        previouslyFocused = document.activeElement;
        release ??= pushDialog({ panel: () => panel.value, onEscape: close });
        await nextTick();
        panel.value?.focus();
    }
    else if (release) {
        unregister();
        // The page stops being inert on the next render; only then can it take focus again.
        await nextTick();
        if (previouslyFocused instanceof HTMLElement)
            previouslyFocused.focus();
    }
}, { immediate: true });
onBeforeUnmount(unregister);
const __VLS_defaults = { title: undefined, label: undefined, dismissible: true, panelClass: undefined, panelStyle: undefined };
void __VLS_defaults;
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
    /** @type {__VLS_StyleScopedClasses['dialog-enter-active']} */ ;
    /** @type {__VLS_StyleScopedClasses['dialog']} */ ;
    /** @type {__VLS_StyleScopedClasses['dialog-leave-active']} */ ;
    /** @type {__VLS_StyleScopedClasses['dialog']} */ ;
    /** @type {__VLS_StyleScopedClasses['dialog-enter-from']} */ ;
    /** @type {__VLS_StyleScopedClasses['dialog']} */ ;
    /** @type {__VLS_StyleScopedClasses['dialog-leave-to']} */ ;
    /** @type {__VLS_StyleScopedClasses['dialog']} */ ;
    let __VLS_0;
    /** @ts-ignore @type { | typeof __VLS_components.Teleport | typeof __VLS_components.Teleport} */
    Teleport;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        to: "body",
    }));
    const __VLS_2 = __VLS_1({
        to: "body",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    let __VLS_6;
    /** @ts-ignore @type { | typeof __VLS_components.Transition | typeof __VLS_components.Transition} */
    Transition;
    // @ts-ignore
    const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new {}({
        // @ts-ignore
        name: "dialog",
    }));
    const __VLS_8 = __VLS_7({
        name: "dialog",
    }, ...__VLS_functionalComponentArgsRest(__VLS_7));
    var __VLS_9;
    const { default: __VLS_11 } = __VLS_nonNull(__VLS_9.slots);
    if (__VLS_ctx.open) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ onClick: (close) },
            ...{ class: "dialog-backdrop" },
        });
        /** @type {__VLS_StyleScopedClasses['dialog-backdrop']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ref: "panel",
            ...{ class: "dialog" },
            ...{ class: (__VLS_ctx.panelClass) },
            ...{ style: (__VLS_ctx.panelStyle) },
            role: "dialog",
            'aria-modal': "true",
            'aria-labelledby': (__VLS_ctx.title ? __VLS_unwrap(titleId, {})[0] : undefined),
            'aria-label': (__VLS_ctx.title ? undefined : __VLS_ctx.label),
            tabindex: "-1",
        });
        /** @type {__VLS_StyleScopedClasses['dialog']} */ ;
        if (__VLS_ctx.title || __VLS_ctx.dismissible) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.header, __VLS_intrinsics.header)({
                ...{ class: "dialog__header" },
            });
            /** @type {__VLS_StyleScopedClasses['dialog__header']} */ ;
            if (__VLS_ctx.title) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
                    id: (__VLS_unwrap(titleId, {})[0]),
                    ...{ class: "dialog__title" },
                });
                /** @type {__VLS_StyleScopedClasses['dialog__title']} */ ;
                (__VLS_ctx.title);
            }
            if (__VLS_ctx.dismissible) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                    ...{ onClick: (close) },
                    type: "button",
                    ...{ class: "dialog__close" },
                    'aria-label': (__VLS_unwrap(t, {})[0]('common.close')),
                });
                /** @type {__VLS_StyleScopedClasses['dialog__close']} */ ;
                const __VLS_12 = AppIcon;
                // @ts-ignore
                const __VLS_13 = __VLS_asFunctionalComponent1(__VLS_12, new {}({
                    // @ts-ignore
                    name: "close",
                    // @ts-ignore
                    size: (20),
                }));
                const __VLS_14 = __VLS_13({
                    name: "close",
                    size: (20),
                }, ...__VLS_functionalComponentArgsRest(__VLS_13));
            }
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "dialog__body" },
        });
        /** @type {__VLS_StyleScopedClasses['dialog__body']} */ ;
        var __VLS_17 = {};
        if (__VLS_ctx.$slots.actions) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.footer, __VLS_intrinsics.footer)({
                ...{ class: "dialog__actions" },
            });
            /** @type {__VLS_StyleScopedClasses['dialog__actions']} */ ;
            var __VLS_19 = {};
        }
    }
    // @ts-ignore
    [open, panelClass, panelStyle, title, title, title, title, title, titleId, titleId, label, dismissible, dismissible, t, $slots,];
    // @ts-ignore
    [];
    var __VLS_18 = __VLS_17, __VLS_20 = __VLS_19;
    // @ts-ignore
    [];
    return {
        __VLS_Slots: {},
    };
};
void [__VLS_template, {}];
const __VLS_base = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
    props: {},
});
const __VLS_export = {};
export default {};
