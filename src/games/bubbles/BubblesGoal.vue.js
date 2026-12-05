/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import BubbleArt from './BubbleArt.vue';
import BubbleDefs from './BubbleDefs.vue';
import { COLOR_KEYS } from './colors';
import { goalReached } from './logic/engine';
import { getLevel } from './logic/levels';
import { EMPTY } from './logic/types';
const { defineProps, } = {};
const props = defineProps();
const ids = `bubbles-goal-${useId()}`;
const text = computed(() => {
    const goal = props.run.goal;
    switch (goal?.type) {
        case 'clear':
            return t('bubbles.goals.clear');
        case 'free':
            return t('bubbles.goals.free');
        case 'color':
            return t('bubbles.goals.color', {
                count: goal.count,
                color: t(`bubbles.colors.${COLOR_KEYS[goal.color]}`),
            });
        case 'score':
            return t('bubbles.goals.score', { target: formatNumber(goal.target) });
        default:
            return '';
    }
});
const progress = computed(() => {
    const { goal, progress, cells, score } = props.run;
    switch (goal?.type) {
        case 'clear':
            return formatNumber(cells.filter((value) => value !== EMPTY).length);
        case 'free':
        case 'color':
            return `${formatNumber(Math.min(progress, goal.count))} / ${formatNumber(goal.count)}`;
        case 'score':
            return `${formatNumber(Math.min(score, goal.target))} / ${formatNumber(goal.target)}`;
        default:
            return '';
    }
});
const done = computed(() => goalReached(props.run));
/** How far the goal is: `value` of `total` (bubbles removed for "clear", points for "score"). */
const amount = computed(() => {
    const { goal, progress, cells, score, level } = props.run;
    switch (goal?.type) {
        case 'clear': {
            const total = getLevel(level).cells.filter((value) => value !== EMPTY).length;
            return { value: total - cells.filter((value) => value !== EMPTY).length, total };
        }
        case 'free':
        case 'color':
            return { value: progress, total: goal.count };
        case 'score':
            return { value: score, total: goal.target };
        default:
            return { value: 0, total: 1 };
    }
});
const fraction = computed(() => Math.min(1, Math.max(0, amount.value.value / Math.max(1, amount.value.total))));
/** The last gain, shown as a chip flying up (re-keyed per gain). */
const gain = ref(null);
const pulse = ref(0);
let gains = 0;
let timer;
watch(() => amount.value.value, (value, before) => {
    if (value <= before)
        return;
    // "clear" and "score" grow by many at once: only the colour and marked goals show the number.
    const type = props.run.goal?.type;
    const text = type === 'free' || type === 'color' ? `+${formatNumber(Math.min(value, amount.value.total) - before)}` : '';
    pulse.value++;
    if (!text)
        return;
    gain.value = { id: ++gains, text };
    clearTimeout(timer);
    timer = setTimeout(() => (gain.value = null), 1000);
});
onBeforeUnmount(() => clearTimeout(timer));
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
void {};
const __VLS_dotValueBindings = () => ({
    gain: {},
});
const __VLS_template = () => {
    const { gain } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['goal__bar']} */ ;
    /** @type {__VLS_StyleScopedClasses['goal--done']} */ ;
    /** @type {__VLS_StyleScopedClasses['goal__bar']} */ ;
    /** @type {__VLS_StyleScopedClasses['goal__flash']} */ ;
    /** @type {__VLS_StyleScopedClasses['goal__jump']} */ ;
    /** @type {__VLS_StyleScopedClasses['goal__gain']} */ ;
    /** @type {__VLS_StyleScopedClasses['goal__gain']} */ ;
    /** @type {__VLS_StyleScopedClasses['goal__bar']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "goal bx-panel" },
        ...{ class: ({ 'goal--done': __VLS_unwrap(done, {})[0] }) },
    });
    /** @type {__VLS_StyleScopedClasses['goal']} */ ;
    /** @type {__VLS_StyleScopedClasses['bx-panel']} */ ;
    /** @type {__VLS_StyleScopedClasses['goal--done']} */ ;
    if (__VLS_unwrap(pulse, {})[0] > 0) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
            key: (`flash-${__VLS_unwrap(pulse, {})[0]}`),
            ...{ class: "goal__flash" },
            ...{ class: ({ 'goal__flash--done': __VLS_unwrap(done, {})[0] }) },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['goal__flash']} */ ;
        /** @type {__VLS_StyleScopedClasses['goal__flash--done']} */ ;
    }
    if (__VLS_ctx.run.goal?.type === 'color') {
        __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
            key: (`bubble-${__VLS_unwrap(pulse, {})[0]}`),
            ...{ class: "goal__bubble" },
            ...{ class: ({ 'goal__jump': __VLS_unwrap(pulse, {})[0] > 0 }) },
            viewBox: "-0.55 -0.55 1.1 1.1",
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['goal__bubble']} */ ;
        /** @type {__VLS_StyleScopedClasses['goal__jump']} */ ;
        const __VLS_0 = BubbleDefs;
        // @ts-ignore
        const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
            // @ts-ignore
            ids: (__VLS_unwrap(ids, {})[0]),
        }));
        const __VLS_2 = __VLS_1({
            ids: (__VLS_unwrap(ids, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_1));
        const __VLS_5 = BubbleArt;
        // @ts-ignore
        const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
            // @ts-ignore
            value: (__VLS_ctx.run.goal.color),
            // @ts-ignore
            x: (0),
            // @ts-ignore
            y: (0),
            // @ts-ignore
            symbols: (__VLS_ctx.symbols),
            // @ts-ignore
            ids: (__VLS_unwrap(ids, {})[0]),
            // @ts-ignore
            halo: (false),
        }));
        const __VLS_7 = __VLS_6({
            value: (__VLS_ctx.run.goal.color),
            x: (0),
            y: (0),
            symbols: (__VLS_ctx.symbols),
            ids: (__VLS_unwrap(ids, {})[0]),
            halo: (false),
        }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "goal__label bx-label" },
    });
    /** @type {__VLS_StyleScopedClasses['goal__label']} */ ;
    /** @type {__VLS_StyleScopedClasses['bx-label']} */ ;
    (__VLS_unwrap(t, {})[0]('bubbles.play.goal'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "goal__text" },
    });
    /** @type {__VLS_StyleScopedClasses['goal__text']} */ ;
    (__VLS_unwrap(text, {})[0]);
    __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
        key: (`progress-${__VLS_unwrap(pulse, {})[0]}`),
        ...{ class: "goal__progress bx-value tabular" },
        ...{ class: ({ 'goal__jump': __VLS_unwrap(pulse, {})[0] > 0 }) },
    });
    /** @type {__VLS_StyleScopedClasses['goal__progress']} */ ;
    /** @type {__VLS_StyleScopedClasses['bx-value']} */ ;
    /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
    /** @type {__VLS_StyleScopedClasses['goal__jump']} */ ;
    (__VLS_unwrap(progress, {})[0]);
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "goal__bar" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['goal__bar']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.i)({
        ...{ style: ({ transform: `scaleX(${__VLS_unwrap(fraction, {})[0]})` }) },
    });
    if (gain.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            key: (gain.value.id),
            ...{ class: "goal__gain" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['goal__gain']} */ ;
        (gain.value.text);
    }
    // @ts-ignore
    [done, done, pulse, pulse, pulse, pulse, pulse, pulse, run, run, ids, ids, symbols, t, text, progress, fraction, gain, gain, gain,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
