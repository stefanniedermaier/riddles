/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import ArcadeLobby from '@/components/ArcadeLobby.vue';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { getVariantStats } from '@/core/stats';
import BubblesRules from './BubblesRules.vue';
import SpaceBackdrop from './SpaceBackdrop.vue';
import { VARIANTS } from './index';
import { bestTimeSpeed, levelProgress, loadRun } from './store';
function item(variant, run) {
    const best = getVariantStats('bubbles', variant).bestScore;
    if (variant === 'levels') {
        const level = run?.level ?? levelProgress.value.level;
        return {
            label: t('bubbles.lobby.level', { level }),
            detail: run ? t('bubbles.lobby.continueLevel', { level }) : t('bubbles.variantDetails.levels'),
            meta: best !== undefined ? t('bubbles.lobby.best', { score: formatNumber(best) }) : undefined,
        };
    }
    const score = best !== undefined ? formatNumber(best) : '';
    const speed = variant === 'time' ? bestTimeSpeed.value.speed : null;
    return {
        label: t(`bubbles.variants.${variant}`),
        detail: run ? t('bubbles.lobby.continue', { score: formatNumber(run.score) }) : t(`bubbles.variantDetails.${variant}`),
        meta: best === undefined
            ? undefined
            : speed
                ? t('bubbles.lobby.bestSpeed', { score, speed: t(`bubbles.speeds.${speed}`) })
                : t('bubbles.lobby.best', { score }),
    };
}
/** The running game played last (by the statistics' last start or finish), for "Continue". */
function latest(saved) {
    const running = VARIANTS.filter((variant) => saved[variant] !== null);
    const playedAt = (variant) => getVariantStats('bubbles', variant).lastPlayedAt ?? '';
    const variant = running.sort((a, b) => playedAt(b).localeCompare(playedAt(a)))[0];
    const run = variant ? saved[variant] : null;
    if (!variant || !run)
        return null;
    return {
        variant,
        detail: variant === 'levels'
            ? t('bubbles.lobby.level', { level: run.level })
            : t('bubbles.lobby.continueDetail', { mode: t(`bubbles.variants.${variant}`), score: formatNumber(run.score) }),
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
        game: "bubbles",
        // @ts-ignore
        variants: (__VLS_unwrap(VARIANTS, {})[0]),
        // @ts-ignore
        load: (__VLS_unwrap(loadRun, {})[0]),
        // @ts-ignore
        item: (item),
        // @ts-ignore
        continueWith: (latest),
        // @ts-ignore
        played: (levelProgress.value.level > 1),
        // @ts-ignore
        tint: (false),
    }));
    const __VLS_2 = __VLS_1({
        game: "bubbles",
        variants: (__VLS_unwrap(VARIANTS, {})[0]),
        load: (__VLS_unwrap(loadRun, {})[0]),
        item: (item),
        continueWith: (latest),
        played: (levelProgress.value.level > 1),
        tint: (false),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    {
        const { backdrop: __VLS_6 } = __VLS_nonNull(__VLS_3.slots);
        const __VLS_7 = SpaceBackdrop;
        // @ts-ignore
        const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new {}({}));
        const __VLS_9 = __VLS_8({}, ...__VLS_functionalComponentArgsRest(__VLS_8));
        // @ts-ignore
        [VARIANTS, loadRun, levelProgress,];
    }
    {
        const { rules: __VLS_12 } = __VLS_nonNull(__VLS_3.slots);
        const __VLS_13 = BubblesRules;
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
