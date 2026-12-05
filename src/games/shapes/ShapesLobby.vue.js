/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import ArcadeLobby from '@/components/ArcadeLobby.vue';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { getVariantStats } from '@/core/stats';
import GardenBackdrop from './GardenBackdrop.vue';
import { MODES } from './logic/types';
import ShapesRules from './ShapesRules.vue';
import { levelProgress, loadRun } from './store';
function item(mode, run) {
    if (mode === 'levels') {
        const level = run?.level?.n ?? levelProgress.value.level;
        return {
            label: t('shapes.lobby.level', { level }),
            detail: run ? t('shapes.lobby.continueLevel', { level }) : t('shapes.modeInfo.levels'),
        };
    }
    const best = getVariantStats('shapes', mode).bestScore;
    return {
        label: t(`shapes.modes.${mode}`),
        detail: run ? t('shapes.lobby.continue', { score: formatNumber(run.score) }) : t(`shapes.modeInfo.${mode}`),
        meta: best !== undefined ? t('shapes.lobby.best', { score: formatNumber(best) }) : undefined,
    };
}
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
void {};
const __VLS_dotValueBindings = () => ({
    levelProgress: {},
});
const __VLS_template = () => {
    const { levelProgress } = __VLS_dotValueBindings();
    const __VLS_0 = ArcadeLobby || ArcadeLobby;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        game: "shapes",
        // @ts-ignore
        variants: (__VLS_unwrap(MODES, {})[0]),
        // @ts-ignore
        load: (__VLS_unwrap(loadRun, {})[0]),
        // @ts-ignore
        item: (item),
        // @ts-ignore
        played: (levelProgress.value.level > 1),
        // @ts-ignore
        tint: (false),
        // @ts-ignore
        param: "mode",
    }));
    const __VLS_2 = __VLS_1({
        game: "shapes",
        variants: (__VLS_unwrap(MODES, {})[0]),
        load: (__VLS_unwrap(loadRun, {})[0]),
        item: (item),
        played: (levelProgress.value.level > 1),
        tint: (false),
        param: "mode",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    {
        const { backdrop: __VLS_6 } = __VLS_nonNull(__VLS_3.slots);
        const __VLS_7 = GardenBackdrop;
        // @ts-ignore
        const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new {}({}));
        const __VLS_9 = __VLS_8({}, ...__VLS_functionalComponentArgsRest(__VLS_8));
        // @ts-ignore
        [MODES, loadRun, levelProgress,];
    }
    {
        const { rules: __VLS_12 } = __VLS_nonNull(__VLS_3.slots);
        const __VLS_13 = ShapesRules;
        // @ts-ignore
        const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new {}({}));
        const __VLS_15 = __VLS_14({}, ...__VLS_functionalComponentArgsRest(__VLS_14));
        // @ts-ignore
        [];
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
