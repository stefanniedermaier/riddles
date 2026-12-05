import AppBar from '@/components/AppBar.vue';
import AppIcon from '@/components/AppIcon.vue';
import ProviderAddress from '@/components/ProviderAddress.vue';
import { t } from '@/core/i18n';
import { repoUrl } from '@/core/legal';
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
const __VLS_template = () => {
    void {};
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('imprint.title')),
        // @ts-ignore
        backTo: "/settings",
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('imprint.title')),
        backTo: "/settings",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "page imprint" },
    });
    /** @type {__VLS_StyleScopedClasses['page']} */ ;
    /** @type {__VLS_StyleScopedClasses['imprint']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "block" },
    });
    /** @type {__VLS_StyleScopedClasses['block']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
        ...{ class: "section-title" },
    });
    /** @type {__VLS_StyleScopedClasses['section-title']} */ ;
    (__VLS_unwrap(t, {})[0]('imprint.providerTitle'));
    const __VLS_5 = ProviderAddress;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({}));
    const __VLS_7 = __VLS_6({}, ...__VLS_functionalComponentArgsRest(__VLS_6));
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
    (__VLS_unwrap(t, {})[0]('imprint.provider'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "block" },
    });
    /** @type {__VLS_StyleScopedClasses['block']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
        ...{ class: "section-title" },
    });
    /** @type {__VLS_StyleScopedClasses['section-title']} */ ;
    (__VLS_unwrap(t, {})[0]('imprint.contactTitle'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
    (__VLS_unwrap(t, {})[0]('imprint.contact'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.a, __VLS_intrinsics.a)({
        href: (__VLS_unwrap(repoUrl, {})[0]),
        target: "_blank",
        rel: "noopener",
        ...{ class: "link" },
    });
    /** @type {__VLS_StyleScopedClasses['link']} */ ;
    (__VLS_unwrap(t, {})[0]('privacy.projectPage'));
    const __VLS_10 = AppIcon;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        name: "external",
        // @ts-ignore
        size: (16),
    }));
    const __VLS_12 = __VLS_11({
        name: "external",
        size: (16),
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    __VLS_asFunctionalElement1(__VLS_intrinsics.br)({});
    let __VLS_15;
    /** @ts-ignore @type { | typeof __VLS_components.RouterLink | typeof __VLS_components.RouterLink} */
    RouterLink;
    // @ts-ignore
    const __VLS_16 = __VLS_asFunctionalComponent1(__VLS_15, new {}({
        // @ts-ignore
        to: "/privacy",
        // @ts-ignore
        ...{ class: "link" },
    }));
    const __VLS_17 = __VLS_16({
        to: "/privacy",
        ...{ class: "link" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_16));
    /** @type {__VLS_StyleScopedClasses['link']} */ ;
    var __VLS_18;
    const { default: __VLS_20 } = __VLS_nonNull(__VLS_18.slots);
    (__VLS_unwrap(t, {})[0]('privacy.link'));
    // @ts-ignore
    [t, t, t, t, t, t, t, repoUrl,];
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
