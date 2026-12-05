import AppBar from '@/components/AppBar.vue';
import AppIcon from '@/components/AppIcon.vue';
import ProviderAddress from '@/components/ProviderAddress.vue';
import { t } from '@/core/i18n';
import { repoUrl } from '@/core/legal';
const githubPrivacyUrl = 'https://docs.github.com/site-policy/privacy-policies/github-general-privacy-statement';
const sections = [
    { title: 'privacy.storedTitle', text: 'privacy.stored' },
    { title: 'privacy.hostingTitle', text: 'privacy.hosting' },
    { title: 'privacy.shareTitle', text: 'privacy.share' },
    { title: 'privacy.controlTitle', text: 'privacy.control' },
    { title: 'privacy.rightsTitle', text: 'privacy.rights' },
];
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
const __VLS_template = () => {
    void {};
    /** @type {__VLS_StyleScopedClasses['summary']} */ ;
    /** @type {__VLS_StyleScopedClasses['summary']} */ ;
    /** @type {__VLS_StyleScopedClasses['objection']} */ ;
    /** @type {__VLS_StyleScopedClasses['objection']} */ ;
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('privacy.title')),
        // @ts-ignore
        backTo: "/settings",
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('privacy.title')),
        backTo: "/settings",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "page privacy" },
    });
    /** @type {__VLS_StyleScopedClasses['page']} */ ;
    /** @type {__VLS_StyleScopedClasses['privacy']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "card summary" },
    });
    /** @type {__VLS_StyleScopedClasses['card']} */ ;
    /** @type {__VLS_StyleScopedClasses['summary']} */ ;
    const __VLS_5 = AppIcon;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        name: "lock",
        // @ts-ignore
        size: (28),
        // @ts-ignore
        ...{ class: "summary__icon" },
    }));
    const __VLS_7 = __VLS_6({
        name: "lock",
        size: (28),
        ...{ class: "summary__icon" },
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    /** @type {__VLS_StyleScopedClasses['summary__icon']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({});
    (__VLS_unwrap(t, {})[0]('privacy.summaryTitle'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
    (__VLS_unwrap(t, {})[0]('privacy.summary'));
    const __VLS_10 = __VLS_tryAsConstant((__VLS_unwrap(sections, {})[0]));
    for (const [section] of __VLS_vFor(__VLS_nonNull(__VLS_10))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
            key: (section.title),
            ...{ class: "block" },
        });
        /** @type {__VLS_StyleScopedClasses['block']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
            ...{ class: "section-title" },
        });
        /** @type {__VLS_StyleScopedClasses['section-title']} */ ;
        (__VLS_unwrap(t, {})[0](section.title));
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
        (__VLS_unwrap(t, {})[0](section.text));
        if (section.title === 'privacy.hostingTitle') {
            __VLS_asFunctionalElement1(__VLS_intrinsics.a, __VLS_intrinsics.a)({
                href: (__VLS_unwrap(githubPrivacyUrl, {})[0]),
                target: "_blank",
                rel: "noopener",
                ...{ class: "link" },
            });
            /** @type {__VLS_StyleScopedClasses['link']} */ ;
            (__VLS_unwrap(t, {})[0]('privacy.githubPrivacy'));
            const __VLS_11 = AppIcon;
            // @ts-ignore
            const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new {}({
                // @ts-ignore
                name: "external",
                // @ts-ignore
                size: (16),
            }));
            const __VLS_13 = __VLS_12({
                name: "external",
                size: (16),
            }, ...__VLS_functionalComponentArgsRest(__VLS_12));
        }
        // @ts-ignore
        [t, t, t, t, t, t, sections, githubPrivacyUrl,];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "card objection" },
        'aria-labelledby': "privacy-objection",
    });
    /** @type {__VLS_StyleScopedClasses['card']} */ ;
    /** @type {__VLS_StyleScopedClasses['objection']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
        id: "privacy-objection",
    });
    (__VLS_unwrap(t, {})[0]('privacy.objectionTitle'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
    (__VLS_unwrap(t, {})[0]('privacy.objection'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "block" },
    });
    /** @type {__VLS_StyleScopedClasses['block']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
        ...{ class: "section-title" },
    });
    /** @type {__VLS_StyleScopedClasses['section-title']} */ ;
    (__VLS_unwrap(t, {})[0]('privacy.contactTitle'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
    (__VLS_unwrap(t, {})[0]('privacy.contact'));
    const __VLS_16 = ProviderAddress;
    // @ts-ignore
    const __VLS_17 = __VLS_asFunctionalComponent1(__VLS_16, new {}({}));
    const __VLS_18 = __VLS_17({}, ...__VLS_functionalComponentArgsRest(__VLS_17));
    __VLS_asFunctionalElement1(__VLS_intrinsics.br)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.a, __VLS_intrinsics.a)({
        href: (__VLS_unwrap(repoUrl, {})[0]),
        target: "_blank",
        rel: "noopener",
        ...{ class: "link" },
    });
    /** @type {__VLS_StyleScopedClasses['link']} */ ;
    (__VLS_unwrap(t, {})[0]('privacy.projectPage'));
    const __VLS_21 = AppIcon;
    // @ts-ignore
    const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new {}({
        // @ts-ignore
        name: "external",
        // @ts-ignore
        size: (16),
    }));
    const __VLS_23 = __VLS_22({
        name: "external",
        size: (16),
    }, ...__VLS_functionalComponentArgsRest(__VLS_22));
    // @ts-ignore
    [t, t, t, t, t, repoUrl,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
