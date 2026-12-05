/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import AppIcon from '@/components/AppIcon.vue';
import ArcadeHud from '@/components/ArcadeHud.vue';
import ArcadeMain from '@/components/ArcadeMain.vue';
import DirectionPad from '@/components/DirectionPad.vue';
import TutorialCoach from '@/components/TutorialCoach.vue';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { directionFromKey } from '@/core/input';
import { returnTo } from '@/core/navigation';
import { motionEnabled } from '@/core/theme';
import { afterMove, currentStep, markTutorialDone, nextStep, offerMove, startTutorial } from '@/core/tutorial';
import { VARIANTS } from './index';
import { highestTile } from './logic/engine';
import { MERGE_TUTORIAL, PRACTICE_GOAL, tilesOf, tutorialSlide, tutorialStart } from './logic/tutorial';
import MergeBoard from './MergeBoard.vue';
import { loadRun } from './store';
/**
 * The Merge tutorial (plan 28): the real board, swipes, buttons and keys on a hand-made 4×4
 * start, with new tiles on fixed cells. A move the step does not ask for is not played (the
 * coach says why); while only *Next* is possible, a pause sign lies on the board. A full
 * board in the practice goes back to the last bigger tile. Saves nothing (no run, no score,
 * no records, no statistics).
 */
