/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, useId } from 'vue';
import { logoOf } from '@/games/logos';
import { ensureLogoDefs, LOGO_CLIPS, LOGO_GRADIENT_IDS } from './logoIds';
const { defineProps, } = {};
const props = defineProps();
const logo = computed(() => logoOf(props.game));
ensureLogoDefs();
/** Shared gradient ids plus this logo's own clip path ids (unique on the page). */
const uid = useId();
const ids = {
    ...LOGO_GRADIENT_IDS,
    ...Object.fromEntries(LOGO_CLIPS.map((name) => [name, `art-${name}-${uid}`])),
};
const __VLS_ctx = {
    ...{},
    ...{},
    ...{},
};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
void {};
void {};
const __VLS_dotValueBindings = () => ({
    ids: {},
});
const __VLS_template = () => {
    const { ids } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['game-art__glaze']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "game-art" },
        viewBox: "0 0 64 64",
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['game-art']} */ ;
    const __VLS_0 = (__VLS_unwrap(logo, {})[0]);
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        ids: (ids.value),
    }));
    const __VLS_2 = __VLS_1({
        ids: (ids.value),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M4 4h56v18Q32 30 4 22z",
        fill: (`url(#${ids.value.glaze})`),
        ...{ class: "game-art__glaze" },
    });
    /** @type {__VLS_StyleScopedClasses['game-art__glaze']} */ ;
    // @ts-ignore
    [logo, ids, ids,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
