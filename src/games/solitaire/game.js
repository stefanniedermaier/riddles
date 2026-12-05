/**
 * Solitaire (Klondike) for the shared card view.
 */
import { cardName, pileLabel, pileName } from '@/components/cards/labels';
import { t } from '@/core/i18n';
import { createPuzzlePool } from '@/core/pool';
import { randomSeed } from '@/core/rng';
import { useGameSettings } from '@/core/settings';
import { createWorkerClient } from '@/core/worker';
import { descriptor } from './index';
import { DECK, VARIANTS, VARIANT_RULES, autoFinish, canPick, dropMove, recyclesLeft, rules, tapMove, } from './logic/rules';
export const settings = useGameSettings('solitaire', {
    scoring: 'time',
    solvable: true,
    tapAuto: true,
    fourColor: false,
    autoFoundation: false,
});
const request = createWorkerClient(() => new Worker(new URL('./generator.worker.ts', import.meta.url), { type: 'module' }), () => import('./logic/handler').then((module) => module.handle));
const pool = createPuzzlePool({
    key: 'solitaire:pool:v1',
    generate: (variant, seed) => request({ kind: 'deal', variant, seed }),
    isValid: (raw) => Number.isInteger(raw?.seed),
});
const variantLabel = (variant) => t(`solitaire.variants.${variant}`);
/** Wide layout: stock and waste left of the columns, the foundations in a 2 × 2 block right. */
const WIDE_TABLEAU_X = 1.7;
const WIDE_FOUNDATION_X = 8.9;
function layout(state, wide) {
    const left = recyclesLeft(state);
    const piles = [
        {
            id: 's',
            x: 0,
            y: 0,
            slots: state.s,
            fan: 'none',
            placeholder: state.w.length && left > 0 ? '↻' : '',
            label: state.s.length
                ? t('cards.pileCount', { pile: pileName('s'), count: state.s.length })
                : state.w.length && left > 0
                    ? t('cards.stockTurn')
                    : t('cards.stockDone'),
        },
        {
            id: 'w',
            x: wide ? 0 : 1,
            y: wide ? 1 : 0,
            slots: state.w,
            fan: VARIANT_RULES[state.variant].draw === 3 ? 'right' : 'none',
            label: pileLabel(DECK, 'w', state.w),
        },
        ...state.f.map((pile, i) => ({
            id: `f${i}`,
            x: wide ? WIDE_FOUNDATION_X + (i % 2) : 3 + i,
            y: wide ? Math.floor(i / 2) : 0,
            slots: pile,
            fan: 'none',
            placeholder: 'A',
            label: pileLabel(DECK, `f${i}`, pile),
        })),
        ...state.t.map((pile, i) => ({
            id: `t${i}`,
            x: wide ? WIDE_TABLEAU_X + i : i,
            y: wide ? 0 : 1,
            slots: pile,
            fan: 'down',
            placeholder: 'K',
            label: pileLabel(DECK, `t${i}`, pile),
        })),
    ];
    return piles;
}
function topOf(state, move) {
    if (move.from === 'w')
        return state.w[state.w.length - 1];
    if (move.from[0] === 'f')
        return state.f[Number(move.from[1])].at(-1);
    const pile = state.t[Number(move.from[1])];
    return pile[pile.length - move.n];
}
export const solitaire = {
    id: 'solitaire',
    rules,
    deck: () => DECK,
    columns: 7,
    wideColumns: WIDE_FOUNDATION_X + 2,
    layout,
    canPick,
    dropMove,
    tapMove,
    autoFinish,
    hud: (state) => {
        const limit = VARIANT_RULES[state.variant].recycles;
        return Number.isFinite(limit)
            ? [{ label: t('cards.play.passesLeft'), value: String(Math.max(0, recyclesLeft(state)) + (state.s.length ? 1 : 0)) }]
            : [];
    },
    describe: (state, move) => move.k === 'draw'
        ? t('cards.play.hintDeal')
        : move.k === 'recycle'
            ? t('cards.play.hintRecycle')
            : t('cards.play.hintMove', { card: cardName(DECK, topOf(state, move)), pile: pileName(move.to) }),
    pilesOf: (move) => (move.k === 'move' ? [move.from, move.to] : ['s']),
    movedOf: (move) => (move.k === 'move' ? { pile: move.from, n: move.n } : null),
    deal: async (variant, solvable) => solvable && variant !== 'draw1-1pass' ? (await pool.take(variant)).seed : randomSeed(),
    version: descriptor.seeded?.version ?? 1,
    dealFrom: async (variant, seed) => (await pool.make(variant, seed)).seed,
    warm: () => settings.value.solvable && pool.warm(VARIANTS.filter((v) => v !== 'draw1-1pass')),
    plan: async (variant, seed, moves) => {
        const result = (await request({ kind: 'plan', variant, seed, moves: [...moves] }));
        return result.moves;
    },
    settings,
    options: ['solvable', 'tapAuto', 'fourColor'],
    variantLabel,
    rulesKeys: ['solitaire.rules.goal', 'solitaire.rules.tableau', 'solitaire.rules.stock', 'solitaire.rules.passes'],
};