const router = useRouter();
const SLIDE_MS = 120;
const run = shallowRef(tutorialStart());
const display = shallowRef(run.value.tiles.map((tile) => ({ ...tile, state: 'normal' })));
const tutorial = ref(startTutorial());
const step = computed(() => currentStep(MERGE_TUTORIAL, tutorial.value));
const summary = ref('');
/** Where a full board in the practice goes back to: its start, then each new biggest tile. */
let checkpoint = run.value;
const marks = computed(() => {
    const target = step.value?.target;
    if (target?.kind === 'cells')
        return target.cells;
    if (target?.kind === 'item')
        return tilesOf(run.value, target.id);
    return [];
});
/** Nothing to do until *Next* (or the end). */
const frozen = computed(() => step.value?.kind === 'explain');
let animating = false;
let alive = true;
onBeforeUnmount(() => (alive = false));
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
function show(current) {
    display.value = current.tiles.map((tile) => ({ ...tile, state: 'normal' }));
}
async function move(direction) {
    if (animating || step.value?.kind !== 'act')
        return;
    const current = run.value;
    const offer = offerMove(MERGE_TUTORIAL, tutorial.value, direction, current);
    tutorial.value = offer.state;
    if (!offer.accept)
        return;
    const outcome = tutorialSlide(current, direction);
    if (!outcome.moved)
        return;
    animating = true;
    run.value = outcome.run;
    summary.value = describe(outcome.run);
    if (motionEnabled.value) {
        display.value = display.value.map((tile) => ({ ...tile, cell: outcome.destinations.get(tile.id) ?? tile.cell, state: 'normal' }));
        await wait(SLIDE_MS);
        if (!alive)
            return;
    }
    display.value = outcome.run.tiles.map((tile) => ({
        ...tile,
        state: outcome.mergedIds.has(tile.id) ? 'merged' : tile.id === outcome.spawned?.id ? 'new' : 'normal',
    }));
    animating = false;
    const before = tutorial.value.index;
    tutorial.value = afterMove(MERGE_TUTORIAL, tutorial.value, direction, current, outcome.run);
    if (tutorial.value.index !== before) {
        checkpoint = outcome.run;
        if (tutorial.value.done)
            markTutorialDone('merge');
    }
    else if (outcome.run.over) {
        // No move left: back to the last bigger tile of this step, with a word why.
        run.value = checkpoint;
        show(checkpoint);
        tutorial.value = { ...tutorial.value, nudge: 'merge.tutorial.stuck', praised: false };
    }
    else if (highestTile(outcome.run.tiles) > highestTile(checkpoint.tiles)) {
        checkpoint = outcome.run;
    }
}
function describe(current) {
    const grid = Array.from({ length: current.size ** 2 }, () => 0);
    for (const tile of current.tiles)
        grid[tile.cell] = tile.value;
    const rows = Array.from({ length: current.size }, (_, r) => t('merge.play.row', {
        n: r + 1,
        cells: grid
            .slice(r * current.size, (r + 1) * current.size)
            .map((value) => (value > 0 ? formatNumber(value) : t('merge.play.empty')))
            .join(', '),
    }));
    return t('merge.play.summary', { rows: rows.join(' '), score: formatNumber(current.score) });
}
function onKeydown(event) {
    const direction = directionFromKey(event.key);
    if (!direction)
        return;
    event.preventDefault();
    void move(direction);
}
onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown));
function onNext() {
    tutorial.value = nextStep(MERGE_TUTORIAL, tutorial.value);
    checkpoint = run.value;
    if (tutorial.value.done)
        markTutorialDone('merge');
}
function skip() {
    markTutorialDone('merge');
    void returnTo(router, { name: 'merge' });
}
/** *Play*: the lobby's first mode, as the lobby opens it (its saved game is resumed, never replaced). */
function play() {
    const variant = VARIANTS[0];
    void router.replace({ name: 'merge-play', params: { variant }, query: loadRun(variant) ? {} : { new: '1' } });
}
const hud = computed(() => [
    { label: t('common.score'), value: formatNumber(run.value.score) },
    { label: t('merge.result.highestTile'), value: formatNumber(highestTile(run.value.tiles)) },
    { label: t('merge.play.target'), value: formatNumber(PRACTICE_GOAL), accent: true },
]);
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
void {};
void {};
void {};
void {};
void {};
const __VLS_dotValueBindings = () => ({
    run: {},
    frozen: {},
    tutorial: {},
    MERGE_TUTORIAL: {},
    step: {},
    VARIANTS: {},
});
const __VLS_template = () => {
    const { run, frozen, tutorial, MERGE_TUTORIAL, step, VARIANTS } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['frozen']} */ ;
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('merge.name') })),
        // @ts-ignore
        backTo: ({ name: 'merge' }),
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('common.tutorial.pageTitle', { game: __VLS_unwrap(t, {})[0]('merge.name') })),
        backTo: ({ name: 'merge' }),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    const __VLS_5 = ArcadeMain || ArcadeMain;
    // @ts-ignore
    const __VLS_6 = __VLS_asFunctionalComponent1(__VLS_5, new {}({
        // @ts-ignore
        backdrop: "merge",
    }));
    const __VLS_7 = __VLS_6({
        backdrop: "merge",
    }, ...__VLS_functionalComponentArgsRest(__VLS_6));
    var __VLS_8;
    const { default: __VLS_10 } = __VLS_nonNull(__VLS_8.slots);
    const __VLS_11 = ArcadeHud;
    // @ts-ignore
    const __VLS_12 = __VLS_asFunctionalComponent1(__VLS_11, new {}({
        // @ts-ignore
        game: "merge",
        // @ts-ignore
        stats: (__VLS_unwrap(hud, {})[0]),
    }));
    const __VLS_13 = __VLS_12({
        game: "merge",
        stats: (__VLS_unwrap(hud, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_12));
    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
        ...{ class: "board-wrap" },
    });
    /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
    const __VLS_16 = MergeBoard;
    // @ts-ignore
    const __VLS_17 = __VLS_asFunctionalComponent1(__VLS_16, new {}({
        // @ts-ignore
        ...{ 'onMove': {} },
        // @ts-ignore
        size: (run.value.size),
        // @ts-ignore
        tiles: (__VLS_unwrap(display, {})[0]),
        // @ts-ignore
        marks: (__VLS_unwrap(marks, {})[0]),
    }));
    const __VLS_18 = __VLS_17({
        ...{ 'onMove': {} },
        size: (run.value.size),
        tiles: (__VLS_unwrap(display, {})[0]),
        marks: (__VLS_unwrap(marks, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_17));
    let __VLS_21;
    const __VLS_22 = {
        /** @type {typeof __VLS_21.move} */
        onMove: (move),
    };
    void __VLS_22;
    var __VLS_19;
    var __VLS_20;
    if (frozen.value) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "frozen" },
            role: "img",
            'aria-label': (__VLS_unwrap(t, {})[0]('common.paused')),
        });
        /** @type {__VLS_StyleScopedClasses['frozen']} */ ;
        const __VLS_23 = AppIcon;
        // @ts-ignore
        const __VLS_24 = __VLS_asFunctionalComponent1(__VLS_23, new {}({
            // @ts-ignore
            name: "pause",
            // @ts-ignore
            size: (64),
        }));
        const __VLS_25 = __VLS_24({
            name: "pause",
            size: (64),
        }, ...__VLS_functionalComponentArgsRest(__VLS_24));
    }
    const __VLS_28 = TutorialCoach;
    // @ts-ignore
    const __VLS_29 = __VLS_asFunctionalComponent1(__VLS_28, new {}({
        // @ts-ignore
        ...{ 'onNext': {} },
        // @ts-ignore
        ...{ 'onSkip': {} },
        // @ts-ignore
        ...{ 'onPlay': {} },
        // @ts-ignore
        ...{ 'onMenu': {} },
        // @ts-ignore
        step: (tutorial.value.index + 1),
        // @ts-ignore
        total: (MERGE_TUTORIAL.value.steps.length),
        // @ts-ignore
        text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
        // @ts-ignore
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        // @ts-ignore
        praised: (tutorial.value.praised),
        // @ts-ignore
        canNext: (step.value?.kind === 'explain'),
        // @ts-ignore
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0](`merge.variants.${VARIANTS.value[0]}`) })),
    }));
    const __VLS_30 = __VLS_29({
        ...{ 'onNext': {} },
        ...{ 'onSkip': {} },
        ...{ 'onPlay': {} },
        ...{ 'onMenu': {} },
        step: (tutorial.value.index + 1),
        total: (MERGE_TUTORIAL.value.steps.length),
        text: (step.value ? __VLS_unwrap(t, {})[0](step.value.text) : null),
        nudge: (tutorial.value.nudge ? __VLS_unwrap(t, {})[0](tutorial.value.nudge) : null),
        praised: (tutorial.value.praised),
        canNext: (step.value?.kind === 'explain'),
        playLabel: (__VLS_unwrap(t, {})[0]('common.tutorial.play', { variant: __VLS_unwrap(t, {})[0](`merge.variants.${VARIANTS.value[0]}`) })),
    }, ...__VLS_functionalComponentArgsRest(__VLS_29));
    let __VLS_33;
    const __VLS_34 = {
        /** @type {typeof __VLS_33.next} */
        onNext: (onNext),
    };
    void __VLS_34;
    const __VLS_35 = {
        /** @type {typeof __VLS_33.skip} */
        onSkip: (skip),
    };
    void __VLS_35;
    const __VLS_36 = {
        /** @type {typeof __VLS_33.play} */
        onPlay: (play),
    };
    void __VLS_36;
    const __VLS_37 = {
        /** @type {typeof __VLS_33.menu} */
        onMenu: (...[$event]) => {
            void $event;
            return (__VLS_unwrap(returnTo, {})[0](__VLS_unwrap(router, {})[0], { name: 'merge' }));
            // @ts-ignore
            [t, t, t, t, t, t, t, hud, run, display, marks, frozen, tutorial, tutorial, tutorial, tutorial, MERGE_TUTORIAL, step, step, step, VARIANTS, returnTo, router,];
        },
    };
    void __VLS_37;
    var __VLS_31;
    var __VLS_32;
    const __VLS_38 = DirectionPad;
    // @ts-ignore
    const __VLS_39 = __VLS_asFunctionalComponent1(__VLS_38, new {}({
        // @ts-ignore
        ...{ 'onTurn': {} },
        // @ts-ignore
        game: "merge",
    }));
    const __VLS_40 = __VLS_39({
        ...{ 'onTurn': {} },
        game: "merge",
    }, ...__VLS_functionalComponentArgsRest(__VLS_39));
    let __VLS_43;
    const __VLS_44 = {
        /** @type {typeof __VLS_43.turn} */
        onTurn: (move),
    };
    void __VLS_44;
    var __VLS_41;
    var __VLS_42;
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
        ...{ class: "visually-hidden" },
        'aria-live': "polite",
    });
    /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
    (__VLS_unwrap(summary, {})[0]);
    // @ts-ignore
    [summary,];
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
