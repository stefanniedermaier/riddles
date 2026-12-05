/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import ArcadeLobby from '@/components/ArcadeLobby.vue';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { getVariantStats } from '@/core/stats';
import BlocksRules from './BlocksRules.vue';
import { loadRun } from './store';
/** The only mode; its entry is "New game" (continuing has its own button). */
const VARIANTS = ['classic'];
function item() {
    const best = getVariantStats('blocks', 'classic').bestScore;
    return {
        label: t('common.newGame'),
        detail: t('blocks.lobby.newGameDetail'),
        meta: best !== undefined ? t('blocks.lobby.best', { score: formatNumber(best) }) : undefined,
    };
}
function resume(saved) {
    const run = saved.classic;
    if (!run)
        return null;
    return {
        variant: 'classic',
        label: t('blocks.lobby.continue'),
        detail: t('blocks.lobby.continueDetail', { score: formatNumber(run.score) }),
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
        game: "blocks",
        // @ts-ignore
        variants: (__VLS_unwrap(VARIANTS, {})[0]),
        // @ts-ignore
        load: (__VLS_unwrap(loadRun, {})[0]),
        // @ts-ignore
        item: (item),
        // @ts-ignore
        continueWith: (resume),
        // @ts-ignore
        param: (null),
        // @ts-ignore
        replaceSaved: true,
    }));
    const __VLS_2 = __VLS_1({
        game: "blocks",
        variants: (__VLS_unwrap(VARIANTS, {})[0]),
        load: (__VLS_unwrap(loadRun, {})[0]),
        item: (item),
        continueWith: (resume),
        param: (null),
        replaceSaved: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    {
        const { rules: __VLS_6 } = __VLS_nonNull(__VLS_3.slots);
        const __VLS_7 = BlocksRules;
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
