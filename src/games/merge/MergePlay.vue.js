/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue';
import AppButton from '@/components/AppButton.vue';
import AppDialog from '@/components/AppDialog.vue';
import ArcadeBar from '@/components/ArcadeBar.vue';
import ArcadeHud from '@/components/ArcadeHud.vue';
import ArcadeMain from '@/components/ArcadeMain.vue';
import DirectionPad from '@/components/DirectionPad.vue';
import PauseMenu from '@/components/PauseMenu.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import { formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { directionFromKey } from '@/core/input';
import { randomSeed } from '@/core/rng';
import { motionEnabled } from '@/core/theme';
import { useArcadeSession } from '@/core/useArcadeSession';
import { highestTile, newRun, slide, targetOf } from './logic/engine';
import MergeBoard from './MergeBoard.vue';
import { recordHighestTile, runSlot } from './store';
import MergeRules from './MergeRules.vue';
const { defineProps, } = {};
const props = defineProps();
/** Duration of the slide phase; matches `--dur-fast` used by the board's transition. */
const SLIDE_MS = 120;
// ---------------------------------------------------------------------------
// Session: a new run (`?new=1`) or the saved one of this variant; saved after every move.
const slot = runSlot(props.variant);
const session = useArcadeSession({
    gameId: 'merge',
    variant: props.variant,
    slot,
    newGame: props.newGame,
    params: { variant: props.variant },
    create: () => newRun(props.variant, randomSeed()),
    snapshot: () => (run.value && !run.value.over ? run.value : null),
    hasMoves: (current) => current.moves > 0,
    abandon: () => recordRun(run.value),
    restart,
    onKeydown,
});
const { menuOpen, showRules, confirmNew, result } = session;
const run = shallowRef(session.initial);
function toDisplay(current) {
    return (current?.tiles ?? []).map((tile) => ({ ...tile, state: 'normal' }));
}
const display = shallowRef(toDisplay(session.initial));
const targetOpen = ref(false);
const blocked = computed(() => !run.value ||
    run.value.over ||
    menuOpen.value ||
    showRules.value ||
    confirmNew.value ||
    targetOpen.value ||
    result.value !== null);
