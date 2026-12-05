/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, nextTick, ref, watch } from 'vue';
import { t } from '@/core/i18n';
import CodePeg from './CodePeg.vue';
import { score } from './logic/logic';
const { defineProps, defineEmits, } = {};
const props = defineProps();
const emit = defineEmits();
const rowsEl = ref(null);
const rows = computed(() => props.guesses.map((guess, index) => {
    const feedback = score(props.code, guess);
    const dots = Array.from({ length: props.params.positions }, (_, i) => i < feedback.exact ? 'exact' : i < feedback.exact + feedback.partial ? 'partial' : 'none');
    return { index, guess, feedback, dots };
}));
/** Read out by screen readers after each guess (the new row is not focused). */
const announcement = computed(() => {
    const last = rows.value.at(-1);
    return last
        ? `${t('codebreaker.play.row', { n: last.index + 1 })}: ${t('codebreaker.play.feedback', { ...last.feedback })}`
        : '';
});
const colorName = (color) => t(`codebreaker.colorNames.c${color}`);
function rowLabel(guess, index) {
    return `${t('codebreaker.play.row', { n: index + 1 })}: ${guess.map(colorName).join(', ')}`;
}
// The newest row stays in view (after a guess, and when a saved game is resumed).
watch(() => props.guesses.length, () => void nextTick(() => {
    const el = rowsEl.value;
    if (el)
        el.scrollTop = el.scrollHeight;
}), { immediate: true });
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
    /** @type {__VLS_StyleScopedClasses['palette__btn']} */ ;
    /** @type {__VLS_StyleScopedClasses['secret']} */ ;
    /** @type {__VLS_StyleScopedClasses['palette']} */ ;
    /** @type {__VLS_StyleScopedClasses['mark']} */ ;
    /** @type {__VLS_StyleScopedClasses['dots']} */ ;
    /** @type {__VLS_StyleScopedClasses['mark']} */ ;
    /** @type {__VLS_StyleScopedClasses['row--current']} */ ;
    /** @type {__VLS_StyleScopedClasses['mark']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "board" },
        ...{ style: ({
                '--positions': __VLS_ctx.params.positions,
                '--dot-cols': Math.ceil(__VLS_ctx.params.positions / 2),
                '--palette-cols': __VLS_ctx.params.colors <= 6 ? __VLS_ctx.params.colors : Math.ceil(__VLS_ctx.params.colors / 2),
            }) },
    });
    /** @type {__VLS_StyleScopedClasses['board']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "secret" },
        ...{ class: ({ 'mark': __VLS_ctx.mark?.secret }) },
        role: "group",
        'aria-label': (__VLS_unwrap(t, {})[0]('codebreaker.play.secret')),
    });
    /** @type {__VLS_StyleScopedClasses['secret']} */ ;
    /** @type {__VLS_StyleScopedClasses['mark']} */ ;
    const __VLS_0 = __VLS_tryAsConstant((__VLS_ctx.code));
    for (const [color, i] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            key: (i),
            ...{ class: "secret__peg" },
            role: "img",
            'aria-label': (__VLS_ctx.revealed ? __VLS_unwrap(colorName, {})[0](color) : __VLS_unwrap(t, {})[0]('codebreaker.play.hidden')),
        });
        /** @type {__VLS_StyleScopedClasses['secret__peg']} */ ;
        const __VLS_1 = CodePeg;
        // @ts-ignore
        const __VLS_2 = __VLS_asFunctionalComponent1(__VLS_1, new {}({
            // @ts-ignore
            color: (color),
            // @ts-ignore
            hidden: (!__VLS_ctx.revealed),
        }));
        const __VLS_3 = __VLS_2({
            color: (color),
            hidden: (!__VLS_ctx.revealed),
        }, ...__VLS_functionalComponentArgsRest(__VLS_2));
        // @ts-ignore
        [params, params, params, params, params, mark, t, t, code, revealed, revealed, colorName,];
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.ol, __VLS_intrinsics.ol)({
        ref: "rowsEl",
        ...{ class: "rows" },
    });
    /** @type {__VLS_StyleScopedClasses['rows']} */ ;
    const __VLS_6 = __VLS_tryAsConstant((__VLS_unwrap(rows, {})[0]));
    for (const [row] of __VLS_vFor(__VLS_nonNull(__VLS_6))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
            key: (row.index),
            ...{ class: "row" },
            'aria-label': (rowLabel(row.guess, row.index)),
        });
        /** @type {__VLS_StyleScopedClasses['row']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "row__n" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['row__n']} */ ;
        (row.index + 1);
        const __VLS_7 = __VLS_tryAsConstant((row.guess));
        for (const [color, i] of __VLS_vFor(__VLS_nonNull(__VLS_7))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                key: (i),
                ...{ class: "row__peg" },
                'aria-hidden': "true",
            });
            /** @type {__VLS_StyleScopedClasses['row__peg']} */ ;
            const __VLS_8 = CodePeg;
            // @ts-ignore
            const __VLS_9 = __VLS_asFunctionalComponent1(__VLS_8, new {}({
                // @ts-ignore
                color: (color),
            }));
            const __VLS_10 = __VLS_9({
                color: (color),
            }, ...__VLS_functionalComponentArgsRest(__VLS_9));
            // @ts-ignore
            [rows,];
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "dots" },
            ...{ class: ({ 'mark': __VLS_ctx.mark?.dots === row.index }) },
            role: "img",
            'aria-label': (__VLS_unwrap(t, {})[0]('codebreaker.play.feedback', { exact: row.feedback.exact, partial: row.feedback.partial })),
        });
        /** @type {__VLS_StyleScopedClasses['dots']} */ ;
        /** @type {__VLS_StyleScopedClasses['mark']} */ ;
        const __VLS_13 = __VLS_tryAsConstant((row.dots));
        for (const [dot, i] of __VLS_vFor(__VLS_nonNull(__VLS_13))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                key: (i),
                ...{ class: "dot" },
                ...{ class: (`dot--${dot}`) },
            });
            /** @type {__VLS_StyleScopedClasses['dot']} */ ;
            // @ts-ignore
            [mark, t,];
        }
        // @ts-ignore
        [];
    }
    if (__VLS_ctx.playing) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
            ...{ class: "row row--current" },
            ...{ class: ({ 'row--contradicts': __VLS_ctx.contradicts, 'mark': __VLS_ctx.mark?.entry }) },
        });
        /** @type {__VLS_StyleScopedClasses['row']} */ ;
        /** @type {__VLS_StyleScopedClasses['row--current']} */ ;
        /** @type {__VLS_StyleScopedClasses['row--contradicts']} */ ;
        /** @type {__VLS_StyleScopedClasses['mark']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "row__n" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['row__n']} */ ;
        (__VLS_ctx.guesses.length + 1);
        const __VLS_14 = __VLS_tryAsConstant((__VLS_ctx.current));
        for (const [color, i] of __VLS_vFor(__VLS_nonNull(__VLS_14))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (...[$event]) => {
                        void $event;
                        if (!(__VLS_ctx.playing))
                            throw 0;
                        return (__VLS_unwrap(emit, {})[0]('tapSlot', i));
                        // @ts-ignore
                        [mark, playing, contradicts, guesses, current, emit,];
                    } },
                key: (i),
                type: "button",
                ...{ class: "row__peg slot" },
                ...{ class: ({ 'slot--selected': __VLS_ctx.selectedSlot === i }) },
                'aria-label': (`${__VLS_unwrap(t, {})[0]('codebreaker.play.slot', { n: i + 1 })}: ${color === null ? __VLS_unwrap(t, {})[0]('codebreaker.play.emptySlot') : __VLS_unwrap(colorName, {})[0](color)}`),
                'aria-pressed': (__VLS_ctx.selectedSlot === i),
            });
            /** @type {__VLS_StyleScopedClasses['row__peg']} */ ;
            /** @type {__VLS_StyleScopedClasses['slot']} */ ;
            /** @type {__VLS_StyleScopedClasses['slot--selected']} */ ;
            const __VLS_15 = CodePeg;
            // @ts-ignore
            const __VLS_16 = __VLS_asFunctionalComponent1(__VLS_15, new {}({
                // @ts-ignore
                color: (color),
            }));
            const __VLS_17 = __VLS_16({
                color: (color),
            }, ...__VLS_functionalComponentArgsRest(__VLS_16));
            // @ts-ignore
            [t, t, colorName, selectedSlot, selectedSlot,];
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
            ...{ class: "dots" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['dots']} */ ;
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "visually-hidden" },
        'aria-live': "polite",
    });
    /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
    (__VLS_unwrap(announcement, {})[0]);
    if (__VLS_ctx.contradicts) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "warning" },
            role: "status",
        });
        /** @type {__VLS_StyleScopedClasses['warning']} */ ;
        (__VLS_unwrap(t, {})[0]('codebreaker.play.contradicts'));
    }
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "palette" },
        ...{ class: ({ 'mark': __VLS_ctx.mark?.entry }) },
        role: "group",
        'aria-label': (__VLS_unwrap(t, {})[0]('codebreaker.play.colors')),
    });
    /** @type {__VLS_StyleScopedClasses['palette']} */ ;
    /** @type {__VLS_StyleScopedClasses['mark']} */ ;
    const __VLS_20 = __VLS_tryAsConstant((__VLS_ctx.params.colors));
    for (const [c] of __VLS_vFor(__VLS_nonNull(__VLS_20))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
            ...{ onClick: (...[$event]) => {
                    void $event;
                    return (__VLS_unwrap(emit, {})[0]('pick', c - 1));
                    // @ts-ignore
                    [params, mark, t, t, contradicts, emit, announcement,];
                } },
            key: (c),
            type: "button",
            ...{ class: "palette__btn" },
            'aria-label': (__VLS_unwrap(colorName, {})[0](c - 1)),
            disabled: (!__VLS_ctx.playing),
        });
        /** @type {__VLS_StyleScopedClasses['palette__btn']} */ ;
        const __VLS_21 = CodePeg;
        // @ts-ignore
        const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new {}({
            // @ts-ignore
            color: (c - 1),
        }));
        const __VLS_23 = __VLS_22({
            color: (c - 1),
        }, ...__VLS_functionalComponentArgsRest(__VLS_22));
        // @ts-ignore
        [colorName, playing,];
    }
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeEmits: {},
    __typeProps: {},
});
export default {};
