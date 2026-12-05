/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed } from 'vue';
import { RANK_LABELS } from '@/core/cards/cards';
const { defineProps, } = {};
const props = defineProps();
/** Suit shapes in a 10 × 10 box: ♠ ♥ ♦ ♣. */
const SUIT_PATHS = [
    'M5 0C3.4 2.4 0 4.3 0 6.6c0 1.9 1.9 3 3.6 2.2.4-.2.7-.5.9-.8L4 10h2l-.5-2c.2.3.5.6.9.8C8.1 9.6 10 8.5 10 6.6 10 4.3 6.6 2.4 5 0z',
    'M5 9.6C3 7.8 0 5.6 0 3.2 0 1.4 1.3 0 3 0c.9 0 1.6.5 2 1.2C5.4.5 6.1 0 7 0c1.7 0 3 1.4 3 3.2 0 2.4-3 4.6-5 6.4z',
    'M5 0l4 5-4 5-4-5z',
    'M5 .2a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 1 1 0-4.8zM2.5 3.6a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 1 1 0-4.8zm5 0a2.4 2.4 0 1 1 0 4.8 2.4 2.4 0 1 1 0-4.8zM4.3 6h1.4l.8 4h-3z',
];
/** Colours on the white card face, all ≥ 4.5:1. */
const COLORS = { black: '#1d1b26', red: '#c0262f', green: '#17773a', blue: '#1d5fc9' };
const color = computed(() => {
    const suit = props.card?.suit ?? 0;
    if (props.fourColor && suit === 3)
        return COLORS.green;
    if (props.fourColor && suit === 2)
        return COLORS.blue;
    return suit === 1 || suit === 2 ? COLORS.red : COLORS.black;
});
const rank = computed(() => (props.card ? RANK_LABELS[props.card.rank] : ''));
const path = computed(() => (props.card ? SUIT_PATHS[props.card.suit] : ''));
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
    rank: {},
});
const __VLS_template = () => {
    const { rank } = __VLS_dotValueBindings();
    void {};
    __VLS_asFunctionalElement1(__VLS_intrinsics.svg, __VLS_intrinsics.svg)({
        ...{ class: "playing-card" },
        viewBox: "0 0 60 84",
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['playing-card']} */ ;
    if (__VLS_ctx.card) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            ...{ class: "playing-card__face" },
            x: "0.75",
            y: "0.75",
            width: "58.5",
            height: "82.5",
            rx: "5",
        });
        /** @type {__VLS_StyleScopedClasses['playing-card__face']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.text, __VLS_intrinsics.text)({
            ...{ class: "playing-card__rank" },
            ...{ class: ({ 'playing-card__rank--wide': rank.value === '10' }) },
            x: "5",
            y: "19",
            fill: (__VLS_unwrap(color, {})[0]),
        });
        /** @type {__VLS_StyleScopedClasses['playing-card__rank']} */ ;
        /** @type {__VLS_StyleScopedClasses['playing-card__rank--wide']} */ ;
        (rank.value);
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: (__VLS_unwrap(path, {})[0]),
            fill: (__VLS_unwrap(color, {})[0]),
            transform: "translate(39 5) scale(1.5)",
        });
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            d: (__VLS_unwrap(path, {})[0]),
            fill: (__VLS_unwrap(color, {})[0]),
            transform: "translate(21 41) scale(2.4)",
        });
    }
    else {
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            ...{ class: "playing-card__back" },
            x: "0.75",
            y: "0.75",
            width: "58.5",
            height: "82.5",
            rx: "5",
        });
        /** @type {__VLS_StyleScopedClasses['playing-card__back']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.rect)({
            ...{ class: "playing-card__inner" },
            x: "5",
            y: "5",
            width: "50",
            height: "74",
            rx: "3",
        });
        /** @type {__VLS_StyleScopedClasses['playing-card__inner']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.path)({
            ...{ class: "playing-card__pattern" },
            d: "M30 14l12 14-12 14-12-14zM30 42l12 14-12 14-12-14z",
        });
        /** @type {__VLS_StyleScopedClasses['playing-card__pattern']} */ ;
    }
    // @ts-ignore
    [card, rank, rank, color, color, color, path, path,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