const bestScore = session.best(() => run.value?.score ?? 0);
const title = t('common.arcade.title', { game: t('merge.name'), variant: t(`merge.variants.${props.variant}`) });
// ---------------------------------------------------------------------------
// Screen readers: the board after every move, row by row, and the score (polite).
const summary = ref('');
function describe(current) {
    const size = current.size;
    const grid = Array.from({ length: size * size }, () => 0);
    for (const tile of current.tiles)
        grid[tile.cell] = tile.value;
    const rows = Array.from({ length: size }, (_, r) => t('merge.play.row', {
        n: r + 1,
        cells: grid
            .slice(r * size, r * size + size)
            .map((value) => (value > 0 ? formatNumber(value) : t('merge.play.empty')))
            .join(', '),
    }));
    return t('merge.play.summary', { rows: rows.join(' '), score: formatNumber(current.score) });
}
// ---------------------------------------------------------------------------
// Moves (with a queue of at most one direction while an animation runs)
let animating = false;
let queued = null;
let alive = true;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function move(direction) {
    if (blocked.value)
        return;
    if (animating) {
        queued = direction;
        return;
    }
    const current = run.value;
    const outcome = slide(current, direction);
    if (!outcome.moved) {
        summary.value = t('merge.play.noMove');
        return;
    }
    animating = true;
    session.countStart(current);
    run.value = outcome.run;
    session.persist();
    summary.value = describe(outcome.run);
    if (motionEnabled.value) {
        // Phase 1: every old tile slides to its destination (merging tiles onto their partner).
        display.value = display.value.map((tile) => ({
            ...tile,
            cell: outcome.destinations.get(tile.id) ?? tile.cell,
            state: 'normal',
        }));
        await wait(SLIDE_MS);
        if (!alive)
            return;
    }
    // Phase 2: merged tiles pop, the new tile appears.
    display.value = outcome.run.tiles.map((tile) => ({
        ...tile,
        state: outcome.mergedIds.has(tile.id)
            ? 'merged'
            : tile.id === outcome.spawned?.id
                ? 'new'
                : 'normal',
    }));
    if (outcome.run.over)
        finishRun();
    else if (outcome.reachedTarget)
        targetOpen.value = true;
    animating = false;
    const next = queued;
    queued = null;
    if (next)
        void move(next);
}
onBeforeUnmount(() => {
    alive = false;
});
/** Records score and top tile of a run that had moves. */
function recordRun(current) {
    const { newBest } = session.finish(current.score);
    const newTile = recordHighestTile(props.variant, highestTile(current.tiles));
    return { newBest, newTile };
}
function finishRun() {
    const current = run.value;
    if (!current)
        return;
    slot.clear();
    const { newBest, newTile } = recordRun(current);
    result.value = {
        score: current.score,
        best: bestScore.value,
        highest: highestTile(current.tiles),
        moves: current.moves,
        newBest,
        newTile,
    };
}
// ---------------------------------------------------------------------------
// New run, target dialog
function restart(next) {
    targetOpen.value = false;
    queued = null;
    summary.value = '';
    run.value = next;
    display.value = toDisplay(next);
}
function keepPlaying() {
    if (!run.value)
        return;
    run.value = { ...run.value, keepPlaying: true };
    targetOpen.value = false;
    session.persist();
}
const resultRows = computed(() => {
    const r = result.value;
    if (!r)
        return [];
    return [
        { label: t('common.score'), value: formatNumber(r.score), highlight: r.newBest },
        { label: t('common.best'), value: formatNumber(r.best) },
        { label: t('merge.result.highestTile'), value: formatNumber(r.highest), highlight: r.newTile },
        { label: t('merge.result.moves'), value: formatNumber(r.moves) },
    ];
});
const resultBadge = computed(() => {
    if (result.value?.newBest)
        return t('common.newBest');
    if (result.value?.newTile)
        return t('merge.result.newRecordTile');
    return undefined;
});
const hud = computed(() => run.value
    ? [
        { label: t('common.score'), value: formatNumber(run.value.score) },
        { label: t('merge.play.best'), value: formatNumber(bestScore.value) },
        { label: t('merge.play.target'), value: formatNumber(targetOf(props.variant)), accent: true },
    ]
    : []);
