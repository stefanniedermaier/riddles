import { isInt } from '@/core/guards';
import { createRng } from '@/core/rng';
import { createBoard } from './board';
import { createLevelField, getLevel, goalsMet } from './levels';
import { resolveMove } from './resolve';
import { geometryProblems } from './shapes';
import { BELT, CLASSIC, FIELD_LAYERS, ITEM_KIND, KIND_COUNT, cellCount, isBlocked, isPlayable, } from './types';
export const TIME_LIMIT_MS = 90_000;
const SPECIAL_TIME_BONUS_MS = 2_000;
const CASCADE_TIME_BONUS_MS = 1_000;
/** Cascade depth that earns the cascade time bonus. */
const CASCADE_BONUS_DEPTH = 3;
function emptyProgress() {
    return { collected: new Array(KIND_COUNT).fill(0), specials: 0, items: 0 };
}
export function createRun(mode, seed, levelNumber = 1) {
    const def = mode === 'levels' ? getLevel(levelNumber) : null;
    const rng = createRng(def ? def.seed : seed);
    const geo = def ? def.geo : CLASSIC;
    const ctx = { rng, geo, kinds: def ? def.kinds : KIND_COUNT, nextId: 1 };
    const field = def ? createLevelField(def) : undefined;
    const board = createBoard(ctx, field, def?.layout.itemStart);
    return {
        mode,
        geo,
        board,
        score: 0,
        rngState: rng.getState(),
        nextId: ctx.nextId,
        kinds: ctx.kinds,
        movesMade: 0,
        time: mode === 'time' ? { limitMs: TIME_LIMIT_MS, elapsedMs: 0 } : undefined,
        level: def
            ? { n: def.level, movesLeft: def.moves, progress: emptyProgress(), field: field }
            : undefined,
    };
}
/** Applies a player's swap to a run. Pure: the input run is not modified. */
export function playMove(run, a, b) {
    const ctx = {
        rng: createRng(run.rngState),
        geo: run.geo,
        kinds: run.kinds,
        nextId: run.nextId,
    };
    const result = resolveMove(run.board, a, b, ctx, run.level?.field);
    if (!result.valid)
        return { result, run, timeBonusMs: 0, levelState: 'playing' };
    const { summary } = result;
    const next = {
        ...run,
        board: result.board,
        score: run.score + summary.score,
        rngState: ctx.rng.getState(),
        nextId: ctx.nextId,
        movesMade: run.movesMade + 1,
    };
    let timeBonusMs = 0;
    if (run.mode === 'time' && run.time) {
        timeBonusMs =
            summary.specialsCreated * SPECIAL_TIME_BONUS_MS +
                (summary.maxCascade >= CASCADE_BONUS_DEPTH ? CASCADE_TIME_BONUS_MS : 0);
        next.time = { ...run.time, limitMs: run.time.limitMs + timeBonusMs };
    }
    let levelState = 'playing';
    if (run.mode === 'levels' && run.level) {
        const progress = {
            collected: run.level.progress.collected.map((n, kind) => n + (summary.clearedByKind[kind] ?? 0)),
            specials: run.level.progress.specials + summary.specialsCreated,
            items: run.level.progress.items + summary.itemsCollected,
        };
        const movesLeft = run.level.movesLeft - 1;
        const field = result.field ?? run.level.field;
        next.level = { n: run.level.n, movesLeft, progress, field };
        const def = getLevel(run.level.n);
        if (goalsMet(def, next.score, progress, field))
            levelState = 'won';
        else if (movesLeft <= 0)
            levelState = 'lost';
    }
    return { result, run: next, timeBonusMs, levelState };
}
/** Final score of a won level including the bonus for unused moves. */
export function completeLevel(run) {
    const def = getLevel(run.level?.n ?? 1);
    const bonus = Math.max(0, run.level?.movesLeft ?? 0) * def.moveBonus;
    return { bonus, finalScore: run.score + bonus };
}
// ---------------------------------------------------------------------------
// Validation of persisted runs
const SPECIALS = ['none', 'line-h', 'line-v', 'burst', 'prism'];
function isPiece(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const piece = value;
    return (isInt(piece.id) &&
        isInt(piece.kind) &&
        piece.kind >= ITEM_KIND &&
        piece.kind < KIND_COUNT &&
        SPECIALS.includes(piece.special));
}
function isGeometry(value) {
    if (typeof value !== 'object' || value === null)
        return false;
    const geo = value;
    return (isInt(geo.width) &&
        isInt(geo.height) &&
        Array.isArray(geo.mask) &&
        geo.mask.every((cell) => cell === 0 || cell === 1) &&
        geometryProblems(geo).length === 0);
}
/** Returns the run if `raw` is a valid saved run of `mode`, otherwise `undefined`. */
export function parseRun(raw, mode) {
    if (typeof raw !== 'object' || raw === null)
        return undefined;
    const run = raw;
    if (run.mode !== mode)
        return undefined;
    // Zen and Time saves from before shaped boards have no geometry: they are classic.
    let geo;
    if (mode === 'levels') {
        if (!isGeometry(run.geo))
            return undefined;
        geo = run.geo;
    }
    else {
        if (run.geo !== undefined && !(isGeometry(run.geo) && run.geo.mask.every((cell) => cell === 1))) {
            return undefined;
        }
        geo = run.geo ?? CLASSIC;
    }
    const cells = cellCount(geo);
    const field = mode === 'levels' ? parseField(run.level?.field, geo, run.kinds) : undefined;
    if (mode === 'levels' && !field)
        return undefined;
    if (!Array.isArray(run.board) ||
        run.board.length !== cells ||
        // Void cells and cells occupied by an obstacle are empty, all others hold a piece.
        !run.board.every((piece, cell) => !isPlayable(geo, cell) || isBlocked(field, cell) ? piece === null : isPiece(piece))) {
        return undefined;
    }
    if (![run.score, run.rngState, run.nextId, run.kinds, run.movesMade].every(isInt))
        return undefined;
    if (run.kinds < 3 || run.kinds > KIND_COUNT)
        return undefined;
    if (mode === 'time') {
        if (!run.time || typeof run.time.limitMs !== 'number' || typeof run.time.elapsedMs !== 'number') {
            return undefined;
        }
    }
    if (mode === 'levels') {
        const level = run.level;
        if (!level ||
            !isInt(level.n) ||
            level.n < 1 ||
            !isInt(level.movesLeft) ||
            !Array.isArray(level.progress?.collected) ||
            level.progress.collected.length !== KIND_COUNT ||
            !isInt(level.progress.specials) ||
            !isInt(level.progress.items)) {
            return undefined;
        }
    }
    return { ...run, geo };
}
const MAX_VALUE = {
    crates: 9,
    targets: 9,
    chains: 1,
    pots: KIND_COUNT,
    weeds: 1,
    hives: 9,
    belts: BELT.left,
};
function parseField(raw, geo, kinds) {
    if (typeof raw !== 'object' || raw === null)
        return undefined;
    const field = raw;
    const cells = cellCount(geo);
    for (const layer of FIELD_LAYERS) {
        const values = field[layer];
        const max = layer === 'pots' ? Math.min(kinds, MAX_VALUE.pots) : MAX_VALUE[layer];
        if (!Array.isArray(values) ||
            values.length !== cells ||
            !values.every((n, cell) => isInt(n) && n >= 0 && n <= max && (n === 0 || isPlayable(geo, cell)))) {
            return undefined;
        }
    }
    if (!isInt(field.itemsPending) || !isInt(field.maxItems) || !isInt(field.weedClock))
        return undefined;
    return field;
}
