const { defineProps, } = {};
const __VLS_props = defineProps();
/*
 * A real 4 × 4 maze (cells of 11.5 on the floor from 9 to 55): the ball in the top left
 * corner, the goal in the bottom right one. The way winds right along the top, back through
 * the middle and along the bottom; the dead end above the goal holds a hole.
 */
const WALLS = 'M20.5 9V20.5M43.5 20.5H32V32M9 32H32M43.5 32V43.5M20.5 43.5H55';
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
        rx: "6",
        fill: "#6e4421",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
        x: "9",
        y: "9",
        width: "46",
        height: "46",
        rx: "2",
        fill: "#e2bd86",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        stroke: "#c89a5e",
        'stroke-width': "0.8",
        fill: "none",
        opacity: ".7",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M9 15c12-3 24 3 46-1M9 27c14 2 28-3 46 1M9 39c10-2 30 3 46-1M9 51c12 1 26-2 46 0",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "49.25",
        cy: "49.25",
        r: "4.6",
        fill: "#b07a00",
        stroke: "rgb(60 30 0 / 55%)",
        'stroke-width': ".4",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M45.2 47.6a4.6 4.6 0 0 1 7.4-2.3",
        fill: "none",
        stroke: "#fff1b0",
        'stroke-width': "1",
        'stroke-linecap': "round",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "49.25",
        cy: "49.25",
        r: "3.4",
        fill: "#ffcf3f",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "49.25",
        cy: "50.2",
        r: "2",
        fill: "#fff1b0",
        opacity: ".6",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: "M49.25 47.28L49.77 48.67L51.25 48.73L50.09 49.66L50.49 51.09L49.25 50.27L48.01 51.09L48.41 49.66L47.25 48.73L48.73 48.67Z",
        fill: "#8a4b00",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "49.25",
        cy: "37.75",
        r: "3",
        fill: "#120b06",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        stroke: "rgb(60 30 5 / 30%)",
        'stroke-width': "3.6",
        'stroke-linecap': "round",
        fill: "none",
        transform: "translate(0.7 1)",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: (__VLS_unwrap(WALLS, {})[0]),
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        stroke: "#7b4a22",
        'stroke-width': "2.8",
        'stroke-linecap': "round",
        fill: "none",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: (__VLS_unwrap(WALLS, {})[0]),
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.g, __VLS_intrinsics.g)({
        stroke: "#b07c43",
        'stroke-width': "0.9",
        'stroke-linecap': "round",
        fill: "none",
        transform: "translate(-0.6 -0.6)",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
        d: (__VLS_unwrap(WALLS, {})[0]),
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.ellipse)({
        cx: "15.6",
        cy: "16.2",
        rx: "4",
        ry: "3.7",
        fill: "rgb(40 20 0 / 30%)",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "14.75",
        cy: "14.75",
        r: "3.8",
        fill: "#9aa5b1",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "14.75",
        cy: "14.75",
        r: "3.8",
        fill: (`url(#${__VLS_ctx.ids.glaze})`),
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "13.4",
        cy: "13.3",
        r: "1.2",
        fill: "#fff",
    });
    __VLS_asFunctionalElement1(__VLS_intrinsics.circle)({
        cx: "14.75",
        cy: "14.75",
        r: "3.8",
        fill: "none",
        stroke: "#3a434d",
        'stroke-width': ".7",
    });
    // @ts-ignore
    [WALLS, WALLS, WALLS, ids,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
