/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { useId } from 'vue';
import { t } from '@/core/i18n';
import BubbleArt from './BubbleArt.vue';
import BubbleDefs from './BubbleDefs.vue';
import { chosenControls } from './options';
import { BOMB, RAINBOW, STONE } from './logic/types';
/** How to play Bubbles (lobby expander and in-game rules dialog), with a legend of the specials. */
const ids = `bubbles-rules-${useId()}`;
const LEGEND = [
    { value: BOMB, marked: false, key: 'bomb' },
    { value: RAINBOW, marked: false, key: 'rainbow' },
    { value: STONE, marked: false, key: 'stone' },
    { value: 4, marked: true, key: 'marked' },
];
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
const __VLS_template = () => {
    void {};
    /** @type {__VLS_StyleScopedClasses['rules-text']} */ ;
    /** @type {__VLS_StyleScopedClasses['rules-text']} */ ;
    /** @type {__VLS_StyleScopedClasses['legend']} */ ;
    /** @type {__VLS_StyleScopedClasses['legend']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "rules-text" },
    });
    /** @type {__VLS_StyleScopedClasses['rules-text']} */ ;
    (__VLS_unwrap(t, {})[0](`bubbles.lobby.howToAim.${__VLS_unwrap(chosenControls, {})[0]}`));
    (__VLS_unwrap(t, {})[0]('bubbles.lobby.howTo'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "rules-text" },
    });
    /** @type {__VLS_StyleScopedClasses['rules-text']} */ ;
    (__VLS_unwrap(t, {})[0]('bubbles.lobby.howToModes'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "rules-text" },
    });
    /** @type {__VLS_StyleScopedClasses['rules-text']} */ ;
    (__VLS_unwrap(t, {})[0]('bubbles.lobby.howToSpecials'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.ul, __VLS_intrinsics.ul)({
        ...{ class: "legend" },
    });
    /** @type {__VLS_StyleScopedClasses['legend']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(LEGEND, {})[0]));
    for (const [item] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
            key: (item.key),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
            viewBox: "-0.75 -0.75 1.5 1.5",
            'aria-hidden': "true",
        });
        const __VLS_1 = BubbleDefs;
        // @ts-ignore
        const __VLS_2 = __VLS_asFunctionalComponent1(__VLS_1, new {}({
            // @ts-ignore
            ids: (__VLS_unwrap(ids, {})[0]),
        }));
        const __VLS_3 = __VLS_2({
            ids: (__VLS_unwrap(ids, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_2));
        const __VLS_6 = BubbleArt;
        // @ts-ignore
        const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new {}({
            // @ts-ignore
            value: (item.value),
            // @ts-ignore
            x: (0),
            // @ts-ignore
            y: (0),
            // @ts-ignore
            ids: (__VLS_unwrap(ids, {})[0]),
            // @ts-ignore
            marked: (item.marked),
        }));
        const __VLS_8 = __VLS_7({
            value: (item.value),
            x: (0),
            y: (0),
            ids: (__VLS_unwrap(ids, {})[0]),
            marked: (item.marked),
        }, ...__VLS_functionalComponentArgsRest(__VLS_7));
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
        (__VLS_unwrap(t, {})[0](`bubbles.legend.${item.key}`));
        // @ts-ignore
        [t, t, t, t, t, chosenControls, LEGEND, ids, ids,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
