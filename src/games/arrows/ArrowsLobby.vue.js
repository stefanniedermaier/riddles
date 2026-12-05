/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import PuzzleLobby from '@/components/PuzzleLobby.vue';
import { formatDuration } from '@/core/format';
import { t } from '@/core/i18n';
import ArrowsRules from './ArrowsRules.vue';
import { DIFFICULTIES, saveSlot, sizeLabel } from './index';
import { arrowsPool } from './pool';
function savedLabel(saved) {
    const { difficulty, size, arrows } = saved.puzzle;
    return t('arrows.lobby.savedInfo', {
        difficulty: t(`difficulty.${difficulty}`),
        size: t('arrows.sizeLabel', { size }),
        left: arrows.length - saved.removed.length,
        time: formatDuration(saved.elapsedMs),
    });
}
const warm = () => arrowsPool.warm(DIFFICULTIES);
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
const __VLS_template = () => {
    const __VLS_0 = PuzzleLobby || PuzzleLobby;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        game: "arrows",
        // @ts-ignore
        variants: (__VLS_unwrap(DIFFICULTIES, {})[0]),
        // @ts-ignore
        save: (__VLS_unwrap(saveSlot, {})[0]),
        // @ts-ignore
        savedLabel: (savedLabel),
        // @ts-ignore
        variantDetail: (__VLS_unwrap(sizeLabel, {})[0]),
        // @ts-ignore
        warm: (__VLS_unwrap(warm, {})[0]),
    }));
    const __VLS_2 = __VLS_1({
        game: "arrows",
        variants: (__VLS_unwrap(DIFFICULTIES, {})[0]),
        save: (__VLS_unwrap(saveSlot, {})[0]),
        savedLabel: (savedLabel),
        variantDetail: (__VLS_unwrap(sizeLabel, {})[0]),
        warm: (__VLS_unwrap(warm, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    {
        const { rules: __VLS_6 } = __VLS_nonNull(__VLS_3.slots);
        const __VLS_7 = ArrowsRules;
        // @ts-ignore
        const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new {}({}));
        const __VLS_9 = __VLS_8({}, ...__VLS_functionalComponentArgsRest(__VLS_8));
        // @ts-ignore
        [DIFFICULTIES, saveSlot, sizeLabel, warm,];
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