// ---------------------------------------------------------------------------
// Keyboard
function onKeydown(event) {
    const direction = directionFromKey(event.key);
    if (!direction)
        return;
    event.preventDefault();
    void move(direction);
}
const __VLS_ctx = {
    ...{},
    ...{},
    ...{},
};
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
void {};
void {};
void {};
void {};
void {};
void {};
void {};
const __VLS_dotValueBindings = () => ({
    run: {},
    result: {},
    menuOpen: {},
    session: {},
});
const __VLS_template = () => {
    const { run, result, menuOpen, session } = __VLS_dotValueBindings();
    void {};
    const __VLS_0 = ArcadeBar || ArcadeBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        ...{ 'onPause': {} },
        // @ts-ignore
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(title, {})[0]),
        // @ts-ignore
        backTo: ({ name: 'merge' }),
        // @ts-ignore
        tutorial: ({ name: 'merge-tutorial' }),
        // @ts-ignore
        canPause: (run.value !== null),
        // @ts-ignore
        pauseDisabled: (result.value !== null),
    }));
    const __VLS_2 = __VLS_1({
        ...{ 'onPause': {} },
        rulesOpen: (__VLS_unwrap(showRules, {})[0]),
        title: (__VLS_unwrap(title, {})[0]),
        backTo: ({ name: 'merge' }),
        tutorial: ({ name: 'merge-tutorial' }),
        canPause: (run.value !== null),
        pauseDisabled: (result.value !== null),
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    let __VLS_5;
    const __VLS_6 = {
        /** @type {typeof __VLS_5.pause} */
        onPause: (...[$event]) => {
            void $event;
            return (menuOpen.value = true);
            // @ts-ignore
            [showRules, title, run, result, menuOpen,];
        },
    };
    void __VLS_6;
    var __VLS_3;
    var __VLS_4;
    const { default: __VLS_7 } = __VLS_nonNull(__VLS_3.slots);
    const __VLS_8 = MergeRules;
    // @ts-ignore
    const __VLS_9 = __VLS_asFunctionalComponent1(__VLS_8, new {}({}));
    const __VLS_10 = __VLS_9({}, ...__VLS_functionalComponentArgsRest(__VLS_9));
    // @ts-ignore
    [];
    if (run.value) {
        const __VLS_13 = ArcadeMain || ArcadeMain;
        // @ts-ignore
        const __VLS_14 = __VLS_asFunctionalComponent1(__VLS_13, new {}({
            // @ts-ignore
            backdrop: "merge",
        }));
        const __VLS_15 = __VLS_14({
            backdrop: "merge",
        }, ...__VLS_functionalComponentArgsRest(__VLS_14));
        var __VLS_16;
        const { default: __VLS_18 } = __VLS_nonNull(__VLS_16.slots);
        const __VLS_19 = ArcadeHud;
        // @ts-ignore
        const __VLS_20 = __VLS_asFunctionalComponent1(__VLS_19, new {}({
            // @ts-ignore
            game: "merge",
            // @ts-ignore
            stats: (__VLS_unwrap(hud, {})[0]),
        }));
        const __VLS_21 = __VLS_20({
            game: "merge",
            stats: (__VLS_unwrap(hud, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_20));
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "board-wrap" },
        });
        /** @type {__VLS_StyleScopedClasses['board-wrap']} */ ;
        const __VLS_24 = MergeBoard;
        // @ts-ignore
        const __VLS_25 = __VLS_asFunctionalComponent1(__VLS_24, new {}({
            // @ts-ignore
            ...{ 'onMove': {} },
            // @ts-ignore
            size: (run.value.size),
            // @ts-ignore
            tiles: (__VLS_unwrap(display, {})[0]),
        }));
        const __VLS_26 = __VLS_25({
            ...{ 'onMove': {} },
            size: (run.value.size),
            tiles: (__VLS_unwrap(display, {})[0]),
        }, ...__VLS_functionalComponentArgsRest(__VLS_25));
        let __VLS_29;
        const __VLS_30 = {
            /** @type {typeof __VLS_29.move} */
            onMove: (move),
        };
        void __VLS_30;
        var __VLS_27;
        var __VLS_28;
        const __VLS_31 = DirectionPad;
        // @ts-ignore
        const __VLS_32 = __VLS_asFunctionalComponent1(__VLS_31, new {}({
            // @ts-ignore
            ...{ 'onTurn': {} },
            // @ts-ignore
            game: "merge",
        }));
        const __VLS_33 = __VLS_32({
            ...{ 'onTurn': {} },
            game: "merge",
        }, ...__VLS_functionalComponentArgsRest(__VLS_32));
        let __VLS_36;
        const __VLS_37 = {
            /** @type {typeof __VLS_36.turn} */
            onTurn: (move),
        };
        void __VLS_37;
        var __VLS_34;
        var __VLS_35;
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "hint muted" },
        });
        /** @type {__VLS_StyleScopedClasses['hint']} */ ;
        /** @type {__VLS_StyleScopedClasses['muted']} */ ;
        (__VLS_unwrap(t, {})[0]('merge.play.swipeHint'));
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "visually-hidden" },
            'aria-live': "polite",
        });
        /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
        (__VLS_unwrap(summary, {})[0]);
        // @ts-ignore
        [run, run, hud, display, t, summary,];
    }
    const __VLS_38 = PauseMenu;
    // @ts-ignore
    const __VLS_39 = __VLS_asFunctionalComponent1(__VLS_38, new {}({
        // @ts-ignore
        ...{ 'onNew': {} },
        // @ts-ignore
        ...{ 'onConfirmed': {} },
        // @ts-ignore
        ...{ 'onQuit': {} },
        // @ts-ignore
        open: (menuOpen.value),
        // @ts-ignore
        confirm: (__VLS_unwrap(confirmNew, {})[0]),
        // @ts-ignore
        confirmMessage: (__VLS_unwrap(t, {})[0]('merge.pause.confirmNew')),
    }));
    const __VLS_40 = __VLS_39({
        ...{ 'onNew': {} },
        ...{ 'onConfirmed': {} },
        ...{ 'onQuit': {} },
        open: (menuOpen.value),
        confirm: (__VLS_unwrap(confirmNew, {})[0]),
        confirmMessage: (__VLS_unwrap(t, {})[0]('merge.pause.confirmNew')),
    }, ...__VLS_functionalComponentArgsRest(__VLS_39));
    let __VLS_43;
    const __VLS_44 = {
        /** @type {typeof __VLS_43.new} */
        onNew: (session.value.requestNew),
    };
    void __VLS_44;
    const __VLS_45 = {
        /** @type {typeof __VLS_43.confirmed} */
        onConfirmed: (session.value.startNew),
    };
    void __VLS_45;
    const __VLS_46 = {
        /** @type {typeof __VLS_43.quit} */
        onQuit: (session.value.toMenu),
    };
    void __VLS_46;
    var __VLS_41;
    var __VLS_42;
    const __VLS_47 = AppDialog || AppDialog;
    // @ts-ignore
    const __VLS_48 = __VLS_asFunctionalComponent1(__VLS_47, new {}({
        // @ts-ignore
        ...{ 'onClose': {} },
        // @ts-ignore
        open: (__VLS_unwrap(targetOpen, {})[0]),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('merge.target.title', { target: __VLS_unwrap(formatNumber, {})[0](__VLS_unwrap(targetOf, {})[0](__VLS_ctx.variant)) })),
        // @ts-ignore
        dismissible: (false),
    }));
    const __VLS_49 = __VLS_48({
        ...{ 'onClose': {} },
        open: (__VLS_unwrap(targetOpen, {})[0]),
        title: (__VLS_unwrap(t, {})[0]('merge.target.title', { target: __VLS_unwrap(formatNumber, {})[0](__VLS_unwrap(targetOf, {})[0](__VLS_ctx.variant)) })),
        dismissible: (false),
    }, ...__VLS_functionalComponentArgsRest(__VLS_48));
    let __VLS_52;
    const __VLS_53 = {
        /** @type {typeof __VLS_52.close} */
        onClose: (keepPlaying),
    };
    void __VLS_53;
    var __VLS_50;
    var __VLS_51;
    const { default: __VLS_54 } = __VLS_nonNull(__VLS_50.slots);
    __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({});
    (__VLS_unwrap(t, {})[0]('merge.target.text'));
    {
        const { actions: __VLS_55 } = __VLS_nonNull(__VLS_50.slots);
        const __VLS_56 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_57 = __VLS_asFunctionalComponent1(__VLS_56, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            block: true,
        }));
        const __VLS_58 = __VLS_57({
            ...{ 'onClick': {} },
            variant: "primary",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_57));
        let __VLS_61;
        const __VLS_62 = {
            /** @type {typeof __VLS_61.click} */
            onClick: (keepPlaying),
        };
        void __VLS_62;
        var __VLS_59;
        var __VLS_60;
        const { default: __VLS_63 } = __VLS_nonNull(__VLS_59.slots);
        (__VLS_unwrap(t, {})[0]('merge.target.keepPlaying'));
        // @ts-ignore
        [menuOpen, t, t, t, t, confirmNew, session, session, session, targetOpen, formatNumber, targetOf, variant,];
        const __VLS_64 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_65 = __VLS_asFunctionalComponent1(__VLS_64, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            block: true,
        }));
        const __VLS_66 = __VLS_65({
            ...{ 'onClick': {} },
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_65));
        let __VLS_69;
        const __VLS_70 = {
            /** @type {typeof __VLS_69.click} */
            onClick: (session.value.startNew),
        };
        void __VLS_70;
        var __VLS_67;
        var __VLS_68;
        const { default: __VLS_71 } = __VLS_nonNull(__VLS_67.slots);
        (__VLS_unwrap(t, {})[0]('merge.target.newGame'));
        // @ts-ignore
        [t, session,];
        // @ts-ignore
        [];
    }
    // @ts-ignore
    [];
    const __VLS_72 = ResultDialog || ResultDialog;
    // @ts-ignore
    const __VLS_73 = __VLS_asFunctionalComponent1(__VLS_72, new {}({
        // @ts-ignore
        onMenu: (session.value.toMenu),
        // @ts-ignore
        menuLabel: (__VLS_unwrap(t, {})[0]('merge.result.menu')),
        // @ts-ignore
        onHome: (session.value.toHome),
        // @ts-ignore
        open: (result.value !== null),
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('merge.result.gameOver')),
        // @ts-ignore
        share: (result.value ? { game: 'merge', variant: __VLS_ctx.variant, result: __VLS_unwrap(formatNumber, {})[0](result.value.score), kind: 'score', newBest: result.value.newBest } : undefined),
        // @ts-ignore
        celebrate: (result.value?.newBest ?? false),
        // @ts-ignore
        rows: (__VLS_unwrap(resultRows, {})[0]),
        // @ts-ignore
        badge: (__VLS_unwrap(resultBadge, {})[0]),
    }));
    const __VLS_74 = __VLS_73({
        onMenu: (session.value.toMenu),
        menuLabel: (__VLS_unwrap(t, {})[0]('merge.result.menu')),
        onHome: (session.value.toHome),
        open: (result.value !== null),
        title: (__VLS_unwrap(t, {})[0]('merge.result.gameOver')),
        share: (result.value ? { game: 'merge', variant: __VLS_ctx.variant, result: __VLS_unwrap(formatNumber, {})[0](result.value.score), kind: 'score', newBest: result.value.newBest } : undefined),
        celebrate: (result.value?.newBest ?? false),
        rows: (__VLS_unwrap(resultRows, {})[0]),
        badge: (__VLS_unwrap(resultBadge, {})[0]),
    }, ...__VLS_functionalComponentArgsRest(__VLS_73));
    var __VLS_75;
    const { default: __VLS_77 } = __VLS_nonNull(__VLS_75.slots);
    {
        const { actions: __VLS_78 } = __VLS_nonNull(__VLS_75.slots);
        const __VLS_79 = AppButton || AppButton;
        // @ts-ignore
        const __VLS_80 = __VLS_asFunctionalComponent1(__VLS_79, new {}({
            // @ts-ignore
            ...{ 'onClick': {} },
            // @ts-ignore
            variant: "primary",
            // @ts-ignore
            block: true,
        }));
        const __VLS_81 = __VLS_80({
            ...{ 'onClick': {} },
            variant: "primary",
            block: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_80));
        let __VLS_84;
        const __VLS_85 = {
            /** @type {typeof __VLS_84.click} */
            onClick: (session.value.startNew),
        };
        void __VLS_85;
        var __VLS_82;
        var __VLS_83;
        const { default: __VLS_86 } = __VLS_nonNull(__VLS_82.slots);
        (__VLS_unwrap(t, {})[0]('common.arcade.playAgain'));
        // @ts-ignore
        [result, result, result, result, result, t, t, t, session, session, session, formatNumber, variant, resultRows, resultBadge,];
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
const __VLS_export = (await import('vue')).defineComponent({
    __typeProps: {},
});
export default {};
