/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import ContinueButton from '@/components/ContinueButton.vue';
import PuzzleLobby from '@/components/PuzzleLobby.vue';
import SegmentedControl from '@/components/SegmentedControl.vue';
import { formatDuration } from '@/core/format';
import { t } from '@/core/i18n';
import { poolOf } from './generate';
import { saveSlotOf } from './index';
import { difficultiesOf, isMode, statVariant } from './logic/types';
import { sudokuSettings } from './settings';
import SudokuRules from './SudokuRules.vue';
/** Selected grid (remembered between visits). */
const mode = computed({
    get: () => (isMode(sudokuSettings.value.lastMode) ? sudokuSettings.value.lastMode : 'classic'),
    set: (value) => {
        sudokuSettings.value.lastMode = value;
    },
});
/**
 * A challenge link names a statistics variant (`hard`, `mini-easy`): switch to its grid and
 * mark its difficulty.
 */
const route = useRoute();
const challenge = typeof route.query.challenge === 'string' ? route.query.challenge : undefined;
if (challenge?.startsWith('mini-'))
    mode.value = 'mini';
else if (challenge)
    mode.value = 'classic';
const challengeHighlight = computed(() => {
    if (!challenge)
        return undefined;
    const mini = challenge.startsWith('mini-');
    if (mini !== (mode.value === 'mini'))
        return '';
    return mini ? challenge.slice(5) : challenge;
});
const modeOptions = computed(() => [
    { value: 'classic', label: t('sudoku.modes.classic') },
    { value: 'mini', label: t('sudoku.modes.mini') },
]);
const gridOf = (grid) => (grid === 'mini' ? '6×6' : '9×9');
const savedLabel = (saved, grid = mode.value) => t('sudoku.lobby.continueDetail', {
    grid: gridOf(grid),
    difficulty: t(`difficulty.${saved.puzzle.difficulty}`),
    time: formatDuration(saved.elapsedMs),
});
/** Running games of both grids, shown above the grid switch (each with its size). */
const router = useRouter();
const running = computed(() => ['classic', 'mini'].flatMap((grid) => {
    const saved = saveSlotOf(grid).load();
    return saved ? [{ grid, detail: savedLabel(saved, grid) }] : [];
}));
function resume(grid) {
    void router.push({ name: 'sudoku-play', query: grid === 'mini' ? { mode: 'mini' } : {} });
}
const bestLabel = (_, best) => best !== undefined ? t('sudoku.lobby.best', { time: formatDuration(best) }) : t('sudoku.lobby.noBest');
// Prepare one puzzle per difficulty of the selected grid in the background.
watch(mode, (current) => poolOf(current).warm(difficultiesOf(current)), { immediate: true });
const __VLS_ctx = {};
let __VLS_components;
let __VLS_intrinsics;
let __VLS_directives;
void __VLS_ctx, __VLS_components, __VLS_intrinsics, __VLS_directives;
void {};
void {};
void {};
void {};
void {};
void {};
const __VLS_dotValueBindings = () => ({
    mode: {},
});
const __VLS_template = () => {
    const { mode } = __VLS_dotValueBindings();
    const __VLS_0 = PuzzleLobby || PuzzleLobby;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        game: "sudoku",
        // @ts-ignore
        variants: (__VLS_unwrap(difficultiesOf, {})[0](mode.value)),
        // @ts-ignore
        save: (__VLS_unwrap(saveSlotOf, {})[0](mode.value)),
        // @ts-ignore
        savedLabel: (__VLS_unwrap(savedLabel, {})[0]),
        // @ts-ignore
        variantDetail: (__VLS_unwrap(bestLabel, {})[0]),
        // @ts-ignore
        bestMeta: (false),
        // @ts-ignore
        statsVariant: ((difficulty) => __VLS_unwrap(statVariant, {})[0](mode.value, difficulty)),
        // @ts-ignore
        playQuery: (mode.value === 'mini' ? { mode: 'mini' } : {}),
        // @ts-ignore
        highlight: (__VLS_unwrap(challengeHighlight, {})[0]),
    }));
    const __VLS_2 = __VLS_1({
        game: "sudoku",
        variants: (__VLS_unwrap(difficultiesOf, {})[0](mode.value)),
        save: (__VLS_unwrap(saveSlotOf, {})[0](mode.value)),
        savedLabel: (__VLS_unwrap(savedLabel, {})[0]),
        variantDetail: (__VLS_unwrap(bestLabel, {})[0]),
        bestMeta: (false),
        statsVariant: ((difficulty) => __VLS_unwrap(statVariant, {})[0](mode.value, difficulty)),
        playQuery: (mode.value === 'mini' ? { mode: 'mini' } : {}),
        highlight: (__VLS_unwrap(challengeHighlight, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    var __VLS_3;
    const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
    {
        const { continue: __VLS_6 } = __VLS_nonNull(__VLS_3.slots);
        const __VLS_7 = __VLS_tryAsConstant((__VLS_unwrap(running, {})[0]));
        for (const [entry] of __VLS_vFor(__VLS_nonNull(__VLS_7))) {
            const __VLS_8 = ContinueButton;
            // @ts-ignore
            const __VLS_9 = __VLS_asFunctionalComponent1(__VLS_8, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                key: (entry.grid),
                // @ts-ignore
                detail: (entry.detail),
            }));
            const __VLS_10 = __VLS_9({
                ...{ 'onClick': {} },
                key: (entry.grid),
                detail: (entry.detail),
            }, ...__VLS_functionalComponentArgsRest(__VLS_9));
            let __VLS_13;
            const __VLS_14 = {
                /** @type {typeof __VLS_13.click} */
                onClick: (...[$event]) => {
                    void $event;
                    return (resume(entry.grid));
                    // @ts-ignore
                    [difficultiesOf, mode, mode, mode, mode, saveSlotOf, savedLabel, bestLabel, statVariant, challengeHighlight, running,];
                },
            };
            void __VLS_14;
            var __VLS_11;
            var __VLS_12;
            // @ts-ignore
            [];
        }
        // @ts-ignore
        [];
    }
    {
        const { header: __VLS_15 } = __VLS_nonNull(__VLS_3.slots);
        const __VLS_16 = SegmentedControl;
        // @ts-ignore
        const __VLS_17 = __VLS_asFunctionalComponent1(__VLS_16, new {}({
            // @ts-ignore
            modelValue: (mode.value),
            // @ts-ignore
            options: (__VLS_unwrap(modeOptions, {})[0]),
            // @ts-ignore
            label: (__VLS_unwrap(t, {})[0]('sudoku.modes.label')),
        }));
        const __VLS_18 = __VLS_17({
            modelValue: (mode.value),
            options: (__VLS_unwrap(modeOptions, {})[0]),
            label: (__VLS_unwrap(t, {})[0]('sudoku.modes.label')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_17));
        // @ts-ignore
        [mode, modeOptions, t,];
    }
    {
        const { rules: __VLS_21 } = __VLS_nonNull(__VLS_3.slots);
        const __VLS_22 = SudokuRules;
        // @ts-ignore
        const __VLS_23 = __VLS_asFunctionalComponent1(__VLS_22, new {}({
            // @ts-ignore
            mode: (mode.value),
        }));
        const __VLS_24 = __VLS_23({
            mode: (mode.value),
        }, ...__VLS_functionalComponentArgsRest(__VLS_23));
        // @ts-ignore
        [mode,];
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
