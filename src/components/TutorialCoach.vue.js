/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { t } from '@/core/i18n';
import AppButton from './AppButton.vue';
import AppIcon from './AppIcon.vue';
const { defineProps, defineEmits, } = {};
const __VLS_props = defineProps();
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
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "coach card" },
        role: "status",
        'aria-live': "polite",
    });
    /** @type {__VLS_StyleScopedClasses['coach']} */ ;
    /** @type {__VLS_StyleScopedClasses['card']} */ ;
    if (__VLS_ctx.text !== null) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.header, __VLS_intrinsics.header)({
            ...{ class: "coach__header" },
        });
        /** @type {__VLS_StyleScopedClasses['coach__header']} */ ;
        const __VLS_0 = AppIcon;
        // @ts-ignore
        const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
            // @ts-ignore
            name: "info",
            // @ts-ignore
            size: (20),
            // @ts-ignore
            ...{ class: "coach__icon" },
        }));
        const __VLS_2 = __VLS_1({
            name: "info",
            size: (20),
            ...{ class: "coach__icon" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_1));
        /** @type {__VLS_StyleScopedClasses['coach__icon']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
            ...{ class: "coach__title" },
        });
        /** @type {__VLS_StyleScopedClasses['coach__title']} */ ;
        (__VLS_unwrap(t, {})[0]('common.tutorial.title'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "coach__count tabular" },
        });
        /** @type {__VLS_StyleScopedClasses['coach__count']} */ ;
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        (__VLS_unwrap(t, {})[0]('common.tutorial.step', { n: __VLS_ctx.step, total: __VLS_ctx.total }));
        if (__VLS_ctx.praised) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "coach__praise" },
            });
            /** @type {__VLS_StyleScopedClasses['coach__praise']} */ ;
            (__VLS_unwrap(t, {})[0]('common.tutorial.praise'));
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "coach__text" },
        });
        /** @type {__VLS_StyleScopedClasses['coach__text']} */ ;
        (__VLS_ctx.text);
        if (__VLS_ctx.nudge) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "coach__nudge" },
            });
            /** @type {__VLS_StyleScopedClasses['coach__nudge']} */ ;
            (__VLS_ctx.nudge);
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "coach__actions" },
        });
        /** @type {__VLS_StyleScopedClasses['coach__actions']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    void $event;
                    if (!(__VLS_ctx.text !== null))
                        throw 0;
                    return (__VLS_unwrap(emit, {})[0]('skip'));
                    // @ts-ignore
                    [text, text, t, t, t, step, total, praised, nudge, nudge, emit,];
                } },
            type: "button",
            ...{ class: "coach__skip" },
        });
        /** @type {__VLS_StyleScopedClasses['coach__skip']} */ ;
        (__VLS_unwrap(t, {})[0]('common.tutorial.skip'));
        if (__VLS_ctx.canNext) {
            const __VLS_5 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                variant: "primary",
            }));
            const __VLS_7 = __VLS_6({
                ...{ 'onClick': {} },
                variant: "primary",
            }, ...__VLS_functionalComponentArgsRest(__VLS_6));
            let __VLS_10;
            const __VLS_11 = {
                /** @type {typeof __VLS_10.click} */
                onClick: (...[$event]) => {
                    void $event;
                    if (!(__VLS_ctx.text !== null))
                        throw 0;
                    if (!(__VLS_ctx.canNext))
                        throw 0;
                    return (__VLS_unwrap(emit, {})[0]('next'));
                    // @ts-ignore
                    [t, emit, canNext,];
                },
            };
            void __VLS_11;
            var __VLS_8;
            var __VLS_9;
            const { default: __VLS_12 } = __VLS_nonNull(__VLS_8.slots);
            (__VLS_unwrap(t, {})[0]('common.tutorial.next'));
            // @ts-ignore
            [t,];
        }
    }
    else {
        __VLS_asFunctionalElement1(__VLS_intrinsics.header, __VLS_intrinsics.header)({
            ...{ class: "coach__header" },
        });
        /** @type {__VLS_StyleScopedClasses['coach__header']} */ ;
        const __VLS_13 = AppIcon;
        // @ts-ignore
        const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new {}({
            // @ts-ignore
            name: "check",
            // @ts-ignore
            size: (20),
            // @ts-ignore
            ...{ class: "coach__icon" },
        }));
        const __VLS_15 = __VLS_14({
            name: "check",
            size: (20),
            ...{ class: "coach__icon" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_14));
        /** @type {__VLS_StyleScopedClasses['coach__icon']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
            ...{ class: "coach__title" },
        });
        /** @type {__VLS_StyleScopedClasses['coach__title']} */ ;
        (__VLS_unwrap(t, {})[0]('common.tutorial.doneTitle'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "coach__text" },
        });
        /** @type {__VLS_StyleScopedClasses['coach__text']} */ ;
        (__VLS_unwrap(t, {})[0]('common.tutorial.doneText'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "coach__actions coach__actions--end" },
        });
        /** @type {__VLS_StyleScopedClasses['coach__actions']} */ ;
        /** @type {__VLS_StyleScopedClasses['coach__actions--end']} */ ;
        const __VLS_18 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_19 = __VLS_asFunctionalComponent1(__VLS_18, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
        }));
        const __VLS_20 = __VLS_19({
            ...{ 'onClick': {} },
        }, ...__VLS_functionalComponentArgsRest(__VLS_19));
        let __VLS_23;
        const __VLS_24 = {
            /** @type {typeof __VLS_23.click} */
            onClick: (...[$event]) => {
                void $event;
                if (!!(__VLS_ctx.text !== null))
                    throw 0;
                return (__VLS_unwrap(emit, {})[0]('menu'));
                // @ts-ignore
                [t, t, emit,];
            },
        };
        void __VLS_24;
        var __VLS_21;
        var __VLS_22;
        const { default: __VLS_25 } = __VLS_nonNull(__VLS_21.slots);
        (__VLS_unwrap(t, {})[0]('common.tutorial.menu'));
        // @ts-ignore
        [t,];
        const __VLS_26 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
        }));
        const __VLS_28 = __VLS_27({
            ...{ 'onClick': {} },
            variant: "primary",
        }, ...__VLS_functionalComponentArgsRest(__VLS_27));
        let __VLS_31;
        const __VLS_32 = {
            /** @type {typeof __VLS_31.click} */
            onClick: (...[$event]) => {
                void $event;
                if (!!(__VLS_ctx.text !== null))
                    throw 0;
                return (__VLS_unwrap(emit, {})[0]('play'));
                // @ts-ignore
                [emit,];
            },
        };
        void __VLS_32;
        var __VLS_29;
        var __VLS_30;
        const { default: __VLS_33 } = __VLS_nonNull(__VLS_29.slots);
        (__VLS_ctx.playLabel);
        // @ts-ignore
        [playLabel,];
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
