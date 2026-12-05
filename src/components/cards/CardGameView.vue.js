/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, toRaw, watch } from 'vue';
import { useRouter } from 'vue-router';
import AppBar from '@/components/AppBar.vue';
import GameBackdrop from '@/components/GameBackdrop.vue';
import AppButton from '@/components/AppButton.vue';
import AppDialog from '@/components/AppDialog.vue';
import AppIcon from '@/components/AppIcon.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import LoadingOverlay from '@/components/LoadingOverlay.vue';
import ResultDialog from '@/components/ResultDialog.vue';
import { idOf, isUp } from '@/core/cards/cards';
import { HINT_COST, UNDO_COST, WIN_BONUS, cardSaveKey, replay, timeBonus } from '@/core/cards/game';
import { formatDuration, formatNumber } from '@/core/format';
import { gameName, t } from '@/core/i18n';
import { returnTo } from '@/core/navigation';
import { recordDaily } from '@/core/daily';
import { decodeSeed, moveOrigin, originOf } from '@/core/seeded';
import { recordFinish, recordStart } from '@/core/stats';
import { load, remove, save } from '@/core/storage';
import { motionEnabled } from '@/core/theme';
import { useStopwatch } from '@/core/timer';
import { showToast } from '@/core/toast';
import CardTable from './CardTable.vue';
import { cardWidth } from './sizing';
const { defineProps, } = {};
const __VLS_export = ((__VLS_props, __VLS_ctx, __VLS_exposed, __VLS_setup = (async () => {
    const props = defineProps();
    const router = useRouter();
    const saveKey = computed(() => cardSaveKey(props.game.id));
    const settings = props.game.settings;
    const status = ref('loading');
    const run = ref(null);
    const state = shallowRef(null);
    const movePoints = ref(0);
    const stopwatch = useStopwatch(0);
    const selected = ref(null);
    const announcement = ref('');
    const pointsMode = computed(() => settings.value.scoring === 'points');
    const deck = computed(() => (run.value ? props.game.deck(run.value.variant) : []));
    // The table area's size decides between the normal and the wide (landscape) layout: the
    // wide one is used when it gives clearly larger cards. Card sizes only depend on where the
    // piles are, not on the cards in them, so the choice stays put during a game.
    const tableArea = ref(null);
    const area = ref({ width: 0, height: 0 });
    let areaObserver = null;
    watch(tableArea, (el) => {
        areaObserver?.disconnect();
        areaObserver = null;
        if (!el)
            return;
        const measure = () => {
            area.value = { width: el.clientWidth, height: el.clientHeight };
        };
        measure();
        if (typeof ResizeObserver !== 'undefined') {
            areaObserver = new ResizeObserver(measure);
            areaObserver.observe(el);
        }
    });
    const wide = computed(() => {
        const current = state.value;
        const wideColumns = props.game.wideColumns;
        const { width, height } = area.value;
        if (!current || !wideColumns || width <= 0 || height <= 0)
            return false;
        const normal = cardWidth(props.game.layout(current, false), props.game.columns, width, height);
        return cardWidth(props.game.layout(current, true), wideColumns, width, height) > normal * 1.05;
    });
    const columns = computed(() => (wide.value ? props.game.wideColumns : props.game.columns));
    const piles = computed(() => (state.value ? props.game.layout(state.value, wide.value) : []));
    const actions = computed(() => run.value?.marks.length ?? 0);
    const winExtra = computed(() => status.value === 'won' && state.value
        ? WIN_BONUS + timeBonus(stopwatch.elapsedMs.value) + (props.game.winPoints?.(state.value) ?? 0)
        : 0);
    const score = computed(() => {
        const g = run.value;
        if (!g)
            return 0;
        const raw = (props.game.startPoints ?? 0) + movePoints.value - g.undos * UNDO_COST - g.hintsUsed * HINT_COST;
        return Math.max(0, raw) + winExtra.value;
    });
    const hud = computed(() => (state.value ? props.game.hud(state.value) : []));
    const finishMoves = computed(() => status.value === 'playing' && state.value && props.game.autoFinish ? props.game.autoFinish(state.value) : null);
    // --- Persistence ------------------------------------------------------------------
    function isSave(raw) {
        if (typeof raw !== 'object' || raw === null)
            return false;
        const s = raw;
        const int = (n) => Number.isInteger(n) && n >= 0;
        return (int(s.seed) &&
            props.game.rules.variants.includes(s.variant) &&
            Array.isArray(s.moves) &&
            s.moves.every((m) => props.game.rules.isMove(m)) &&
            Array.isArray(s.marks) &&
            s.marks.every((m, i) => int(m) && m <= s.moves.length && (i === 0 || m >= s.marks[i - 1])) &&
            int(s.undos) &&
            int(s.hintsUsed) &&
            typeof s.elapsedMs === 'number');
    }
    function persist() {
        const g = run.value;
        // Saved only once the player did something in this attempt.
        if (!g || status.value !== 'playing' || !started)
            return;
        save(saveKey.value, { ...toRaw(g), moves: toRaw(g.moves), elapsedMs: Math.round(stopwatch.elapsedMs.value) });
    }
    function onVisibilityChange() {
        if (document.hidden)
            persist();
    }
    let autosave;
    const timers = new Set();
    function later(fn, ms) {
        const id = setTimeout(() => {
            timers.delete(id);
            fn();
        }, ms);
        timers.add(id);
    }
    onMounted(() => {
        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('pagehide', persist);
        window.addEventListener('keydown', onKeydown);
        autosave = setInterval(persist, 5000);
    });
    onBeforeUnmount(() => {
        areaObserver?.disconnect();
        startToken++;
        persist();
        clearInterval(autosave);
        for (const id of timers)
            clearTimeout(id);
        document.removeEventListener('visibilitychange', onVisibilityChange);
        window.removeEventListener('pagehide', persist);
        window.removeEventListener('keydown', onKeydown);
    });
    // --- Starting ------------------------------------------------------------------------
    let startToken = 0;
    let started = false;
    function rebuild(g) {
        const result = replay(props.game.rules, g.variant, g.seed, g.moves);
        if (!result)
            return false;
        state.value = result.state;
        movePoints.value = result.points;
        return true;
    }
    function begin(g, elapsed = 0) {
        run.value = g;
        rebuild(g);
        selected.value = null;
        hint.value = null;
        hintPlan = [];
        showResult.value = false;
        status.value = 'playing';
        gaveUp.value = false;
        stopwatch.reset(elapsed);
        stopwatch.start();
    }
    async function startNew(variant, given, daily = false) {
        const token = ++startToken;
        status.value = 'loading';
        remove(saveKey.value);
        void router.replace({ name: `${props.game.id}-play` });
        let seed;
        if (given === undefined)
            seed = await props.game.deal(variant, settings.value.solvable);
        else if (daily) {
            // The daily's seed grows into the same solvable deal on every device.
            seed = await props.game.dealFrom(variant, given);
            moveOrigin(props.game.id, given, seed);
        }
        else
            seed = given;
        if (token !== startToken)
            return;
        started = false;
        begin({ seed, variant, moves: [], marks: [], undos: 0, hintsUsed: 0, elapsedMs: 0 });
    }
    function restartDeal() {
        const g = run.value;
        if (!g)
            return;
        remove(saveKey.value);
        started = false;
        begin({ ...g, moves: [], marks: [], undos: 0, hintsUsed: 0, elapsedMs: 0 });
    }
    function resume() {
        const saved = load(saveKey.value, null, (raw) => (isSave(raw) ? raw : undefined));
        if (!saved || !replay(props.game.rules, saved.variant, saved.seed, saved.moves))
            return false;
        started = true;
        begin(saved, saved.elapsedMs);
        return true;
    }
    // --- Playing -----------------------------------------------------------------------
    function markStarted(g) {
        if (started)
            return;
        started = true;
        recordStart(props.game.id, g.variant);
    }
    /** Plays one player move and the automatic moves after it. */
    function play(move) {
        const g = run.value;
        const current = state.value;
        if (!g || !current || status.value !== 'playing')
            return false;
        const first = props.game.rules.apply(current, move);
        if (!first)
            return false;
        markStarted(g);
        announcement.value = props.game.describe(current, move);
        const moves = [...g.moves, move];
        let next = first.state;
        let points = movePoints.value + first.points;
        if (props.game.autoMoves) {
            for (const auto of props.game.autoMoves(next, settings.value)) {
                const applied = props.game.rules.apply(next, auto);
                if (!applied)
                    break;
                moves.push(auto);
                next = applied.state;
                points += applied.points;
            }
        }
        // Walk along the hint plan while the played moves follow it; anything else drops it.
        let plan = hintPlan;
        for (const played of moves.slice(g.moves.length)) {
            if (plan.length && JSON.stringify(plan[0]) === JSON.stringify(played))
                plan = plan.slice(1);
            else {
                plan = [];
                break;
            }
        }
        hintPlan = plan;
        g.moves = moves;
        g.marks = [...g.marks, moves.length];
        state.value = next;
        movePoints.value = points;
        selected.value = null;
        hint.value = null;
        afterMove();
        return true;
    }
    function afterMove() {
        const current = state.value;
        if (!current)
            return;
        if (props.game.rules.isWon(current)) {
            win();
            return;
        }
        if (props.game.rules.solverMoves(current).length === 0) {
            if (props.game.endsWhenStuck) {
                lose();
                return;
            }
            showToast(t('cards.play.noMoves'));
        }
        persist();
    }
    function onTap(pile, index) {
        const current = state.value;
        if (!current || status.value !== 'playing')
            return;
        if (!settings.value.tapAuto && pile !== 's') {
            const sel = selected.value;
            if (sel) {
                if (sel.pile === pile) {
                    selected.value = null;
                    return;
                }
                const move = props.game.dropMove(current, sel.pile, sel.index, pile);
                selected.value = null;
                if (!move || !play(move))
                    showToast(t('cards.play.notAllowed'));
                return;
            }
            if (props.game.canPick(current, pile, index)) {
                selected.value = { pile, index };
                const slot = piles.value.find((p) => p.id === pile)?.slots[index];
                if (slot !== undefined && isUp(slot))
                    announcement.value = t('cards.selected', { card: cardName(idOf(slot)) });
            }
            return;
        }
        const move = props.game.tapMove(current, pile, index);
        if (move)
            play(move);
    }
    function onDrop(from, index, to) {
        const current = state.value;
        if (!current)
            return;
        const move = props.game.dropMove(current, from, index, to);
        if (!move || !play(move))
            showToast(t('cards.play.notAllowed'));
    }
    function cardName(id) {
        const card = deck.value[id];
        return card
            ? t('cards.card', {
                rank: t(`cards.ranks.r${card.rank}`),
                suit: t(`cards.suits.s${card.suit}`),
            })
            : '';
    }
    const canUndo = computed(() => status.value === 'playing' && actions.value > 0);
    function undo() {
        const g = run.value;
        if (!g || !canUndo.value)
            return;
        const marks = g.marks.slice(0, -1);
        g.moves = g.moves.slice(0, marks.length ? marks[marks.length - 1] : 0);
        g.marks = marks;
        g.undos += 1;
        hint.value = null;
        hintPlan = [];
        selected.value = null;
        rebuild(g);
        persist();
    }
    function onKeydown(event) {
        if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
            event.preventDefault();
            undo();
        }
        else if (!event.ctrlKey && !event.metaKey && !event.altKey && event.target?.closest?.('.card-table')) {
            if (event.key.toLowerCase() === 'u')
                undo();
            else if (event.key.toLowerCase() === 'd')
                onTap('s', 0);
        }
    }
    function finish() {
        const moves = finishMoves.value;
        if (!moves)
            return;
        const step = (i) => {
            if (i >= moves.length || status.value !== 'playing')
                return;
            play(moves[i]);
            later(() => step(i + 1), motionEnabled.value ? 110 : 0);
        };
        step(0);
    }
    // --- Hints -----------------------------------------------------------------------------
    const hint = ref(null);
    const thinking = ref(false);
    let hintPlan = [];
    async function requestHint() {
        const g = run.value;
        const current = state.value;
        if (!g || !current || status.value !== 'playing' || thinking.value)
            return;
        selected.value = null;
        let plan = hintPlan;
        if (!plan.length || !props.game.rules.apply(current, plan[0])) {
            thinking.value = true;
            const token = startToken;
            plan = (await props.game.plan(g.variant, g.seed, toRaw(g.moves)).catch(() => null)) ?? [];
            thinking.value = false;
            if (token !== startToken || run.value !== g)
                return;
        }
        hintPlan = plan;
        let move = plan[0];
        let maybe = false;
        if (!move) {
            move = props.game.rules.solverMoves(current)[0];
            maybe = true;
        }
        if (!move) {
            showToast(t('cards.play.noMoves'));
            return;
        }
        markStarted(g);
        g.hintsUsed += 1;
        hint.value = { move, text: props.game.describe(current, move), maybe };
        persist();
    }
    function applyHint() {
        const h = hint.value;
        if (!h)
            return;
        play(h.move);
    }
    const hintPiles = computed(() => (hint.value ? props.game.pilesOf(hint.value.move) : null));
    const hintMoved = computed(() => (hint.value ? (props.game.movedOf?.(hint.value.move) ?? null) : null));
    // --- Restart / new deal -----------------------------------------------------------
    const confirm = ref(null);
    function confirmed() {
        const kind = confirm.value;
        confirm.value = null;
        if (kind === 'restart')
            restartDeal();
        else if (kind === 'new')
            void startNew(run.value?.variant ?? props.game.rules.variants[0]);
        else if (kind === 'giveUp')
            giveUp();
    }
    // --- End of a game ----------------------------------------------------------------
    const result = ref(null);
    const showResult = ref(false);
    function win() {
        const g = run.value;
        if (!g)
            return;
        stopwatch.pause();
        status.value = 'won';
        hint.value = null;
        const timeMs = Math.round(stopwatch.elapsedMs.value);
        const finalScore = score.value;
        const best = recordFinish(props.game.id, g.variant, { timeMs, score: finalScore });
        const day = originOf(props.game.id, g.seed)?.daily;
        if (day) {
            const version = props.game.version;
            // The final deal goes along: it is what a later share of the daily sends.
            const seed = g.seed;
            recordDaily(props.game.id, day, pointsMode.value ? { value: finalScore, kind: 'score', version, seed } : { value: timeMs, kind: 'time', version, seed });
        }
        remove(saveKey.value);
        result.value = { timeMs, score: finalScore, newBest: pointsMode.value ? best.newBestScore : best.newBestTime };
        later(() => (showResult.value = true), motionEnabled.value ? 700 : 0);
    }
    function lose() {
        stopwatch.pause();
        status.value = 'lost';
        hint.value = null;
        remove(saveKey.value);
        result.value = { timeMs: Math.round(stopwatch.elapsedMs.value), score: score.value, newBest: false };
        later(() => (showResult.value = true), motionEnabled.value ? 500 : 0);
    }
    /** No move is left (a stuck game that does not end on its own). */
    const stuck = computed(() => status.value === 'playing' && !!state.value && props.game.rules.solverMoves(state.value).length === 0);
    /** Set when the player ended the game (not the rules): another title in the result. */
    const gaveUp = ref(false);
    /** Ends the game without starting a new one: the saved game (and "Continue") goes. */
    function giveUp() {
        if (status.value !== 'playing')
            return;
        gaveUp.value = true;
        lose();
    }
    function undoAfterLoss() {
        showResult.value = false;
        gaveUp.value = false;
        status.value = 'playing';
        stopwatch.start();
        undo();
    }
    const resultRows = computed(() => {
        const g = run.value;
        const r = result.value;
        if (!g || !r)
            return [];
        const rows = [{ label: t('common.difficulty'), value: props.game.variantLabel(g.variant), highlight: false }];
        if (pointsMode.value) {
            rows.push({ label: t('cards.result.score'), value: formatNumber(r.score), highlight: r.newBest });
            if (status.value === 'won') {
                rows.push({ label: t('cards.result.bonus'), value: `+${WIN_BONUS}`, highlight: false });
                rows.push({ label: t('cards.result.timeBonus'), value: `+${timeBonus(r.timeMs)}`, highlight: false });
            }
        }
        rows.push({ label: t('common.time'), value: formatDuration(r.timeMs), highlight: !pointsMode.value && r.newBest });
        rows.push({ label: t('cards.result.moves'), value: String(actions.value), highlight: false });
        rows.push({ label: t('common.hints'), value: String(g.hintsUsed), highlight: false });
        return rows;
    });
    function playAgain() {
        showResult.value = false;
        void startNew(run.value?.variant ?? props.game.rules.variants[0]);
    }
    function tryAgain() {
        showResult.value = false;
        restartDeal();
    }
    function goToMenu() {
        showResult.value = false;
        void returnTo(router, { name: props.game.id });
    }
    function goHome() {
        showResult.value = false;
        void returnTo(router, { name: 'home' });
    }
    const showRules = ref(false);
    watch(() => props.newGame, (value) => {
        if (value !== undefined && props.game.rules.variants.includes(value)) {
            void startNew(value, decodeSeed(props.seed), props.daily !== undefined);
        }
    }, { immediate: true });
    if (props.newGame === undefined && !resume()) {
        void router.replace({ name: props.game.id });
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
    void {};
    void {};
    void {};
    const __VLS_dotValueBindings = () => ({
        status: {},
        pointsMode: {},
        stopwatch: {},
        showRules: {},
        run: {},
        state: {},
        hint: {},
        thinking: {},
        settings: {},
        canUndo: {},
        finishMoves: {},
        stuck: {},
        confirm: {},
        router: {},
        gaveUp: {},
        result: {},
    });
    const __VLS_template = () => {
        const { status, pointsMode, stopwatch, showRules, run, state, hint, thinking, settings, canUndo, finishMoves, stuck, confirm, router, gaveUp, result } = __VLS_dotValueBindings();
        void {};
        /** @type {__VLS_StyleScopedClasses['hud']} */ ;
        /** @type {__VLS_StyleScopedClasses['hud']} */ ;
        /** @type {__VLS_StyleScopedClasses['hud']} */ ;
        /** @type {__VLS_StyleScopedClasses['hud']} */ ;
        /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
        /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
        /** @type {__VLS_StyleScopedClasses['play']} */ ;
        /** @type {__VLS_StyleScopedClasses['table-area']} */ ;
        /** @type {__VLS_StyleScopedClasses['info']} */ ;
        /** @type {__VLS_StyleScopedClasses['hud']} */ ;
        /** @type {__VLS_StyleScopedClasses['hud']} */ ;
        /** @type {__VLS_StyleScopedClasses['hud']} */ ;
        /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
        /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
        /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
        /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
        const __VLS_0 = AppBar || AppBar;
        // @ts-ignore
        const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
            // @ts-ignore
            title: (__VLS_unwrap(gameName, {})[0](__VLS_ctx.game.id)),
            // @ts-ignore
            backTo: ({ name: __VLS_ctx.game.id }),
        }));
        const __VLS_2 = __VLS_1({
            title: (__VLS_unwrap(gameName, {})[0](__VLS_ctx.game.id)),
            backTo: ({ name: __VLS_ctx.game.id }),
        }, ...__VLS_functionalComponentArgsRest(__VLS_1));
        var __VLS_3;
        const { default: __VLS_5 } = __VLS_nonNull(__VLS_3.slots);
        {
            const { actions: __VLS_6 } = __VLS_nonNull(__VLS_3.slots);
            if (status.value !== 'loading') {
                __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                    ...{ class: "timer tabular" },
                    'aria-label': (pointsMode.value ? __VLS_unwrap(t, {})[0]('cards.play.score') : __VLS_unwrap(t, {})[0]('common.time')),
                });
                /** @type {__VLS_StyleScopedClasses['timer']} */ ;
                /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
                if (pointsMode.value) {
                    const __VLS_7 = AppIcon;
                    // @ts-ignore
                    const __VLS_8 = __VLS_asFunctionalComponent1(__VLS_7, new {}({
                        // @ts-ignore
                        name: "star",
                        // @ts-ignore
                        size: (18),
                    }));
                    const __VLS_9 = __VLS_8({
                        name: "star",
                        size: (18),
                    }, ...__VLS_functionalComponentArgsRest(__VLS_8));
                    (__VLS_unwrap(formatNumber, {})[0](__VLS_unwrap(score, {})[0]));
                }
                else {
                    const __VLS_12 = AppIcon;
                    // @ts-ignore
                    const __VLS_13 = __VLS_asFunctionalComponent1(__VLS_12, new {}({
                        // @ts-ignore
                        name: "clock",
                        // @ts-ignore
                        size: (18),
                    }));
                    const __VLS_14 = __VLS_13({
                        name: "clock",
                        size: (18),
                    }, ...__VLS_functionalComponentArgsRest(__VLS_13));
                    (__VLS_unwrap(formatDuration, {})[0](stopwatch.value.elapsedMs.value));
                }
            }
            __VLS_asFunctionalElement1(__VLS_intrinsics.button, __VLS_intrinsics.button)({
                ...{ onClick: (...[$event]) => {
                        void $event;
                        return (showRules.value = true);
                        // @ts-ignore
                        [gameName, game, game, status, pointsMode, pointsMode, t, t, formatNumber, score, formatDuration, stopwatch, showRules,];
                    } },
                type: "button",
                ...{ class: "icon-btn" },
                'aria-label': (__VLS_unwrap(t, {})[0]('cards.play.rules')),
            });
            /** @type {__VLS_StyleScopedClasses['icon-btn']} */ ;
            const __VLS_17 = AppIcon;
            // @ts-ignore
            const __VLS_18 = __VLS_asFunctionalComponent1(__VLS_17, new {}({
                // @ts-ignore
                name: "info",
            }));
            const __VLS_19 = __VLS_18({
                name: "info",
            }, ...__VLS_functionalComponentArgsRest(__VLS_18));
            // @ts-ignore
            [t,];
        }
        // @ts-ignore
        [];
        __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
            ...{ class: "play" },
            ...{ style: ({ '--card-back': `var(--game-${__VLS_ctx.game.id})`, '--game-text': `var(--game-${__VLS_ctx.game.id})` }) },
        });
        /** @type {__VLS_StyleScopedClasses['play']} */ ;
        const __VLS_22 = GameBackdrop;
        // @ts-ignore
        const __VLS_23 = __VLS_asFunctionalComponent1(__VLS_22, new {}({
            // @ts-ignore
            game: (__VLS_ctx.game.id),
        }));
        const __VLS_24 = __VLS_23({
            game: (__VLS_ctx.game.id),
        }, ...__VLS_functionalComponentArgsRest(__VLS_23));
        if (status.value === 'loading' || !run.value || !state.value) {
            const __VLS_27 = LoadingOverlay;
            // @ts-ignore
            const __VLS_28 = __VLS_asFunctionalComponent1(__VLS_27, new {}({
                // @ts-ignore
                label: (__VLS_unwrap(t, {})[0]('common.generating')),
            }));
            const __VLS_29 = __VLS_28({
                label: (__VLS_unwrap(t, {})[0]('common.generating')),
            }, ...__VLS_functionalComponentArgsRest(__VLS_28));
        }
        else {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "info" },
                'aria-live': "polite",
            });
            /** @type {__VLS_StyleScopedClasses['info']} */ ;
            if (hint.value) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                    ...{ class: "info__hint" },
                });
                /** @type {__VLS_StyleScopedClasses['info__hint']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.strong, __VLS_intrinsics.strong)({});
                (__VLS_unwrap(t, {})[0]('cards.play.hintTitle'));
                (hint.value.text);
                if (hint.value.maybe) {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({
                        ...{ class: "muted" },
                    });
                    /** @type {__VLS_StyleScopedClasses['muted']} */ ;
                    (__VLS_unwrap(t, {})[0]('cards.play.hintMaybe'));
                }
            }
            else if (thinking.value) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                    ...{ class: "info__hint muted" },
                });
                /** @type {__VLS_StyleScopedClasses['info__hint']} */ ;
                /** @type {__VLS_StyleScopedClasses['muted']} */ ;
                (__VLS_unwrap(t, {})[0]('cards.play.thinking'));
            }
            else {
                __VLS_asFunctionalElement1(__VLS_intrinsics.dl, __VLS_intrinsics.dl)({
                    ...{ class: "hud tabular" },
                });
                /** @type {__VLS_StyleScopedClasses['hud']} */ ;
                /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                    ...{ class: "hud__wide" },
                });
                /** @type {__VLS_StyleScopedClasses['hud__wide']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({});
                (__VLS_unwrap(t, {})[0]('common.difficulty'));
                __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({
                    ...{ class: "hud__level" },
                });
                /** @type {__VLS_StyleScopedClasses['hud__level']} */ ;
                (__VLS_ctx.game.variantLabel(run.value.variant));
                __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({});
                __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({});
                (__VLS_unwrap(t, {})[0]('cards.play.moves'));
                __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({});
                (__VLS_unwrap(actions, {})[0]);
                const __VLS_32 = __VLS_tryAsConstant((__VLS_unwrap(hud, {})[0]));
                for (const [item] of __VLS_vFor(__VLS_nonNull(__VLS_32))) {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                        key: (item.label),
                    });
                    __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({});
                    (item.label);
                    __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({});
                    (item.value);
                    // @ts-ignore
                    [game, game, game, game, status, t, t, t, t, t, t, run, run, state, hint, hint, hint, thinking, actions, hud,];
                }
            }
            __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
                ...{ class: "visually-hidden" },
                'aria-live': "polite",
            });
            /** @type {__VLS_StyleScopedClasses['visually-hidden']} */ ;
            (__VLS_unwrap(announcement, {})[0]);
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ref: "tableArea",
                ...{ class: "table-area" },
            });
            /** @type {__VLS_StyleScopedClasses['table-area']} */ ;
            const __VLS_33 = CardTable;
            // @ts-ignore
            const __VLS_34 = __VLS_asFunctionalComponent1(__VLS_33, new {}({
                // @ts-ignore
                ...{ 'onTap': {} },
                // @ts-ignore
                ...{ 'onDrop': {} },
                // @ts-ignore
                piles: (__VLS_unwrap(piles, {})[0]),
                // @ts-ignore
                deck: (__VLS_unwrap(deck, {})[0]),
                // @ts-ignore
                columns: (__VLS_unwrap(columns, {})[0]),
                // @ts-ignore
                canPick: ((pile, index) => __VLS_ctx.game.canPick(state.value, pile, index)),
                // @ts-ignore
                selected: (__VLS_unwrap(selected, {})[0]),
                // @ts-ignore
                hint: (__VLS_unwrap(hintPiles, {})[0]),
                // @ts-ignore
                hintMoved: (__VLS_unwrap(hintMoved, {})[0]),
                // @ts-ignore
                fourColor: (settings.value.fourColor),
                // @ts-ignore
                disabled: (status.value !== 'playing'),
            }));
            const __VLS_35 = __VLS_34({
                ...{ 'onTap': {} },
                ...{ 'onDrop': {} },
                piles: (__VLS_unwrap(piles, {})[0]),
                deck: (__VLS_unwrap(deck, {})[0]),
                columns: (__VLS_unwrap(columns, {})[0]),
                canPick: ((pile, index) => __VLS_ctx.game.canPick(state.value, pile, index)),
                selected: (__VLS_unwrap(selected, {})[0]),
                hint: (__VLS_unwrap(hintPiles, {})[0]),
                hintMoved: (__VLS_unwrap(hintMoved, {})[0]),
                fourColor: (settings.value.fourColor),
                disabled: (status.value !== 'playing'),
            }, ...__VLS_functionalComponentArgsRest(__VLS_34));
            let __VLS_38;
            const __VLS_39 = {
                /** @type {typeof __VLS_38.tap} */
                onTap: (onTap),
            };
            void __VLS_39;
            const __VLS_40 = {
                /** @type {typeof __VLS_38.drop} */
                onDrop: (onDrop),
            };
            void __VLS_40;
            var __VLS_36;
            var __VLS_37;
            if (hint.value) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                    ...{ class: "toolbar" },
                });
                /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
                const __VLS_41 = AppButton;
                // @ts-ignore
                const __VLS_42 = __VLS_asFunctionalComponent1(__VLS_41, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    ...{ class: "toolbar__icon" },
                    // @ts-ignore
                    icon: "close",
                    // @ts-ignore
                    label: (__VLS_unwrap(t, {})[0]('common.close')),
                }));
                const __VLS_43 = __VLS_42({
                    ...{ 'onClick': {} },
                    ...{ class: "toolbar__icon" },
                    icon: "close",
                    label: (__VLS_unwrap(t, {})[0]('common.close')),
                }, ...__VLS_functionalComponentArgsRest(__VLS_42));
                let __VLS_46;
                const __VLS_47 = {
                    /** @type {typeof __VLS_46.click} */
                    onClick: (...[$event]) => {
                        void $event;
                        if (!!(status.value === 'loading' || !run.value || !state.value))
                            throw 0;
                        if (!(hint.value))
                            throw 0;
                        return (hint.value = null);
                        // @ts-ignore
                        [game, status, t, state, hint, hint, announcement, piles, deck, columns, selected, hintPiles, hintMoved, settings,];
                    },
                };
                void __VLS_47;
                /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
                var __VLS_44;
                var __VLS_45;
                const __VLS_48 = AppButton || AppButton;
                // @ts-ignore
                const __VLS_49 = __VLS_asFunctionalComponent1(__VLS_48, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    variant: "primary",
                }));
                const __VLS_50 = __VLS_49({
                    ...{ 'onClick': {} },
                    variant: "primary",
                }, ...__VLS_functionalComponentArgsRest(__VLS_49));
                let __VLS_53;
                const __VLS_54 = {
                    /** @type {typeof __VLS_53.click} */
                    onClick: (applyHint),
                };
                void __VLS_54;
                var __VLS_51;
                var __VLS_52;
                const { default: __VLS_55 } = __VLS_nonNull(__VLS_51.slots);
                (__VLS_unwrap(t, {})[0]('common.apply'));
                // @ts-ignore
                [t,];
            }
            else {
                __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                    ...{ class: "toolbar" },
                });
                /** @type {__VLS_StyleScopedClasses['toolbar']} */ ;
                const __VLS_56 = AppButton;
                // @ts-ignore
                const __VLS_57 = __VLS_asFunctionalComponent1(__VLS_56, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    ...{ class: "toolbar__icon" },
                    // @ts-ignore
                    icon: "undo",
                    // @ts-ignore
                    disabled: (!canUndo.value),
                    // @ts-ignore
                    label: (__VLS_unwrap(t, {})[0]('cards.play.undo')),
                }));
                const __VLS_58 = __VLS_57({
                    ...{ 'onClick': {} },
                    ...{ class: "toolbar__icon" },
                    icon: "undo",
                    disabled: (!canUndo.value),
                    label: (__VLS_unwrap(t, {})[0]('cards.play.undo')),
                }, ...__VLS_functionalComponentArgsRest(__VLS_57));
                let __VLS_61;
                const __VLS_62 = {
                    /** @type {typeof __VLS_61.click} */
                    onClick: (undo),
                };
                void __VLS_62;
                /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
                var __VLS_59;
                var __VLS_60;
                const __VLS_63 = AppButton;
                // @ts-ignore
                const __VLS_64 = __VLS_asFunctionalComponent1(__VLS_63, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    ...{ class: "toolbar__icon" },
                    // @ts-ignore
                    icon: "hint",
                    // @ts-ignore
                    disabled: (status.value !== 'playing' || thinking.value),
                    // @ts-ignore
                    label: (__VLS_unwrap(t, {})[0]('common.hint')),
                }));
                const __VLS_65 = __VLS_64({
                    ...{ 'onClick': {} },
                    ...{ class: "toolbar__icon" },
                    icon: "hint",
                    disabled: (status.value !== 'playing' || thinking.value),
                    label: (__VLS_unwrap(t, {})[0]('common.hint')),
                }, ...__VLS_functionalComponentArgsRest(__VLS_64));
                let __VLS_68;
                const __VLS_69 = {
                    /** @type {typeof __VLS_68.click} */
                    onClick: (requestHint),
                };
                void __VLS_69;
                /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
                var __VLS_66;
                var __VLS_67;
                if (finishMoves.value) {
                    const __VLS_70 = AppButton || AppButton;
                    // @ts-ignore
                    const __VLS_71 = __VLS_asFunctionalComponent1(__VLS_70, new {}({
                        // @ts-ignore
                        ...{ 'onClick': {} },
                        // @ts-ignore
                        variant: "primary",
                        // @ts-ignore
                        icon: "check",
                    }));
                    const __VLS_72 = __VLS_71({
                        ...{ 'onClick': {} },
                        variant: "primary",
                        icon: "check",
                    }, ...__VLS_functionalComponentArgsRest(__VLS_71));
                    let __VLS_75;
                    const __VLS_76 = {
                        /** @type {typeof __VLS_75.click} */
                        onClick: (finish),
                    };
                    void __VLS_76;
                    var __VLS_73;
                    var __VLS_74;
                    const { default: __VLS_77 } = __VLS_nonNull(__VLS_73.slots);
                    (__VLS_unwrap(t, {})[0]('cards.play.autoFinish'));
                    // @ts-ignore
                    [status, t, t, t, thinking, canUndo, finishMoves,];
                }
                else if (stuck.value) {
                    const __VLS_78 = AppButton || AppButton;
                    // @ts-ignore
                    const __VLS_79 = __VLS_asFunctionalComponent1(__VLS_78, new {}({
                        // @ts-ignore
                        ...{ 'onClick': {} },
                        // @ts-ignore
                        variant: "primary",
                        // @ts-ignore
                        icon: "flag",
                    }));
                    const __VLS_80 = __VLS_79({
                        ...{ 'onClick': {} },
                        variant: "primary",
                        icon: "flag",
                    }, ...__VLS_functionalComponentArgsRest(__VLS_79));
                    let __VLS_83;
                    const __VLS_84 = {
                        /** @type {typeof __VLS_83.click} */
                        onClick: (giveUp),
                    };
                    void __VLS_84;
                    var __VLS_81;
                    var __VLS_82;
                    const { default: __VLS_85 } = __VLS_nonNull(__VLS_81.slots);
                    (__VLS_unwrap(t, {})[0]('cards.play.giveUp'));
                    // @ts-ignore
                    [t, stuck,];
                }
                const __VLS_86 = AppButton;
                // @ts-ignore
                const __VLS_87 = __VLS_asFunctionalComponent1(__VLS_86, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    ...{ class: "toolbar__icon" },
                    // @ts-ignore
                    icon: "restart",
                    // @ts-ignore
                    disabled: (status.value !== 'playing'),
                    // @ts-ignore
                    label: (__VLS_unwrap(t, {})[0]('cards.play.restart')),
                }));
                const __VLS_88 = __VLS_87({
                    ...{ 'onClick': {} },
                    ...{ class: "toolbar__icon" },
                    icon: "restart",
                    disabled: (status.value !== 'playing'),
                    label: (__VLS_unwrap(t, {})[0]('cards.play.restart')),
                }, ...__VLS_functionalComponentArgsRest(__VLS_87));
                let __VLS_91;
                const __VLS_92 = {
                    /** @type {typeof __VLS_91.click} */
                    onClick: (...[$event]) => {
                        void $event;
                        if (!!(status.value === 'loading' || !run.value || !state.value))
                            throw 0;
                        if (!!(hint.value))
                            throw 0;
                        return (confirm.value = 'restart');
                        // @ts-ignore
                        [status, t, confirm,];
                    },
                };
                void __VLS_92;
                /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
                var __VLS_89;
                var __VLS_90;
                const __VLS_93 = AppButton;
                // @ts-ignore
                const __VLS_94 = __VLS_asFunctionalComponent1(__VLS_93, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    ...{ class: "toolbar__icon" },
                    // @ts-ignore
                    icon: "plus",
                    // @ts-ignore
                    disabled: (status.value !== 'playing'),
                    // @ts-ignore
                    'aria-label': (__VLS_unwrap(t, {})[0]('cards.play.newDeal')),
                    // @ts-ignore
                    title: (__VLS_unwrap(t, {})[0]('cards.play.newDeal')),
                }));
                const __VLS_95 = __VLS_94({
                    ...{ 'onClick': {} },
                    ...{ class: "toolbar__icon" },
                    icon: "plus",
                    disabled: (status.value !== 'playing'),
                    'aria-label': (__VLS_unwrap(t, {})[0]('cards.play.newDeal')),
                    title: (__VLS_unwrap(t, {})[0]('cards.play.newDeal')),
                }, ...__VLS_functionalComponentArgsRest(__VLS_94));
                let __VLS_98;
                const __VLS_99 = {
                    /** @type {typeof __VLS_98.click} */
                    onClick: (...[$event]) => {
                        void $event;
                        if (!!(status.value === 'loading' || !run.value || !state.value))
                            throw 0;
                        if (!!(hint.value))
                            throw 0;
                        return (__VLS_unwrap(actions, {})[0] > 0 ? (confirm.value = 'new') : playAgain());
                        // @ts-ignore
                        [status, t, t, actions, confirm,];
                    },
                };
                void __VLS_99;
                /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
                var __VLS_96;
                var __VLS_97;
                if (!stuck.value) {
                    const __VLS_100 = AppButton;
                    // @ts-ignore
                    const __VLS_101 = __VLS_asFunctionalComponent1(__VLS_100, new {}({
                        // @ts-ignore
                        ...{ 'onClick': {} },
                        // @ts-ignore
                        ...{ class: "toolbar__icon" },
                        // @ts-ignore
                        icon: "flag",
                        // @ts-ignore
                        disabled: (status.value !== 'playing'),
                        // @ts-ignore
                        label: (__VLS_unwrap(t, {})[0]('cards.play.giveUp')),
                    }));
                    const __VLS_102 = __VLS_101({
                        ...{ 'onClick': {} },
                        ...{ class: "toolbar__icon" },
                        icon: "flag",
                        disabled: (status.value !== 'playing'),
                        label: (__VLS_unwrap(t, {})[0]('cards.play.giveUp')),
                    }, ...__VLS_functionalComponentArgsRest(__VLS_101));
                    let __VLS_105;
                    const __VLS_106 = {
                        /** @type {typeof __VLS_105.click} */
                        onClick: (...[$event]) => {
                            void $event;
                            if (!!(status.value === 'loading' || !run.value || !state.value))
                                throw 0;
                            if (!!(hint.value))
                                throw 0;
                            if (!(!stuck.value))
                                throw 0;
                            return (confirm.value = 'giveUp');
                            // @ts-ignore
                            [status, t, stuck, confirm,];
                        },
                    };
                    void __VLS_106;
                    /** @type {__VLS_StyleScopedClasses['toolbar__icon']} */ ;
                    var __VLS_103;
                    var __VLS_104;
                }
            }
        }
        const __VLS_107 = AppDialog || AppDialog;
        // @ts-ignore
        const __VLS_108 = __VLS_asFunctionalComponent1(__VLS_107, new {}({
            // @ts-ignore
            ...{ 'onClose': {} },
            // @ts-ignore
            open: (showRules.value),
            // @ts-ignore
            title: (__VLS_unwrap(t, {})[0]('cards.play.rules')),
        }));
        const __VLS_109 = __VLS_108({
            ...{ 'onClose': {} },
            open: (showRules.value),
            title: (__VLS_unwrap(t, {})[0]('cards.play.rules')),
        }, ...__VLS_functionalComponentArgsRest(__VLS_108));
        let __VLS_112;
        const __VLS_113 = {
            /** @type {typeof __VLS_112.close} */
            onClose: (...[$event]) => {
                void $event;
                return (showRules.value = false);
                // @ts-ignore
                [t, showRules, showRules,];
            },
        };
        void __VLS_113;
        var __VLS_110;
        var __VLS_111;
        const { default: __VLS_114 } = __VLS_nonNull(__VLS_110.slots);
        __VLS_asFunctionalElement1(__VLS_intrinsics.ul, __VLS_intrinsics.ul)({
            ...{ class: "rules" },
        });
        /** @type {__VLS_StyleScopedClasses['rules']} */ ;
        const __VLS_115 = __VLS_tryAsConstant((__VLS_ctx.game.rulesKeys));
        for (const [key] of __VLS_vFor(__VLS_nonNull(__VLS_115))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.li, __VLS_intrinsics.li)({
                key: (key),
            });
            (__VLS_unwrap(t, {})[0](key));
            // @ts-ignore
            [game, t,];
        }
        if (router.value.hasRoute(`${__VLS_ctx.game.id}-tutorial`)) {
            {
                const { actions: __VLS_116 } = __VLS_nonNull(__VLS_110.slots);
                const __VLS_117 = AppButton || AppButton;
                // @ts-ignore
                const __VLS_118 = __VLS_asFunctionalComponent1(__VLS_117, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    icon: "play",
                    // @ts-ignore
                    block: true,
                }));
                const __VLS_119 = __VLS_118({
                    ...{ 'onClick': {} },
                    icon: "play",
                    block: true,
                }, ...__VLS_functionalComponentArgsRest(__VLS_118));
                let __VLS_122;
                const __VLS_123 = {
                    /** @type {typeof __VLS_122.click} */
                    onClick: (...[$event]) => {
                        void $event;
                        if (!(router.value.hasRoute(`${__VLS_ctx.game.id}-tutorial`)))
                            throw 0;
                        return (router.value.push({ name: `${__VLS_ctx.game.id}-tutorial` }));
                        // @ts-ignore
                        [game, game, router, router,];
                    },
                };
                void __VLS_123;
                var __VLS_120;
                var __VLS_121;
                const { default: __VLS_124 } = __VLS_nonNull(__VLS_120.slots);
                (__VLS_unwrap(t, {})[0]('common.tutorial.start'));
                // @ts-ignore
                [t,];
                // @ts-ignore
                [];
            }
        }
        // @ts-ignore
        [];
        const __VLS_125 = ConfirmDialog;
        // @ts-ignore
        const __VLS_126 = __VLS_asFunctionalComponent1(__VLS_125, new {}({
            // @ts-ignore
            ...{ 'onConfirm': {} },
            // @ts-ignore
            ...{ 'onCancel': {} },
            // @ts-ignore
            open: (confirm.value !== null),
            // @ts-ignore
            message: (
            // @ts-ignore
            confirm.value === 'restart'
                // @ts-ignore
                ? __VLS_unwrap(t, {})[0]('cards.play.restartConfirm')
                // @ts-ignore
                : confirm.value === 'giveUp'
                    // @ts-ignore
                    ? __VLS_unwrap(t, {})[0]('cards.play.giveUpConfirm')
                    // @ts-ignore
                    : __VLS_unwrap(t, {})[0]('cards.play.newDealConfirm')
            // @ts-ignore
            ),
            // @ts-ignore
            confirmLabel: (
            // @ts-ignore
            confirm.value === 'restart' ? __VLS_unwrap(t, {})[0]('cards.play.restart') : confirm.value === 'giveUp' ? __VLS_unwrap(t, {})[0]('cards.play.giveUp') : __VLS_unwrap(t, {})[0]('cards.play.newDeal')
            // @ts-ignore
            ),
            // @ts-ignore
            danger: true,
        }));
        const __VLS_127 = __VLS_126({
            ...{ 'onConfirm': {} },
            ...{ 'onCancel': {} },
            open: (confirm.value !== null),
            message: (confirm.value === 'restart'
                ? __VLS_unwrap(t, {})[0]('cards.play.restartConfirm')
                : confirm.value === 'giveUp'
                    ? __VLS_unwrap(t, {})[0]('cards.play.giveUpConfirm')
                    : __VLS_unwrap(t, {})[0]('cards.play.newDealConfirm')),
            confirmLabel: (confirm.value === 'restart' ? __VLS_unwrap(t, {})[0]('cards.play.restart') : confirm.value === 'giveUp' ? __VLS_unwrap(t, {})[0]('cards.play.giveUp') : __VLS_unwrap(t, {})[0]('cards.play.newDeal')),
            danger: true,
        }, ...__VLS_functionalComponentArgsRest(__VLS_126));
        let __VLS_130;
        const __VLS_131 = {
            /** @type {typeof __VLS_130.confirm} */
            onConfirm: (confirmed),
        };
        void __VLS_131;
        const __VLS_132 = {
            /** @type {typeof __VLS_130.cancel} */
            onCancel: (...[$event]) => {
                void $event;
                return (confirm.value = null);
                // @ts-ignore
                [t, t, t, t, t, t, confirm, confirm, confirm, confirm, confirm, confirm,];
            },
        };
        void __VLS_132;
        var __VLS_128;
        var __VLS_129;
        const __VLS_133 = ResultDialog || ResultDialog;
        // @ts-ignore
        const __VLS_134 = __VLS_asFunctionalComponent1(__VLS_133, new {}({
            // @ts-ignore
            onMenu: (goToMenu),
            // @ts-ignore
            menuLabel: (__VLS_unwrap(t, {})[0]('cards.play.menu')),
            // @ts-ignore
            onHome: (goHome),
            // @ts-ignore
            open: (__VLS_unwrap(showResult, {})[0]),
            // @ts-ignore
            title: (status.value === 'won' ? __VLS_unwrap(t, {})[0]('common.solved') : gaveUp.value ? __VLS_unwrap(t, {})[0]('cards.result.gaveUpTitle') : __VLS_unwrap(t, {})[0]('cards.result.lostTitle')),
            // @ts-ignore
            subtitle: (status.value === 'won' ? __VLS_unwrap(t, {})[0]('cards.result.solvedText') : gaveUp.value ? __VLS_unwrap(t, {})[0]('cards.result.gaveUpText') : __VLS_unwrap(t, {})[0]('cards.result.lostText')),
            // @ts-ignore
            rows: (__VLS_unwrap(resultRows, {})[0]),
            // @ts-ignore
            badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
            // @ts-ignore
            icon: (status.value === 'won' ? 'trophy' : 'restart'),
            // @ts-ignore
            share: (
            // @ts-ignore
            status.value === 'won' && result.value && run.value
                // @ts-ignore
                ? {
                    // @ts-ignore
                    game: __VLS_ctx.game.id,
                    // @ts-ignore
                    variant: String(run.value.variant),
                    // @ts-ignore
                    seed: run.value.seed,
                    // @ts-ignore
                    result: pointsMode.value ? __VLS_unwrap(formatNumber, {})[0](result.value.score) : __VLS_unwrap(formatDuration, {})[0](result.value.timeMs),
                    // @ts-ignore
                    kind: pointsMode.value ? 'score' : 'time',
                    // @ts-ignore
                    newBest: result.value.newBest,
                    // @ts-ignore
                }
                // @ts-ignore
                : undefined
            // @ts-ignore
            ),
        }));
        const __VLS_135 = __VLS_134({
            onMenu: (goToMenu),
            menuLabel: (__VLS_unwrap(t, {})[0]('cards.play.menu')),
            onHome: (goHome),
            open: (__VLS_unwrap(showResult, {})[0]),
            title: (status.value === 'won' ? __VLS_unwrap(t, {})[0]('common.solved') : gaveUp.value ? __VLS_unwrap(t, {})[0]('cards.result.gaveUpTitle') : __VLS_unwrap(t, {})[0]('cards.result.lostTitle')),
            subtitle: (status.value === 'won' ? __VLS_unwrap(t, {})[0]('cards.result.solvedText') : gaveUp.value ? __VLS_unwrap(t, {})[0]('cards.result.gaveUpText') : __VLS_unwrap(t, {})[0]('cards.result.lostText')),
            rows: (__VLS_unwrap(resultRows, {})[0]),
            badge: (result.value?.newBest ? __VLS_unwrap(t, {})[0]('common.newBest') : undefined),
            icon: (status.value === 'won' ? 'trophy' : 'restart'),
            share: (status.value === 'won' && result.value && run.value
                ? {
                    game: __VLS_ctx.game.id,
                    variant: String(run.value.variant),
                    seed: run.value.seed,
                    result: pointsMode.value ? __VLS_unwrap(formatNumber, {})[0](result.value.score) : __VLS_unwrap(formatDuration, {})[0](result.value.timeMs),
                    kind: pointsMode.value ? 'score' : 'time',
                    newBest: result.value.newBest,
                }
                : undefined),
        }, ...__VLS_functionalComponentArgsRest(__VLS_134));
        var __VLS_136;
        const { default: __VLS_138 } = __VLS_nonNull(__VLS_136.slots);
        {
            const { actions: __VLS_139 } = __VLS_nonNull(__VLS_136.slots);
            if (status.value === 'won') {
                const __VLS_140 = AppButton || AppButton;
                // @ts-ignore
                const __VLS_141 = __VLS_asFunctionalComponent1(__VLS_140, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    variant: "primary",
                    // @ts-ignore
                    block: true,
                }));
                const __VLS_142 = __VLS_141({
                    ...{ 'onClick': {} },
                    variant: "primary",
                    block: true,
                }, ...__VLS_functionalComponentArgsRest(__VLS_141));
                let __VLS_145;
                const __VLS_146 = {
                    /** @type {typeof __VLS_145.click} */
                    onClick: (playAgain),
                };
                void __VLS_146;
                var __VLS_143;
                var __VLS_144;
                const { default: __VLS_147 } = __VLS_nonNull(__VLS_143.slots);
                (__VLS_unwrap(t, {})[0]('common.newGame'));
                // @ts-ignore
                [game, status, status, status, status, status, pointsMode, pointsMode, t, t, t, t, t, t, t, t, t, formatNumber, formatDuration, run, run, run, showResult, gaveUp, gaveUp, resultRows, result, result, result, result, result,];
            }
            else {
                const __VLS_148 = AppButton || AppButton;
                // @ts-ignore
                const __VLS_149 = __VLS_asFunctionalComponent1(__VLS_148, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    variant: "primary",
                    // @ts-ignore
                    icon: "undo",
                    // @ts-ignore
                    block: true,
                }));
                const __VLS_150 = __VLS_149({
                    ...{ 'onClick': {} },
                    variant: "primary",
                    icon: "undo",
                    block: true,
                }, ...__VLS_functionalComponentArgsRest(__VLS_149));
                let __VLS_153;
                const __VLS_154 = {
                    /** @type {typeof __VLS_153.click} */
                    onClick: (undoAfterLoss),
                };
                void __VLS_154;
                var __VLS_151;
                var __VLS_152;
                const { default: __VLS_155 } = __VLS_nonNull(__VLS_151.slots);
                (__VLS_unwrap(t, {})[0]('cards.play.undo'));
                // @ts-ignore
                [t,];
                const __VLS_156 = AppButton || AppButton;
                // @ts-ignore
                const __VLS_157 = __VLS_asFunctionalComponent1(__VLS_156, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    block: true,
                }));
                const __VLS_158 = __VLS_157({
                    ...{ 'onClick': {} },
                    block: true,
                }, ...__VLS_functionalComponentArgsRest(__VLS_157));
                let __VLS_161;
                const __VLS_162 = {
                    /** @type {typeof __VLS_161.click} */
                    onClick: (tryAgain),
                };
                void __VLS_162;
                var __VLS_159;
                var __VLS_160;
                const { default: __VLS_163 } = __VLS_nonNull(__VLS_159.slots);
                (__VLS_unwrap(t, {})[0]('cards.result.tryAgain'));
                // @ts-ignore
                [t,];
                const __VLS_164 = AppButton || AppButton;
                // @ts-ignore
                const __VLS_165 = __VLS_asFunctionalComponent1(__VLS_164, new {}({
                    // @ts-ignore
                    ...{ 'onClick': {} },
                    // @ts-ignore
                    block: true,
                }));
                const __VLS_166 = __VLS_165({
                    ...{ 'onClick': {} },
                    block: true,
                }, ...__VLS_functionalComponentArgsRest(__VLS_165));
                let __VLS_169;
                const __VLS_170 = {
                    /** @type {typeof __VLS_169.click} */
                    onClick: (playAgain),
                };
                void __VLS_170;
                var __VLS_167;
                var __VLS_168;
                const { default: __VLS_171 } = __VLS_nonNull(__VLS_167.slots);
                (__VLS_unwrap(t, {})[0]('cards.play.newDeal'));
                // @ts-ignore
                [t,];
            }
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
    return {};
})()) => ({}));
export default {};
