/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { t } from '@/core/i18n';
const { defineProps, defineEmits, withDefaults, } = {};
const __VLS_props = withDefaults(defineProps(), { label: undefined });
const emit = defineEmits();
const BUTTONS = [
    { direction: 'up', points: '12,6 19,16 5,16' },
    { direction: 'left', points: '6,12 16,5 16,19' },
    { direction: 'right', points: '18,12 8,5 8,19' },
    { direction: 'down', points: '12,18 5,8 19,8' },
];
const __VLS_defaults = { label: undefined };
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
    /** @type {__VLS_StyleScopedClasses['pad__button']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "pad" },
        role: "group",
        'aria-label': (__VLS_ctx.label ?? __VLS_unwrap(t, {})[0]('common.arcade.pad')),
        ...{ style: ({ '--pad-accent': `var(--game-${__VLS_ctx.game})` }) },
    });
    /** @type {__VLS_StyleScopedClasses['pad']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(BUTTONS, {})[0]));
    for (const [button] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onPointerdown: (...[$event]) => {
                    void $event;
                    return (__VLS_unwrap(emit, {})[0]('turn', button.direction));
                    // @ts-ignore
                    [label, t, game, BUTTONS, emit,];
                } },
            ...{ onClick: (...[$event]) => {
                    void $event;
                    return ($event.detail === 0 && __VLS_unwrap(emit, {})[0]('turn', button.direction));
                    // @ts-ignore
                    [emit,];
                } },
            key: (button.direction),
            type: "button",
            ...{ class: "pad__button md-ripple-target" },
            ...{ class: (`pad__button--${button.direction}`) },
            'aria-label': (__VLS_unwrap(t, {})[0](`common.arcade.${button.direction}`)),
        });
        /** @type {__VLS_StyleScopedClasses['pad__button']} */ ;
        /** @type {__VLS_StyleScopedClasses['md-ripple-target']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
            viewBox: "0 0 24 24",
            'aria-hidden': "true",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.polygon)({
            points: (button.points),
        });
        // @ts-ignore
        [t,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
    props: {},
});
export default {};
