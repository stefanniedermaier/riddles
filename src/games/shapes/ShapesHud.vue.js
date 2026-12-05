/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed } from 'vue';
import AppIcon from '@/components/AppIcon.vue';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { TIME_LIMIT_MS } from './logic/modes';
import { ITEM_KIND } from './logic/types';
import ObstacleArt from './ObstacleArt.vue';
import PotArt from './PotArt.vue';
import ShapePiece from './ShapePiece.vue';
const { defineProps, } = {};
const props = defineProps();
const seconds = computed(() => Math.ceil((props.remainingMs ?? 0) / 1000));
const timeFraction = computed(() => Math.min(1, (props.remainingMs ?? 0) / TIME_LIMIT_MS));
const lowTime = computed(() => (props.remainingMs ?? 0) <= 10_000);
const lowMoves = computed(() => (props.movesLeft ?? 0) <= 3);
function goalLabel(status) {
    const goal = status.goal;
    switch (goal.type) {
        case 'score':
            return t('shapes.goals.score', { target: formatNumber(goal.target) });
        case 'collect':
            return t('shapes.goals.collect', {
                count: goal.count,
                shape: t(`shapes.kinds.k${goal.kind}`),
            });
        case 'specials':
            return t('shapes.goals.specials', { count: goal.count });
        default:
            return t(`shapes.goals.${goal.type}`, { count: goal.count });
    }
}
function goalA11y(status) {
    const progress = status.done
        ? t('shapes.goals.done')
        : t('shapes.goals.progress', { current: status.current, target: status.target });
    return `${goalLabel(status)}: ${progress}`;
}
const fmt = (status, value) => status.goal.type === 'score' ? formatNumber(value) : String(value);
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
    void {};
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    /** @type {__VLS_StyleScopedClasses['plate']} */ ;
    /** @type {__VLS_StyleScopedClasses['goal__chain']} */ ;
    /** @type {__VLS_StyleScopedClasses['goal__count']} */ ;
    /** @type {__VLS_StyleScopedClasses['goal--done']} */ ;
    /** @type {__VLS_StyleScopedClasses['goal__fill']} */ ;
    /** @type {__VLS_StyleScopedClasses['level-score']} */ ;
    /** @type {__VLS_StyleScopedClasses['score-bump']} */ ;
    /** @type {__VLS_StyleScopedClasses['moves--low']} */ ;
    /** @type {__VLS_StyleScopedClasses['goal__check']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "hud" },
        ...{ class: ({ 'hud--levels': __VLS_ctx.mode === 'levels' }) },
    });
    /** @type {__VLS_StyleScopedClasses['hud']} */ ;
    /** @type {__VLS_StyleScopedClasses['hud--levels']} */ ;
    if (__VLS_ctx.mode !== 'levels') {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "hud__row" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__row']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "hud__stat plate" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__stat']} */ ;
        /** @type {__VLS_StyleScopedClasses['plate']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "hud__label" },
        });
        /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
        (__VLS_unwrap(t, {})[0]('shapes.hud.score'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
            key: (__VLS_ctx.scoreBump),
            ...{ class: "hud__value tabular score-bump" },
            'data-score-target': true,
        });
        /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        /** @type {__VLS_StyleScopedClasses['score-bump']} */ ;
        (__VLS_unwrap(formatNumber, {})[0](__VLS_ctx.score));
        if (__VLS_ctx.mode === 'time') {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "hud__stat hud__stat--end plate" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__stat']} */ ;
            /** @type {__VLS_StyleScopedClasses['hud__stat--end']} */ ;
            /** @type {__VLS_StyleScopedClasses['plate']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                ...{ class: "hud__label" },
            });
            /** @type {__VLS_StyleScopedClasses['hud__label']} */ ;
            (__VLS_unwrap(t, {})[0]('shapes.hud.time'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
                ...{ class: "hud__value tabular" },
                ...{ class: ({ 'hud__value--low': __VLS_unwrap(lowTime, {})[0] }) },
            });
            /** @type {__VLS_StyleScopedClasses['hud__value']} */ ;
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            /** @type {__VLS_StyleScopedClasses['hud__value--low']} */ ;
            (__VLS_unwrap(seconds, {})[0]);
            if (__VLS_ctx.bonusMs) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                    key: (__VLS_ctx.bonusKey),
                    ...{ class: "hud__bonus" },
                });
                /** @type {__VLS_StyleScopedClasses['hud__bonus']} */ ;
                (__VLS_unwrap(t, {})[0]('shapes.hud.bonusTime', { seconds: Math.round(__VLS_ctx.bonusMs / 1000) }));
            }
        }
    }
    if (__VLS_ctx.mode === 'time') {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "timebar" },
            'aria-hidden': "true",
        });
        /** @type {__VLS_StyleScopedClasses['timebar']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div)({
            ...{ class: "timebar__fill" },
            ...{ class: ({ 'timebar__fill--low': __VLS_unwrap(lowTime, {})[0] }) },
            ...{ style: ({ transform: `scaleX(${__VLS_unwrap(timeFraction, {})[0]})` }) },
        });
        /** @type {__VLS_StyleScopedClasses['timebar__fill']} */ ;
        /** @type {__VLS_StyleScopedClasses['timebar__fill--low']} */ ;
    }
    if (__VLS_ctx.mode === 'levels') {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "level-row" },
        });
        /** @type {__VLS_StyleScopedClasses['level-row']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "moves" },
            ...{ class: ({ 'moves--low': __VLS_unwrap(lowMoves, {})[0] }) },
            role: "status",
        });
        /** @type {__VLS_StyleScopedClasses['moves']} */ ;
        /** @type {__VLS_StyleScopedClasses['moves--low']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
            ...{ class: "moves__value tabular" },
        });
        /** @type {__VLS_StyleScopedClasses['moves__value']} */ ;
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        (__VLS_ctx.movesLeft);
        __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
            ...{ class: "moves__label" },
        });
        /** @type {__VLS_StyleScopedClasses['moves__label']} */ ;
        (__VLS_unwrap(t, {})[0]('shapes.hud.movesLeft'));
        if (__VLS_ctx.goals) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.ul, __VLS_intrinsics.ul)({
                ...{ class: "goals plate" },
                'aria-label': (__VLS_unwrap(t, {})[0]('shapes.hud.goals')),
            });
            /** @type {__VLS_StyleScopedClasses['goals']} */ ;
            /** @type {__VLS_StyleScopedClasses['plate']} */ ;
            const __VLS_0 = __VLS_tryAsConstant((__VLS_ctx.goals));
            for (const [status, i] of __VLS_vFor(__VLS_nonNull(__VLS_0))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
                    key: (i),
                    ...{ class: "goal" },
                    ...{ class: ({ 'goal--done': status.done }) },
                    title: (goalLabel(status)),
                });
                /** @type {__VLS_StyleScopedClasses['goal']} */ ;
                /** @type {__VLS_StyleScopedClasses['goal--done']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                    ...{ class: "visually-hidden" },
                });
                /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
                (goalA11y(status));
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                    ...{ class: "goal__icon" },
                    'aria-hidden': "true",
                });
                /** @type {__VLS_StyleScopedClasses['goal__icon']} */ ;
                if (status.goal.type === 'score') {
                    const __VLS_1 = AppIcon;
                    // @ts-ignore
                    const __VLS_2 = __VLS_asFunctionalComponent1(__VLS_1, new {}({
                        // @ts-ignore
                        name: "trophy",
                        // @ts-ignore
                        size: (22),
                    }));
                    const __VLS_3 = __VLS_2({
                        name: "trophy",
                        size: (22),
                    }, ...__VLS_functionalComponentArgsRest(__VLS_2));
                }
                else if (status.goal.type === 'collect') {
                    const __VLS_6 = ShapePiece;
                    // @ts-ignore
                    const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new {}({
                        // @ts-ignore
                        kind: (status.goal.kind),
                        // @ts-ignore
                        special: "none",
                    }));
                    const __VLS_8 = __VLS_7({
                        kind: (status.goal.kind),
                        special: "none",
                    }, ...__VLS_functionalComponentArgsRest(__VLS_7));
                }
                else if (status.goal.type === 'specials') {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                        ...{ class: "goal__specials" },
                    });
                    /** @type {__VLS_StyleScopedClasses['goal__specials']} */ ;
                    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                        ...{ class: "goal__special goal__special--rocket" },
                    });
                    /** @type {__VLS_StyleScopedClasses['goal__special']} */ ;
                    /** @type {__VLS_StyleScopedClasses['goal__special--rocket']} */ ;
                    const __VLS_11 = ShapePiece;
                    // @ts-ignore
                    const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new {}({
                        // @ts-ignore
                        kind: (1),
                        // @ts-ignore
                        special: "line-h",
                    }));
                    const __VLS_13 = __VLS_12({
                        kind: (1),
                        special: "line-h",
                    }, ...__VLS_functionalComponentArgsRest(__VLS_12));
                    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                        ...{ class: "goal__special goal__special--prism" },
                    });
                    /** @type {__VLS_StyleScopedClasses['goal__special']} */ ;
                    /** @type {__VLS_StyleScopedClasses['goal__special--prism']} */ ;
                    const __VLS_16 = ShapePiece;
                    // @ts-ignore
                    const __VLS_17 = __VLS_asFunctionalComponent1(__VLS_16, new {}({
                        // @ts-ignore
                        kind: (-1),
                        // @ts-ignore
                        special: "prism",
                    }));
                    const __VLS_18 = __VLS_17({
                        kind: (-1),
                        special: "prism",
                    }, ...__VLS_functionalComponentArgsRest(__VLS_17));
                    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                        ...{ class: "goal__special goal__special--burst" },
                    });
                    /** @type {__VLS_StyleScopedClasses['goal__special']} */ ;
                    /** @type {__VLS_StyleScopedClasses['goal__special--burst']} */ ;
                    const __VLS_21 = ShapePiece;
                    // @ts-ignore
                    const __VLS_22 = __VLS_asFunctionalComponent1(__VLS_21, new {}({
                        // @ts-ignore
                        kind: (4),
                        // @ts-ignore
                        special: "burst",
                    }));
                    const __VLS_23 = __VLS_22({
                        kind: (4),
                        special: "burst",
                    }, ...__VLS_functionalComponentArgsRest(__VLS_22));
                }
                else if (status.goal.type === 'items') {
                    const __VLS_26 = ShapePiece;
                    // @ts-ignore
                    const __VLS_27 = __VLS_asFunctionalComponent1(__VLS_26, new {}({
                        // @ts-ignore
                        kind: (__VLS_unwrap(ITEM_KIND, {})[0]),
                        // @ts-ignore
                        special: "none",
                    }));
                    const __VLS_28 = __VLS_27({
                        kind: (__VLS_unwrap(ITEM_KIND, {})[0]),
                        special: "none",
                    }, ...__VLS_functionalComponentArgsRest(__VLS_27));
                }
                else if (status.goal.type === 'targets') {
                    const __VLS_31 = ObstacleArt;
                    // @ts-ignore
                    const __VLS_32 = __VLS_asFunctionalComponent1(__VLS_31, new {}({
                        // @ts-ignore
                        type: (__VLS_ctx.frost ? 'frost' : 'target'),
                    }));
                    const __VLS_33 = __VLS_32({
                        type: (__VLS_ctx.frost ? 'frost' : 'target'),
                    }, ...__VLS_functionalComponentArgsRest(__VLS_32));
                }
                else if (status.goal.type === 'crates') {
                    const __VLS_36 = ObstacleArt;
                    // @ts-ignore
                    const __VLS_37 = __VLS_asFunctionalComponent1(__VLS_36, new {}({
                        // @ts-ignore
                        type: "crate",
                    }));
                    const __VLS_38 = __VLS_37({
                        type: "crate",
                    }, ...__VLS_functionalComponentArgsRest(__VLS_37));
                }
                else if (status.goal.type === 'pots') {
                    const __VLS_41 = PotArt;
                    // @ts-ignore
                    const __VLS_42 = __VLS_asFunctionalComponent1(__VLS_41, new {}({
                        // @ts-ignore
                        kind: (__VLS_ctx.potKind ?? 0),
                    }));
                    const __VLS_43 = __VLS_42({
                        kind: (__VLS_ctx.potKind ?? 0),
                    }, ...__VLS_functionalComponentArgsRest(__VLS_42));
                }
                else if (status.goal.type === 'weeds') {
                    const __VLS_46 = ObstacleArt;
                    // @ts-ignore
                    const __VLS_47 = __VLS_asFunctionalComponent1(__VLS_46, new {}({
                        // @ts-ignore
                        type: "weed",
                    }));
                    const __VLS_48 = __VLS_47({
                        type: "weed",
                    }, ...__VLS_functionalComponentArgsRest(__VLS_47));
                }
                else if (status.goal.type === 'hives') {
                    const __VLS_51 = ObstacleArt;
                    // @ts-ignore
                    const __VLS_52 = __VLS_asFunctionalComponent1(__VLS_51, new {}({
                        // @ts-ignore
                        type: "hive",
                        // @ts-ignore
                        hp: (0),
                    }));
                    const __VLS_53 = __VLS_52({
                        type: "hive",
                        hp: (0),
                    }, ...__VLS_functionalComponentArgsRest(__VLS_52));
                }
                else {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                        ...{ class: "goal__chain" },
                    });
                    /** @type {__VLS_StyleScopedClasses['goal__chain']} */ ;
                    const __VLS_56 = ShapePiece;
                    // @ts-ignore
                    const __VLS_57 = __VLS_asFunctionalComponent1(__VLS_56, new {}({
                        // @ts-ignore
                        kind: (3),
                        // @ts-ignore
                        special: "none",
                    }));
                    const __VLS_58 = __VLS_57({
                        kind: (3),
                        special: "none",
                    }, ...__VLS_functionalComponentArgsRest(__VLS_57));
                    const __VLS_61 = ObstacleArt;
                    // @ts-ignore
                    const __VLS_62 = __VLS_asFunctionalComponent1(__VLS_61, new {}({
                        // @ts-ignore
                        type: "chain",
                    }));
                    const __VLS_63 = __VLS_62({
                        type: "chain",
                    }, ...__VLS_functionalComponentArgsRest(__VLS_62));
                }
                if (status.done) {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                        ...{ class: "goal__check" },
                    });
                    /** @type {__VLS_StyleScopedClasses['goal__check']} */ ;
                    const __VLS_66 = AppIcon;
                    // @ts-ignore
                    const __VLS_67 = __VLS_asFunctionalComponent1(__VLS_66, new {}({
                        // @ts-ignore
                        name: "check",
                        // @ts-ignore
                        size: (14),
                    }));
                    const __VLS_68 = __VLS_67({
                        name: "check",
                        size: (14),
                    }, ...__VLS_functionalComponentArgsRest(__VLS_67));
                }
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                    ...{ class: "goal__count tabular" },
                    'aria-hidden': "true",
                });
                /** @type {__VLS_StyleScopedClasses['goal__count']} */ ;
                /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
                (__VLS_unwrap(fmt, {})[0](status, status.current));
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                    ...{ class: "goal__target" },
                });
                /** @type {__VLS_StyleScopedClasses['goal__target']} */ ;
                (__VLS_unwrap(fmt, {})[0](status, status.target));
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                    ...{ class: "goal__bar" },
                    'aria-hidden': "true",
                });
                /** @type {__VLS_StyleScopedClasses['goal__bar']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.span)({
                    ...{ class: "goal__fill" },
                    ...{ style: ({ transform: `scaleX(${Math.min(1, status.current / status.target)})` }) },
                });
                /** @type {__VLS_StyleScopedClasses['goal__fill']} */ ;
                // @ts-ignore
                [mode, mode, mode, mode, mode, t, t, t, t, t, scoreBump, formatNumber, score, lowTime, lowTime, seconds, bonusMs, bonusMs, bonusKey, timeFraction, lowMoves, movesLeft, goals, goals, ITEM_KIND, frost, potKind, fmt, fmt,];
            }
        }
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "level-score" },
        });
        /** @type {__VLS_StyleScopedClasses['level-score']} */ ;
        const __VLS_71 = AppIcon;
        // @ts-ignore
        const __VLS_72 = __VLS_asFunctionalComponent1(__VLS_71, new {}({
            // @ts-ignore
            name: "starFilled",
            // @ts-ignore
            size: (20),
            // @ts-ignore
            ...{ class: "level-score__star" },
        }));
        const __VLS_73 = __VLS_72({
            name: "starFilled",
            size: (20),
            ...{ class: "level-score__star" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_72));
        /** @type {__VLS_StyleScopedClasses['level-score__star']} */ ;
        (__VLS_unwrap(t, {})[0]('shapes.hud.score'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({
            key: (__VLS_ctx.scoreBump),
            ...{ class: "tabular score-bump" },
            'data-score-target': true,
        });
        /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
        /** @type {__VLS_StyleScopedClasses['score-bump']} */ ;
        (__VLS_unwrap(formatNumber, {})[0](__VLS_ctx.score));
    }
    // @ts-ignore
    [t, scoreBump, formatNumber, score,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
