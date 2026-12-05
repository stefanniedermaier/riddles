/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import ArcadeLobby from '@/components/ArcadeLobby.vue';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { getVariantStats } from '@/core/stats';
import { VARIANTS } from './index';
import { targetOf } from './logic/engine';
import MergeRules from './MergeRules.vue';
import { loadRun, records } from './store';
function item(variant, run) {
    const best = getVariantStats('merge', variant).bestScore;
    const highest = records.value[variant];
    const meta = [
        best !== undefined ? t('merge.lobby.best', { score: formatNumber(best) }) : null,
        highest > 0 ? t('merge.lobby.highest', { value: formatNumber(highest) }) : null,
    ]
        .filter(Boolean)
        .join(' · ');
    return {
        label: t(`merge.variants.${variant}`),
        detail: run
            ? t('merge.lobby.continue', { score: formatNumber(run.score) })
            : t('merge.lobby.target', { target: formatNumber(targetOf(variant)) }),
        meta: meta || undefined,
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
        game: "merge",
        // @ts-ignore
        variants: (__VLS_unwrap(VARIANTS, {})[0]),
        // @ts-ignore
        load: (__VLS_unwrap(loadRun, {})[0]),
        // @ts-ignore
        item: (item),
    }));
    const __VLS_2 = __VLS_1({
        game: "merge",
        variants: (__VLS_unwrap(VARIANTS, {})[0]),
        load: (__VLS_unwrap(loadRun, {})[0]),
        item: (item),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    {
        const { rules: __VLS_6 } = __VLS_nonNull(__VLS_3.slots);
        const __VLS_7 = MergeRules;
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
