/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
const { defineProps, withDefaults, } = {};
const __VLS_props = withDefaults(defineProps(), { maxWidth: '520px' });
const __VLS_defaults = { maxWidth: '520px' };
void __VLS_defaults;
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
    /** @type {__VLS_StyleScopedClasses['hud__value--bump']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "hud" },
        ...{ style: ({ '--hud-accent': `var(--game-${__VLS_ctx.game})`, '--hud-width': __VLS_ctx.maxWidth }) },
    });
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_ctx.stats));
    for (const [stat] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            key: (stat.label),
            ...{ class: "hud__stat" },
            ...{ class: ({ 'hud__stat--accent': stat.accent }) },
        });
        /** @type {__VLS_StyleScopedClasses['hud__stat']} */ ;
        /** @type {__VLS_StyleScopedClasses['hud__stat--accent']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__label" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
        (stat.label);
        __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
            key: (stat.bump),
            ...{ class: "hud__value tabular" },
            ...{ class: ({ 'hud__value--bump': stat.bump !== undefined && stat.bump > 0 }) },
        });
        /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        /** @type {__VLS_StyleScopedClasses['hud__value--bump']} */ ;
        (stat.value);
        // @ts-ignore
        [game, maxWidth, stats,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
    props: {},
});
export default {};
