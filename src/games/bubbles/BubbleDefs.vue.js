/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { ORB_COLORS } from './colors';
const { defineProps, } = {};
const __VLS_props = defineProps();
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
    __VLS_asFunctionalElement1(__VLS_intrinsics.defs, __VLS_intrinsics.defs)({});
    const __VLS_0 = __VLS_tryAsConstant((__VLS_unwrap(ORB_COLORS, {})[0]));
    for (const [c, n] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.template)({
            key: (n),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.radialGradient, __VLS_intrinsics.radialGradient)({
            id: (`${__VLS_ctx.ids}-orb-${n}`),
            cx: "0.4",
            cy: "0.36",
            r: "0.68",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
            offset: "0",
            'stop-color': (c.light),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
            offset: "0.38",
            'stop-color': (c.main),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
            offset: "0.86",
            'stop-color': (c.deep),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
            offset: "1",
            'stop-color': (c.main),
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.radialGradient, __VLS_intrinsics.radialGradient)({
            id: (`${__VLS_ctx.ids}-halo-${n}`),
            r: "0.5",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
            offset: "0.62",
            'stop-color': (c.main),
            'stop-opacity': "0.5",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
            offset: "1",
            'stop-color': (c.main),
            'stop-opacity': "0",
        });
        // @ts-ignore
        [ORB_COLORS, ids, ids,];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.radialGradient, __VLS_intrinsics.radialGradient)({
        id: (`${__VLS_ctx.ids}-spec`),
        cx: "0.34",
        cy: "0.28",
        r: "0.42",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0",
        'stop-color': "#fff",
        'stop-opacity': "0.95",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0.45",
        'stop-color': "#fff",
        'stop-opacity': "0.28",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "1",
        'stop-color': "#fff",
        'stop-opacity': "0",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.radialGradient, __VLS_intrinsics.radialGradient)({
        id: (`${__VLS_ctx.ids}-rock`),
        cx: "0.38",
        cy: "0.34",
        r: "0.7",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0",
        'stop-color': "#b9aea4",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0.55",
        'stop-color': "#7a6f69",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "1",
        'stop-color': "#3a3333",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.radialGradient, __VLS_intrinsics.radialGradient)({
        id: (`${__VLS_ctx.ids}-mine`),
        cx: "0.38",
        cy: "0.34",
        r: "0.7",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0",
        'stop-color': "#8f9ab8",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0.5",
        'stop-color': "#3a4160",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "1",
        'stop-color': "#11142a",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.radialGradient, __VLS_intrinsics.radialGradient)({
        id: (`${__VLS_ctx.ids}-core`),
        r: "0.5",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0",
        'stop-color': "#fff",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "0.45",
        'stop-color': "#fff",
        'stop-opacity': "0.85",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.stop)({
        offset: "1",
        'stop-color': "#fff",
        'stop-opacity': "0",
    });
    // @ts-ignore
    [ids, ids, ids, ids,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
