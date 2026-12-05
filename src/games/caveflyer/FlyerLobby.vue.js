/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import ArcadeLobby from '@/components/ArcadeLobby.vue';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { getVariantStats } from '@/core/stats';
import FlyerRules from './FlyerRules.vue';
import { VARIANTS } from './index';
import { bestSpeeds, loadRun } from './store';
function item(variant, run) {
    const best = getVariantStats('caveflyer', variant).bestScore;
    const bestSpeed = bestSpeeds.value[variant];
    const score = best !== undefined ? formatNumber(best) : '';
    return {
        label: t(`caveflyer.variants.${variant}`),
        detail: run
            ? t('caveflyer.lobby.continue', { score: formatNumber(run.score), speed: t(`caveflyer.speeds.${run.speed}`) })
            : t(`caveflyer.variantDetails.${variant}`),
        meta: best === undefined
            ? undefined
            : bestSpeed
                ? t('caveflyer.lobby.best', { score, speed: t(`caveflyer.speeds.${bestSpeed}`) })
                : t('caveflyer.lobby.bestPlain', { score }),
    };
}
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
const __VLS_template = () => {
    const __VLS_0 = ArcadeLobby || ArcadeLobby;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        game: "caveflyer",
        // @ts-ignore
        variants: (__VLS_unwrap(VARIANTS, {})[0]),
        // @ts-ignore
        load: (__VLS_unwrap(loadRun, {})[0]),
        // @ts-ignore
        item: (item),
    }));
    const __VLS_2 = __VLS_1({
        game: "caveflyer",
        variants: (__VLS_unwrap(VARIANTS, {})[0]),
        load: (__VLS_unwrap(loadRun, {})[0]),
        item: (item),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    {
        const { rules: __VLS_6 } = __VLS_nonNull(__VLS_3.slots);
        const __VLS_7 = FlyerRules;
        // @ts-ignore
        const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new {}({}));
        const __VLS_9 = __VLS_8({}, ...__VLS_functionalComponentArgsRest(__VLS_8));
        // @ts-ignore
        [VARIANTS, loadRun,];
    }
    // @ts-ignore
    [];
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
