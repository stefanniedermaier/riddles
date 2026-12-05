/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { nextTick, onBeforeUnmount, ref, watch } from 'vue';
import { ParticleLayer, rand } from '@/core/particles';
import { pickRandom as pick } from '@/core/rng';
import { motionEnabled } from '@/core/theme';
const { defineProps, withDefaults, } = {};
const props = withDefaults(defineProps(), {
    mood: 'win',
    colors: undefined,
});
const COLORS = ['#f2263f', '#ff9412', '#ffd61f', '#2fbd4f', '#3584ff', '#a24bf5', '#ff6fc0', '#ffffff'];
const DURATION_MS = 4200;
const canvas = ref(null);
const running = ref(false);
let layer = null;
let timers = [];
function cannon(fromLeft, width, height) {
    const list = [];
    const scale = Math.max(0.7, Math.min(1.4, height / 800));
    for (let i = 0; i < 70; i++) {
        // Up and towards the middle, with a wide spread.
        const angle = -rand(Math.PI * 0.28, Math.PI * 0.45);
        const speed = rand(700, 1350) * scale;
        const vx = Math.cos(angle) * speed * (fromLeft ? 1 : -1);
        list.push({
            shape: i % 9 === 0 ? 'star' : 'confetti',
            x: fromLeft ? -10 : width + 10,
            y: height + 10,
            vx,
            vy: Math.sin(angle) * speed,
            gravity: 900 * scale,
            drag: 0.45,
            size: i % 9 === 0 ? rand(8, 12) : rand(8, 13),
            life: rand(2.2, 3.4),
            rot: rand(0, Math.PI * 2),
            spin: rand(-9, 9),
            color: pick(props.colors ?? COLORS),
        });
    }
    return list;
}
function rain(width) {
    const list = [];
    for (let i = 0; i < 50; i++) {
        list.push({
            shape: i % 10 === 0 ? 'star' : 'confetti',
            x: rand(0, width),
            y: rand(-60, -10),
            vx: rand(-40, 40),
            vy: rand(80, 200),
            gravity: 120,
            drag: 0.6,
            size: rand(7, 12),
            life: rand(2.6, 3.4),
            rot: rand(0, Math.PI * 2),
            spin: rand(-6, 6),
            color: pick(props.colors ?? COLORS),
        });
    }
    return list;
}
/** Slanted rain streaks falling from above the top edge. */
function shower(width, height, count) {
    const list = [];
    for (let i = 0; i < count; i++) {
        const speed = rand(0.9, 1.25) * height;
        list.push({
            shape: 'spark',
            x: rand(-0.1, 1.1) * width,
            y: rand(-0.25, 0) * height,
            vx: -0.12 * speed,
            vy: speed,
            size: rand(1.6, 2.6),
            life: rand(0.9, 1.4),
            color: pick(['rgba(150,175,210,0.75)', 'rgba(120,145,185,0.7)', 'rgba(200,215,235,0.7)']),
        });
    }
    return list;
}
function stop() {
    timers.forEach(clearTimeout);
    timers = [];
    layer?.destroy();
    layer = null;
    running.value = false;
}
async function start() {
    stop();
    if (!motionEnabled.value || typeof window === 'undefined')
        return;
    running.value = true;
    await nextTick();
    if (!canvas.value)
        return;
    layer = new ParticleLayer(canvas.value);
    const width = window.innerWidth;
    const height = window.innerHeight;
    const fire = (delay, list) => timers.push(setTimeout(() => layer?.spawn(list()), delay));
    if (props.mood === 'lose') {
        for (let i = 0; i < 8; i++)
            fire(200 + i * 220, () => shower(width, height, i < 5 ? 26 : 14));
    }
    else {
        fire(120, () => [...cannon(true, width, height), ...cannon(false, width, height)]);
        fire(650, () => rain(width));
        fire(1300, () => rain(width));
    }
    timers.push(setTimeout(stop, DURATION_MS));
}
watch(() => props.active, (active) => {
    if (active)
        void start();
    else
        stop();
}, { immediate: true });
onBeforeUnmount(stop);
const __VLS_defaults = {
    mood: 'win',
    colors: undefined,
};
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
void {};
const __VLS_dotValueBindings = () => ({
    running: {},
});
const __VLS_template = () => {
    const { running } = __VLS_dotValueBindings();
    void {};
    let __VLS_0;
    /** @ts-ignore @type { | typeof __VLS_components.Teleport | typeof __VLS_components.Teleport} */
    Teleport;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        to: "body",
    }));
    const __VLS_2 = __VLS_1({
        to: "body",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    if (running.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.canvas)({
            ref: "canvas",
            ...{ class: "celebration" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['celebration']} */ ;
    }
    // @ts-ignore
    [running,];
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
