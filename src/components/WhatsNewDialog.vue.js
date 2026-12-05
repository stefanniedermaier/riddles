import { computed } from 'vue';
import { formatDate } from '@/core/format';
import { locale, t } from '@/core/i18n';
import { dismissWhatsNew, pendingNotes } from '@/core/whatsNew';
import AppButton from './AppButton.vue';
import AppDialog from './AppDialog.vue';
const versions = computed(() => pendingNotes.value.map((note) => ({
    version: note.version,
    // Midday, so the day does not shift in time zones west of UTC.
    date: formatDate(`${note.date}T12:00:00`),
    items: note[locale.value].length > 0 ? note[locale.value] : note.en,
})));
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
void {};
void {};
const __VLS_dotValueBindings = () => ({
    versions: {},
});
const __VLS_template = () => {
    const { versions } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['whats-new__heading']} */ ;
    const __VLS_0 = AppDialog || AppDialog;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        ...{ 'onClose': {} },
        // @ts-ignore
        open: (versions.value.length > 0),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('whatsNew.title')),
    }));
    const __VLS_2 = __VLS_1({
        ...{ 'onClose': {} },
        open: (versions.value.length > 0),
        title: (__VLS_unwrap(t, {})[0]('whatsNew.title')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    let __VLS_5;
    const __VLS_6 = {
        /** @type {typeof __VLS_5.close} */
        onClose: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(dismissWhatsNew, {})[0]());
            // @ts-ignore
            [versions, t, dismissWhatsNew,];
        },
    };
    void __VLS_6;
    var __VLS_3;
    var __VLS_4;
    const { default: __VLS_7 } = __VLS_nonNull(__VLS_3.slots);
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "whats-new" },
    });
    /** @type {__VLS_StyleScopedClasses['whats-new']} */ ;
    const __VLS_8 = __VLS_tryAsConstant((versions.value));
    for (const [entry] of __VLS_vFor(__VLS_nonNull(__VLS_8))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
            key: (entry.version),
            ...{ class: "whats-new__version" },
        });
        /** @type {__VLS_StyleScopedClasses['whats-new__version']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({
            ...{ class: "whats-new__heading" },
        });
        /** @type {__VLS_StyleScopedClasses['whats-new__heading']} */ ;
        (__VLS_unwrap(t, {})[0]('settings.version', { version: entry.version }));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "muted" },
        });
        /** @type {__VLS_StyleScopedClasses['muted']} */ ;
        (entry.date);
        __VLS_asFunctionalElement1(__VLS_intrinsics.ul, __VLS_intrinsics.ul)({
            ...{ class: "whats-new__list" },
        });
        /** @type {__VLS_StyleScopedClasses['whats-new__list']} */ ;
        const __VLS_9 = __VLS_tryAsConstant((entry.items));
        for (const [item, index] of __VLS_vFor(__VLS_nonNull(__VLS_9))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
                key: (index),
            });
            (item);
            // @ts-ignore
            [versions, t,];
        }
        // @ts-ignore
        [];
    }
    {
        const { actions: __VLS_10 } = __VLS_nonNull(__VLS_3.slots);
        const __VLS_11 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            block: true,
        }));
        const __VLS_13 = __VLS_12({
            ...{ 'onClick': {} },
            variant: "primary",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_12));
        let __VLS_16;
        const __VLS_17 = {
            /** @type {typeof __VLS_16.click} */
            onClick: (...[$event]) => {
                void $event;
                return (__VLS_unwrap(dismissWhatsNew, {})[0]());
                // @ts-ignore
                [dismissWhatsNew,];
            },
        };
        void __VLS_17;
        var __VLS_14;
        var __VLS_15;
        const { default: __VLS_18 } = __VLS_nonNull(__VLS_14.slots);
        (__VLS_unwrap(t, {})[0]('whatsNew.ok'));
        // @ts-ignore
        [t,];
        // @ts-ignore
        [];
    }
    // @ts-ignore
    [];
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
