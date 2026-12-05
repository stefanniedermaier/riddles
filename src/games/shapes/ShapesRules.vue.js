/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { t } from '@/core/i18n';
import { ITEM_KIND } from './logic/types';
import ObstacleArt from './ObstacleArt.vue';
import PotArt from './PotArt.vue';
import ShapePiece from './ShapePiece.vue';
/**
 * How to play Shapes (shown in the lobby expander and in the in-game rules dialog): the
 * basic rule, then labelled tiles for the special pieces and the level obstacles.
 */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
const __VLS_template = () => {
    void {};
    /** @type {__VLS_StyleScopedClasses['rules__demo']} */ ;
    /** @type {__VLS_StyleScopedClasses['rules__tile--stack']} */ ;
    /** @type {__VLS_StyleScopedClasses['rules__fruit--swap']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "rules" },
    });
    /** @type {__VLS_StyleScopedClasses['rules']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "rules__demo" },
        'aria-hidden': "true",
    });
    /** @type {__VLS_StyleScopedClasses['rules__demo']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__fruit" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__fruit']} */ ;
    const __VLS_0 = ShapePiece;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        kind: (0),
        // @ts-ignore
        special: "none",
    }));
    const __VLS_2 = __VLS_1({
        kind: (0),
        special: "none",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__fruit rules__fruit--swap" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__fruit']} */ ;
    /** @type {__VLS_StyleScopedClasses['rules__fruit--swap']} */ ;
    const __VLS_5 = ShapePiece;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        kind: (2),
        // @ts-ignore
        special: "none",
    }));
    const __VLS_7 = __VLS_6({
        kind: (2),
        special: "none",
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__fruit" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__fruit']} */ ;
    const __VLS_10 = ShapePiece;
    // @ts-ignore
    const __VLS_11 = __VLS_asFunctionalComponent1(__VLS_10, new {}({
        // @ts-ignore
        kind: (0),
        // @ts-ignore
        special: "none",
    }));
    const __VLS_12 = __VLS_11({
        kind: (0),
        special: "none",
    }, ...__VLS_functionalComponentArgsRest(__VLS_11));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__fruit" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__fruit']} */ ;
    const __VLS_15 = ShapePiece;
    // @ts-ignore
    const __VLS_16 = __VLS_asFunctionalComponent1(__VLS_15, new {}({
        // @ts-ignore
        kind: (0),
        // @ts-ignore
        special: "none",
    }));
    const __VLS_17 = __VLS_16({
        kind: (0),
        special: "none",
    }, ...__VLS_functionalComponentArgsRest(__VLS_16));
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "rules__text" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__text']} */ ;
    (__VLS_unwrap(t, {})[0]('shapes.lobby.howTo'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({
        ...{ class: "rules__heading" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__heading']} */ ;
    (__VLS_unwrap(t, {})[0]('shapes.rules.specialsTitle'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.ul, __VLS_intrinsics.ul)({
        ...{ class: "rules__grid" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__grid']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
        ...{ class: "rules__item" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__item']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__tile" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__tile']} */ ;
    const __VLS_20 = ShapePiece;
    // @ts-ignore
    const __VLS_21 = __VLS_asFunctionalComponent1(__VLS_20, new {}({
        // @ts-ignore
        kind: (4),
        // @ts-ignore
        special: "line-h",
    }));
    const __VLS_22 = __VLS_21({
        kind: (4),
        special: "line-h",
    }, ...__VLS_functionalComponentArgsRest(__VLS_21));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_unwrap(t, {})[0]('shapes.rules.rocket'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
        ...{ class: "rules__item" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__item']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__tile" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__tile']} */ ;
    const __VLS_25 = ShapePiece;
    // @ts-ignore
    const __VLS_26 = __VLS_asFunctionalComponent1(__VLS_25, new {}({
        // @ts-ignore
        kind: (3),
        // @ts-ignore
        special: "burst",
    }));
    const __VLS_27 = __VLS_26({
        kind: (3),
        special: "burst",
    }, ...__VLS_functionalComponentArgsRest(__VLS_26));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_unwrap(t, {})[0]('shapes.rules.bomb'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
        ...{ class: "rules__item" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__item']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__tile" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__tile']} */ ;
    const __VLS_30 = ShapePiece;
    // @ts-ignore
    const __VLS_31 = __VLS_asFunctionalComponent1(__VLS_30, new {}({
        // @ts-ignore
        kind: (-1),
        // @ts-ignore
        special: "prism",
    }));
    const __VLS_32 = __VLS_31({
        kind: (-1),
        special: "prism",
    }, ...__VLS_functionalComponentArgsRest(__VLS_31));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_unwrap(t, {})[0]('shapes.rules.prism'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({
        ...{ class: "rules__heading" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__heading']} */ ;
    (__VLS_unwrap(t, {})[0]('shapes.rules.obstaclesTitle'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.ul, __VLS_intrinsics.ul)({
        ...{ class: "rules__grid" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__grid']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
        ...{ class: "rules__item" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__item']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__tile rules__tile--stack" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__tile']} */ ;
    /** @type {__VLS_StyleScopedClasses['rules__tile--stack']} */ ;
    const __VLS_35 = ObstacleArt;
    // @ts-ignore
    const __VLS_36 = __VLS_asFunctionalComponent1(__VLS_35, new {}({
        // @ts-ignore
        type: "target",
    }));
    const __VLS_37 = __VLS_36({
        type: "target",
    }, ...__VLS_functionalComponentArgsRest(__VLS_36));
    const __VLS_40 = ShapePiece;
    // @ts-ignore
    const __VLS_41 = __VLS_asFunctionalComponent1(__VLS_40, new {}({
        // @ts-ignore
        kind: (1),
        // @ts-ignore
        special: "none",
    }));
    const __VLS_42 = __VLS_41({
        kind: (1),
        special: "none",
    }, ...__VLS_functionalComponentArgsRest(__VLS_41));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_unwrap(t, {})[0]('shapes.rules.target'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
        ...{ class: "rules__item" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__item']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__tile rules__tile--stack" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__tile']} */ ;
    /** @type {__VLS_StyleScopedClasses['rules__tile--stack']} */ ;
    const __VLS_45 = ShapePiece;
    // @ts-ignore
    const __VLS_46 = __VLS_asFunctionalComponent1(__VLS_45, new {}({
        // @ts-ignore
        kind: (2),
        // @ts-ignore
        special: "none",
    }));
    const __VLS_47 = __VLS_46({
        kind: (2),
        special: "none",
    }, ...__VLS_functionalComponentArgsRest(__VLS_46));
    const __VLS_50 = ObstacleArt;
    // @ts-ignore
    const __VLS_51 = __VLS_asFunctionalComponent1(__VLS_50, new {}({
        // @ts-ignore
        type: "chain",
    }));
    const __VLS_52 = __VLS_51({
        type: "chain",
    }, ...__VLS_functionalComponentArgsRest(__VLS_51));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_unwrap(t, {})[0]('shapes.rules.chain'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
        ...{ class: "rules__item" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__item']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__tile" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__tile']} */ ;
    const __VLS_55 = ObstacleArt;
    // @ts-ignore
    const __VLS_56 = __VLS_asFunctionalComponent1(__VLS_55, new {}({
        // @ts-ignore
        type: "crate",
    }));
    const __VLS_57 = __VLS_56({
        type: "crate",
    }, ...__VLS_functionalComponentArgsRest(__VLS_56));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_unwrap(t, {})[0]('shapes.rules.crate'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
        ...{ class: "rules__item" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__item']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__tile" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__tile']} */ ;
    const __VLS_60 = ShapePiece;
    // @ts-ignore
    const __VLS_61 = __VLS_asFunctionalComponent1(__VLS_60, new {}({
        // @ts-ignore
        kind: (__VLS_unwrap(ITEM_KIND, {})[0]),
        // @ts-ignore
        special: "none",
    }));
    const __VLS_62 = __VLS_61({
        kind: (__VLS_unwrap(ITEM_KIND, {})[0]),
        special: "none",
    }, ...__VLS_functionalComponentArgsRest(__VLS_61));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_unwrap(t, {})[0]('shapes.rules.item'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
        ...{ class: "rules__item" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__item']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__tile rules__tile--stack" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__tile']} */ ;
    /** @type {__VLS_StyleScopedClasses['rules__tile--stack']} */ ;
    const __VLS_65 = ObstacleArt;
    // @ts-ignore
    const __VLS_66 = __VLS_asFunctionalComponent1(__VLS_65, new {}({
        // @ts-ignore
        type: "frost",
    }));
    const __VLS_67 = __VLS_66({
        type: "frost",
    }, ...__VLS_functionalComponentArgsRest(__VLS_66));
    const __VLS_70 = ShapePiece;
    // @ts-ignore
    const __VLS_71 = __VLS_asFunctionalComponent1(__VLS_70, new {}({
        // @ts-ignore
        kind: (4),
        // @ts-ignore
        special: "none",
    }));
    const __VLS_72 = __VLS_71({
        kind: (4),
        special: "none",
    }, ...__VLS_functionalComponentArgsRest(__VLS_71));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_unwrap(t, {})[0]('shapes.rules.frost'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
        ...{ class: "rules__item" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__item']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__tile" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__tile']} */ ;
    const __VLS_75 = PotArt;
    // @ts-ignore
    const __VLS_76 = __VLS_asFunctionalComponent1(__VLS_75, new {}({
        // @ts-ignore
        kind: (0),
    }));
    const __VLS_77 = __VLS_76({
        kind: (0),
    }, ...__VLS_functionalComponentArgsRest(__VLS_76));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_unwrap(t, {})[0]('shapes.rules.pot'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
        ...{ class: "rules__item" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__item']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__tile" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__tile']} */ ;
    const __VLS_80 = ObstacleArt;
    // @ts-ignore
    const __VLS_81 = __VLS_asFunctionalComponent1(__VLS_80, new {}({
        // @ts-ignore
        type: "weed",
    }));
    const __VLS_82 = __VLS_81({
        type: "weed",
    }, ...__VLS_functionalComponentArgsRest(__VLS_81));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_unwrap(t, {})[0]('shapes.rules.weed'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
        ...{ class: "rules__item" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__item']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__tile" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__tile']} */ ;
    const __VLS_85 = ObstacleArt;
    // @ts-ignore
    const __VLS_86 = __VLS_asFunctionalComponent1(__VLS_85, new {}({
        // @ts-ignore
        type: "hive",
        // @ts-ignore
        hp: (3),
    }));
    const __VLS_87 = __VLS_86({
        type: "hive",
        hp: (3),
    }, ...__VLS_functionalComponentArgsRest(__VLS_86));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_unwrap(t, {})[0]('shapes.rules.hive'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
        ...{ class: "rules__item" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__item']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
        ...{ class: "rules__tile rules__tile--stack" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__tile']} */ ;
    /** @type {__VLS_StyleScopedClasses['rules__tile--stack']} */ ;
    const __VLS_90 = ObstacleArt;
    // @ts-ignore
    const __VLS_91 = __VLS_asFunctionalComponent1(__VLS_90, new {}({
        // @ts-ignore
        type: "belt",
        // @ts-ignore
        dir: (2),
    }));
    const __VLS_92 = __VLS_91({
        type: "belt",
        dir: (2),
    }, ...__VLS_functionalComponentArgsRest(__VLS_91));
    const __VLS_95 = ShapePiece;
    // @ts-ignore
    const __VLS_96 = __VLS_asFunctionalComponent1(__VLS_95, new {}({
        // @ts-ignore
        kind: (5),
        // @ts-ignore
        special: "none",
    }));
    const __VLS_97 = __VLS_96({
        kind: (5),
        special: "none",
    }, ...__VLS_functionalComponentArgsRest(__VLS_96));
    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
    (__VLS_unwrap(t, {})[0]('shapes.rules.belt'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "rules__text muted" },
    });
    /** @type {__VLS_StyleScopedClasses['rules__text']} */ ;
    /** @type {__VLS_StyleScopedClasses['muted']} */ ;
    (__VLS_unwrap(t, {})[0]('shapes.lobby.howToLevels'));
    // @ts-ignore
    [t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, t, ITEM_KIND,];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
