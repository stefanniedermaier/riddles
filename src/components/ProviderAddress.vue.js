import AppIcon from '@/components/AppIcon.vue';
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
void {};
const __VLS_dotValueBindings = () => ({
    provider: {},
});
const __VLS_template = () => {
    const { provider } = __VLS_dotValueBindings();
    void {};
    __VLS_asFunctionalElement1(__VLS_intrinsics.address, __VLS_intrinsics.address)({
        ...{ class: "provider" },
    });
    /** @type {__VLS_StyleScopedClasses['provider']} */ ;
    (provider.value.name);
    __VLS_asFunctionalElement1(__VLS_intrinsics.br)({});
    (provider.value.street);
    __VLS_asFunctionalElement1(__VLS_intrinsics.br)({});
    (provider.value.city);
    __VLS_asFunctionalElement1(__VLS_intrinsics.br)({});
    (__VLS_unwrap(t, {})[0]('legal.country'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.a, __VLS_intrinsics.a)({
        href: (`mailto:${provider.value.email}`),
        ...{ class: "provider__mail" },
    });
    /** @type {__VLS_StyleScopedClasses['provider__mail']} */ ;
    const __VLS_0 = AppIcon;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        name: "mail",
        // @ts-ignore
        size: (16),
    }));
    const __VLS_2 = __VLS_1({
        name: "mail",
        size: (16),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    (provider.value.email);
    // @ts-ignore
    [provider, provider, provider, provider, provider, t,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
