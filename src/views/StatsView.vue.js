/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/template-helpers.d.ts" />
/// <reference types="../../../../../root/.npm/_npx/2db181330ea4b15b/node_modules/@vue/language-core/types/props-fallback.d.ts" />
import { computed, ref } from 'vue';
import AppBar from '@/components/AppBar.vue';
import AppButton from '@/components/AppButton.vue';
import ConfirmDialog from '@/components/ConfirmDialog.vue';
import GameArt from '@/components/GameArt.vue';
import ShareRecordsButton from '@/components/ShareRecordsButton.vue';
import { dailySummary } from '@/core/daily';
import { formatDate, formatDuration, formatNumber } from '@/core/format';
import { t } from '@/core/i18n';
import { getActivity, getStats, resetStats } from '@/core/stats';
import { visibleGames } from '@/games/layout';
function totalsOf(stats) {
    const totals = { started: 0, finished: 0, timeMs: 0, totalScore: 0, scoredRuns: 0 };
    for (const s of Object.values(stats)) {
        totals.started += s.started;
        totals.finished += s.finished;
        totals.timeMs += s.totalTimeMs;
        totals.totalScore += s.totalScore ?? 0;
        totals.scoredRuns += s.scoredRuns ?? 0;
        if (s.lastPlayedAt && (!totals.lastPlayedAt || s.lastPlayedAt > totals.lastPlayedAt)) {
            totals.lastPlayedAt = s.lastPlayedAt;
        }
    }
    return totals;
}
const percent = (part, whole) => whole > 0 ? `${Math.round((Math.min(part, whole) / whole) * 100)} %` : '–';
function rowsFor(game, stats) {
    return game.variants
        .filter((variant) => stats[variant])
        .map((variant) => {
        const s = stats[variant];
        const timeGame = game.statKind !== 'score';
        return {
            variant,
            label: game.variantLabel(variant),
            started: s.started,
            finished: s.finished,
            best: timeGame
                ? s.bestTimeMs !== undefined
                    ? formatDuration(s.bestTimeMs)
                    : '–'
                : s.bestScore !== undefined
                    ? formatNumber(s.bestScore)
                    : '–',
            bestScore: game.statKind === 'both' ? (s.bestScore !== undefined ? formatNumber(s.bestScore) : '–') : undefined,
            average: timeGame
                ? s.finished > 0
                    ? formatDuration(s.totalTimeMs / s.finished)
                    : undefined
                : s.scoredRuns
                    ? formatNumber(Math.round((s.totalScore ?? 0) / s.scoredRuns))
                    : undefined,
        };
    });
}
const sections = computed(() => visibleGames.value.map((game) => {
    const stats = getStats(game.id);
    const totals = totalsOf(stats);
    const kpis = [
        { label: t('stats.started'), value: formatNumber(totals.started) },
        { label: t('stats.finished'), value: formatNumber(totals.finished) },
        game.statKind !== 'score'
            ? { label: t('stats.solvingTime'), value: totals.timeMs > 0 ? formatDuration(totals.timeMs) : '–' }
            : {
                label: t('stats.avgScore'),
                value: totals.scoredRuns > 0 ? formatNumber(Math.round(totals.totalScore / totals.scoredRuns)) : '–',
            },
    ];
    // The daily puzzle (plan 19): days played and streaks.
    const summary = game.seeded ? dailySummary(game.id) : null;
    const daily = summary && summary.days > 0
        ? [
            { label: t('daily.days'), value: formatNumber(summary.days) },
            { label: t('daily.current'), value: formatNumber(summary.current) },
            { label: t('daily.longest'), value: formatNumber(summary.longest) },
        ]
        : null;
    return { game, totals, kpis, daily, rows: rowsFor(game, stats) };
}));
const overview = computed(() => {
    const all = sections.value;
    const started = all.reduce((sum, s) => sum + s.totals.started, 0);
    const finished = all.reduce((sum, s) => sum + s.totals.finished, 0);
    const timeMs = all.reduce((sum, s) => sum + s.totals.timeMs, 0);
    const activity = getActivity();
    const favourite = [...all].sort((a, b) => b.totals.started - a.totals.started)[0];
    return {
        tiles: [
            { label: t('stats.gamesPlayed'), value: formatNumber(started) },
            { label: t('stats.completion'), value: percent(finished, started), sub: formatNumber(finished) + ' ✓' },
            { label: t('stats.activeDays'), value: formatNumber(activity.activeDays) },
            {
                label: t('stats.dayStreak'),
                value: t('stats.days', { n: activity.currentStreak }),
                sub: t('stats.bestStreak', { n: activity.bestStreak }),
            },
            { label: t('stats.solvingTime'), value: timeMs > 0 ? formatDuration(timeMs) : '–' },
        ],
        favourite: favourite && favourite.totals.started > 0 ? favourite.game : null,
        hasData: started > 0,
    };
});
const resetTarget = ref(null);
function confirmReset() {
    if (resetTarget.value)
        resetStats(resetTarget.value);
    resetTarget.value = null;
}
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
const __VLS_dotValueBindings = () => ({
    overview: {},
    resetTarget: {},
});
const __VLS_template = () => {
    const { overview, resetTarget } = __VLS_dotValueBindings();
    void {};
    /** @type {__VLS_StyleScopedClasses['tile']} */ ;
    /** @type {__VLS_StyleScopedClasses['tile__game']} */ ;
    /** @type {__VLS_StyleScopedClasses['game__header']} */ ;
    /** @type {__VLS_StyleScopedClasses['game__title']} */ ;
    /** @type {__VLS_StyleScopedClasses['kpi']} */ ;
    /** @type {__VLS_StyleScopedClasses['kpi']} */ ;
    const __VLS_0 = AppBar;
    // @ts-ignore
    const __VLS_1 = __VLS_asFunctionalComponent1(__VLS_0, new {}({
        // @ts-ignore
        title: (__VLS_unwrap(t, {})[0]('stats.title')),
        // @ts-ignore
        backTo: "/",
    }));
    const __VLS_2 = __VLS_1({
        title: (__VLS_unwrap(t, {})[0]('stats.title')),
        backTo: "/",
    }, ...__VLS_functionalComponentArgsRest(__VLS_1));
    __VLS_asFunctionalElement1(__VLS_intrinsics.main, __VLS_intrinsics.main)({
        ...{ class: "page" },
    });
    /** @type {__VLS_StyleScopedClasses['page']} */ ;
    __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({
        ...{ class: "section-title" },
    });
    /** @type {__VLS_StyleScopedClasses['section-title']} */ ;
    (__VLS_unwrap(t, {})[0]('stats.overview'));
    __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
        ...{ class: "card overview" },
    });
    /** @type {__VLS_StyleScopedClasses['card']} */ ;
    /** @type {__VLS_StyleScopedClasses['overview']} */ ;
    if (!overview.value.hasData) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "muted" },
        });
        /** @type {__VLS_StyleScopedClasses['muted']} */ ;
        (__VLS_unwrap(t, {})[0]('stats.empty'));
    }
    else {
        __VLS_asFunctionalElement1(__VLS_intrinsics.dl, __VLS_intrinsics.dl)({
            ...{ class: "tiles" },
        });
        /** @type {__VLS_StyleScopedClasses['tiles']} */ ;
        const __VLS_5 = __VLS_tryAsConstant((overview.value.tiles));
        for (const [tile] of __VLS_vFor(__VLS_nonNull(__VLS_5))) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                key: (tile.label),
                ...{ class: "tile" },
            });
            /** @type {__VLS_StyleScopedClasses['tile']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({
                ...{ class: "tile__label" },
            });
            /** @type {__VLS_StyleScopedClasses['tile__label']} */ ;
            (tile.label);
            __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({
                ...{ class: "tile__value tabular" },
            });
            /** @type {__VLS_StyleScopedClasses['tile__value']} */ ;
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            (tile.value);
            if (tile.sub) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({
                    ...{ class: "tile__sub tabular" },
                });
                /** @type {__VLS_StyleScopedClasses['tile__sub']} */ ;
                /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
                (tile.sub);
            }
            // @ts-ignore
            [t, t, t, overview, overview,];
        }
        if (overview.value.favourite) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "tile tile--favourite" },
            });
            /** @type {__VLS_StyleScopedClasses['tile']} */ ;
            /** @type {__VLS_StyleScopedClasses['tile--favourite']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({
                ...{ class: "tile__label" },
            });
            /** @type {__VLS_StyleScopedClasses['tile__label']} */ ;
            (__VLS_unwrap(t, {})[0]('stats.favourite'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({
                ...{ class: "tile__game" },
            });
            /** @type {__VLS_StyleScopedClasses['tile__game']} */ ;
            const __VLS_6 = GameArt;
            // @ts-ignore
            const __VLS_7 = __VLS_asFunctionalComponent1(__VLS_6, new {}({
                // @ts-ignore
                game: (overview.value.favourite.id),
                // @ts-ignore
                ...{ class: "tile__art" },
            }));
            const __VLS_8 = __VLS_7({
                game: (overview.value.favourite.id),
                ...{ class: "tile__art" },
            }, ...__VLS_functionalComponentArgsRest(__VLS_7));
            /** @type {__VLS_StyleScopedClasses['tile__art']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.span, __VLS_intrinsics.span)({});
            (__VLS_unwrap(t, {})[0](`${overview.value.favourite.id}.name`));
        }
    }
    const __VLS_11 = __VLS_tryAsConstant((__VLS_unwrap(sections, {})[0]));
    for (const [{ game, totals, kpis, daily, rows }] of __VLS_vFor(__VLS_nonNull(__VLS_11))) {
        __VLS_asFunctionalElement1(__VLS_intrinsics.section, __VLS_intrinsics.section)({
            key: (game.id),
            ...{ class: "game" },
        });
        /** @type {__VLS_StyleScopedClasses['game']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.header, __VLS_intrinsics.header)({
            ...{ class: "game__header" },
        });
        /** @type {__VLS_StyleScopedClasses['game__header']} */ ;
        const __VLS_12 = GameArt;
        // @ts-ignore
        const __VLS_13 = __VLS_asFunctionalComponent1(__VLS_12, new {}({
            // @ts-ignore
            game: (game.id),
            // @ts-ignore
            ...{ class: "game__art" },
        }));
        const __VLS_14 = __VLS_13({
            game: (game.id),
            ...{ class: "game__art" },
        }, ...__VLS_functionalComponentArgsRest(__VLS_13));
        /** @type {__VLS_StyleScopedClasses['game__art']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
            ...{ class: "game__title" },
        });
        /** @type {__VLS_StyleScopedClasses['game__title']} */ ;
        __VLS_asFunctionalElement1(__VLS_intrinsics.h2, __VLS_intrinsics.h2)({});
        (__VLS_unwrap(t, {})[0](`${game.id}.name`));
        __VLS_asFunctionalElement1(__VLS_intrinsics.p, __VLS_intrinsics.p)({
            ...{ class: "muted" },
        });
        /** @type {__VLS_StyleScopedClasses['muted']} */ ;
        (totals.lastPlayedAt ? __VLS_unwrap(t, {})[0]('stats.lastPlayed', { date: __VLS_unwrap(formatDate, {})[0](totals.lastPlayedAt) }) : __VLS_unwrap(t, {})[0]('stats.notPlayed'));
        if (rows.length > 0) {
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "card stats" },
            });
            /** @type {__VLS_StyleScopedClasses['card']} */ ;
            /** @type {__VLS_StyleScopedClasses['stats']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.dl, __VLS_intrinsics.dl)({
                ...{ class: "kpis" },
            });
            /** @type {__VLS_StyleScopedClasses['kpis']} */ ;
            const __VLS_17 = __VLS_tryAsConstant((kpis));
            for (const [kpi] of __VLS_vFor(__VLS_nonNull(__VLS_17))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                    key: (kpi.label),
                    ...{ class: "kpi" },
                });
                /** @type {__VLS_StyleScopedClasses['kpi']} */ ;
                __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({});
                (kpi.label);
                __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({
                    ...{ class: "tabular" },
                });
                /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
                (kpi.value);
                // @ts-ignore
                [t, t, t, t, t, overview, overview, overview, sections, formatDate,];
            }
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "table-scroll" },
            });
            /** @type {__VLS_StyleScopedClasses['table-scroll']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.table, __VLS_intrinsics.table)({
                ...{ class: "tabular" },
            });
            /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
            __VLS_asFunctionalElement1(__VLS_intrinsics.thead, __VLS_intrinsics.thead)({});
            __VLS_asFunctionalElement1(__VLS_intrinsics.tr, __VLS_intrinsics.tr)({});
            __VLS_asFunctionalElement1(__VLS_intrinsics.th, __VLS_intrinsics.th)({
                scope: "col",
            });
            __VLS_asFunctionalElement1(__VLS_intrinsics.th, __VLS_intrinsics.th)({
                scope: "col",
            });
            (__VLS_unwrap(t, {})[0]('stats.started'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.th, __VLS_intrinsics.th)({
                scope: "col",
            });
            (__VLS_unwrap(t, {})[0]('stats.finished'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.th, __VLS_intrinsics.th)({
                scope: "col",
            });
            (game.statKind === 'score' ? __VLS_unwrap(t, {})[0]('stats.bestScore') : __VLS_unwrap(t, {})[0]('stats.bestTime'));
            if (game.statKind === 'both') {
                __VLS_asFunctionalElement1(__VLS_intrinsics.th, __VLS_intrinsics.th)({
                    scope: "col",
                });
                (__VLS_unwrap(t, {})[0]('stats.bestScore'));
            }
            __VLS_asFunctionalElement1(__VLS_intrinsics.th, __VLS_intrinsics.th)({
                scope: "col",
            });
            (game.statKind === 'score' ? __VLS_unwrap(t, {})[0]('stats.avgScore') : __VLS_unwrap(t, {})[0]('stats.avgTime'));
            __VLS_asFunctionalElement1(__VLS_intrinsics.tbody, __VLS_intrinsics.tbody)({});
            const __VLS_18 = __VLS_tryAsConstant((rows));
            for (const [row] of __VLS_vFor(__VLS_nonNull(__VLS_18))) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.tr, __VLS_intrinsics.tr)({
                    key: (row.variant),
                });
                __VLS_asFunctionalElement1(__VLS_intrinsics.th, __VLS_intrinsics.th)({
                    scope: "row",
                });
                (row.label);
                __VLS_asFunctionalElement1(__VLS_intrinsics.td, __VLS_intrinsics.td)({});
                (row.started);
                __VLS_asFunctionalElement1(__VLS_intrinsics.td, __VLS_intrinsics.td)({});
                (row.finished);
                __VLS_asFunctionalElement1(__VLS_intrinsics.td, __VLS_intrinsics.td)({});
                (row.best);
                if (game.statKind === 'both') {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.td, __VLS_intrinsics.td)({});
                    (row.bestScore);
                }
                __VLS_asFunctionalElement1(__VLS_intrinsics.td, __VLS_intrinsics.td)({});
                (row.average ?? '–');
                // @ts-ignore
                [t, t, t, t, t, t, t,];
            }
            if (daily) {
                __VLS_asFunctionalElement1(__VLS_intrinsics.h3, __VLS_intrinsics.h3)({
                    ...{ class: "daily-title" },
                });
                /** @type {__VLS_StyleScopedClasses['daily-title']} */ ;
                (__VLS_unwrap(t, {})[0]('daily.stats'));
                __VLS_asFunctionalElement1(__VLS_intrinsics.dl, __VLS_intrinsics.dl)({
                    ...{ class: "kpis" },
                });
                /** @type {__VLS_StyleScopedClasses['kpis']} */ ;
                const __VLS_19 = __VLS_tryAsConstant((daily));
                for (const [kpi] of __VLS_vFor(__VLS_nonNull(__VLS_19))) {
                    __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                        key: (kpi.label),
                        ...{ class: "kpi" },
                    });
                    /** @type {__VLS_StyleScopedClasses['kpi']} */ ;
                    __VLS_asFunctionalElement1(__VLS_intrinsics.dt, __VLS_intrinsics.dt)({});
                    (kpi.label);
                    __VLS_asFunctionalElement1(__VLS_intrinsics.dd, __VLS_intrinsics.dd)({
                        ...{ class: "tabular" },
                    });
                    /** @type {__VLS_StyleScopedClasses['tabular']} */ ;
                    (kpi.value);
                    // @ts-ignore
                    [t,];
                }
            }
            __VLS_asFunctionalElement1(__VLS_intrinsics.div, __VLS_intrinsics.div)({
                ...{ class: "stats__actions" },
            });
            /** @type {__VLS_StyleScopedClasses['stats__actions']} */ ;
            const __VLS_20 = ShareRecordsButton;
            // @ts-ignore
            const __VLS_21 = __VLS_asFunctionalComponent1(__VLS_20, new {}({
                // @ts-ignore
                game: (game.id),
                // @ts-ignore
                look: "text",
            }));
            const __VLS_22 = __VLS_21({
                game: (game.id),
                look: "text",
            }, ...__VLS_functionalComponentArgsRest(__VLS_21));
            const __VLS_25 = AppButton || AppButton;
            // @ts-ignore
            const __VLS_26 = __VLS_asFunctionalComponent1(__VLS_25, new {}({
                // @ts-ignore
                ...{ 'onClick': {} },
                // @ts-ignore
                variant: "ghost",
                // @ts-ignore
                icon: "trash",
            }));
            const __VLS_27 = __VLS_26({
                ...{ 'onClick': {} },
                variant: "ghost",
                icon: "trash",
            }, ...__VLS_functionalComponentArgsRest(__VLS_26));
            let __VLS_30;
            const __VLS_31 = {
                /** @type {typeof __VLS_30.click} */
                onClick: (...[$event]) => {
                    void $event;
                    if (!(rows.length > 0))
                        throw 0;
                    return (resetTarget.value = game.id);
                    // @ts-ignore
                    [resetTarget,];
                },
            };
            void __VLS_31;
            var __VLS_28;
            var __VLS_29;
            const { default: __VLS_32 } = __VLS_nonNull(__VLS_28.slots);
            (__VLS_unwrap(t, {})[0]('stats.reset'));
            // @ts-ignore
            [t,];
        }
        // @ts-ignore
        [];
    }
    const __VLS_33 = ConfirmDialog;
    // @ts-ignore
    const __VLS_34 = __VLS_asFunctionalComponent1(__VLS_33, new {}({
        // @ts-ignore
        ...{ 'onConfirm': {} },
        // @ts-ignore
        ...{ 'onCancel': {} },
        // @ts-ignore
        open: (resetTarget.value !== null),
        // @ts-ignore
        message: (__VLS_unwrap(t, {})[0]('stats.resetConfirm', { game: resetTarget.value ? __VLS_unwrap(t, {})[0](`${resetTarget.value}.name`) : '' })),
        // @ts-ignore
        confirmLabel: (__VLS_unwrap(t, {})[0]('stats.reset')),
        // @ts-ignore
        danger: true,
    }));
    const __VLS_35 = __VLS_34({
        ...{ 'onConfirm': {} },
        ...{ 'onCancel': {} },
        open: (resetTarget.value !== null),
        message: (__VLS_unwrap(t, {})[0]('stats.resetConfirm', { game: resetTarget.value ? __VLS_unwrap(t, {})[0](`${resetTarget.value}.name`) : '' })),
        confirmLabel: (__VLS_unwrap(t, {})[0]('stats.reset')),
        danger: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_34));
    let __VLS_38;
    const __VLS_39 = {
        /** @type {typeof __VLS_38.confirm} */
        onConfirm: (confirmReset),
    };
    void __VLS_39;
    const __VLS_40 = {
        /** @type {typeof __VLS_38.cancel} */
        onCancel: (...[$event]) => {
            void $event;
            return (resetTarget.value = null);
            // @ts-ignore
            [t, t, t, resetTarget, resetTarget, resetTarget, resetTarget,];
        },
    };
    void __VLS_40;
    var __VLS_36;
    var __VLS_37;
    // @ts-ignore
    [];
    return {};
};
void [__VLS_template];
const __VLS_export = (await import('vue')).defineComponent({});
export default {};
