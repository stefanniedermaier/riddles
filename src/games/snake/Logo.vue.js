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
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({});
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        x: "4",
        y: "4",
        width: "56",
        height: "56",
        fill: "var(--color-surface)",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        fill: "color-mix(in srgb, var(--game-snake) 10%, var(--color-surface))",
    });
    const __VLS_0 = __VLS_tryAsConstant((49));
    for (const [i] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.template)({
            key: (i),
        });
        if ((i - 1) % 2 === 0) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
                x: (4 + ((i - 1) % 7) * 8),
                y: (4 + Math.floor((i - 1) / 7) * 8),
                width: "8",
                height: "8",
            });
        }
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M12 52 V40 H28 V24 H42",
        fill: "none",
        stroke: "var(--game-snake)",
        'stroke-width': "9",
        'stroke-linecap': "round",
        'stroke-linejoin': "round",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M12 52 V40 H28 V24 H42",
        fill: "none",
        stroke: "color-mix(in srgb, var(--game-snake) 55%, #fff)",
        'stroke-width': "2.5",
        'stroke-linecap': "round",
        'stroke-linejoin': "round",
        opacity: ".55",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "43",
        cy: "24",
        r: "6.5",
        fill: "color-mix(in srgb, var(--game-snake) 82%, var(--color-text))",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "45",
        cy: "21",
        r: "2",
        fill: "#fff",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "46",
        cy: "21",
        r: "1",
        fill: "#15141b",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "45",
        cy: "27",
        r: "2",
        fill: "#fff",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "46",
        cy: "27",
        r: "1",
        fill: "#15141b",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M51 44 C52 40.5 55 40 56.5 41 C55.5 43 53 43.6 51 44 Z",
        fill: "#3f8f2f",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "51",
        cy: "49",
        r: "5",
        fill: "#d83a2f",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "49.3",
        cy: "47.3",
        r: "1.3",
        fill: "#fff",
        opacity: ".7",
    });
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
