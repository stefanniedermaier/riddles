import { describe, expect, it } from 'vitest';
import { listMoves } from '../board';
import { getLevel } from '../levels';
import { botPlayLevel } from './bot';
import { TIME_LIMIT_MS, completeLevel, createRun, parseRun, playMove, } from '../modes';
function playFirstMove(run) {
    const move = listMoves(run.board)[0];
    return playMove(run, move.a, move.b);
}
/** Plays the move with the highest score (a reasonably good player). */
function playBestMove(run) {
    const outcomes = listMoves(run.board).map((move) => playMove(run, move.a, move.b));
    return outcomes.reduce((best, o) => (o.run.score > best.run.score ? o : best));
}
describe('runs', () => {
    it('creates runs per mode', () => {
        const zen = createRun('zen', 1);
        expect(zen.kinds).toBe(6);
        expect(zen.time).toBeUndefined();
        expect(zen.level).toBeUndefined();
        const time = createRun('time', 1);
        expect(time.time).toEqual({ limitMs: TIME_LIMIT_MS, elapsedMs: 0 });
        const level = createRun('levels', 1, 3);
        const def = getLevel(3);
        expect(level.kinds).toBe(def.kinds);
        expect(level.level).toMatchObject({
            n: 3,
            movesLeft: def.moves,
            progress: { collected: [0, 0, 0, 0, 0, 0], specials: 0, items: 0 },
        });
        // Level 3 introduces target tiles.
        expect(level.level.field.targets).toEqual(def.layout.targets);
    });
    it('starts a level with the same board regardless of the seed', () => {
        expect(createRun('levels', 1, 7).board).toEqual(createRun('levels', 999, 7).board);
    });
    it('applies a move: score, rng state, ids, counters', () => {
        const run = createRun('zen', 5);
        const outcome = playFirstMove(run);
        expect(outcome.result.valid).toBe(true);
        expect(outcome.run.score).toBe(outcome.result.summary.score);
        expect(outcome.run.movesMade).toBe(1);
        expect(outcome.run.nextId).toBeGreaterThan(run.nextId);
        expect(outcome.run.board).toBe(outcome.result.board);
        expect(run.movesMade).toBe(0); // input untouched
    });
    it('returns the unchanged run for invalid moves', () => {
        const run = createRun('zen', 5);
        // Find two adjacent cells that do not form a move.
        const valid = new Set(listMoves(run.board).map((m) => `${m.a}-${m.b}`));
        let a = 0;
        while (valid.has(`${a}-${a + 1}`) || a % 8 === 7)
            a++;
        const outcome = playMove(run, a, a + 1);
        expect(outcome.result.valid).toBe(false);
        expect(outcome.run).toBe(run);
    });
    it('tracks level progress and completes a level', () => {
        let run = createRun('levels', 1, 1);
        const def = getLevel(1);
        let state = 'playing';
        let moves = 0;
        while (state === 'playing') {
            const outcome = playBestMove(run);
            run = outcome.run;
            state = outcome.levelState;
            moves++;
        }
        // Level 1 is easy: a greedy player wins it.
        expect(state).toBe('won');
        const scoreGoal = def.goals[0];
        expect(scoreGoal.type).toBe('score');
        expect(run.score).toBeGreaterThanOrEqual(scoreGoal.type === 'score' ? scoreGoal.target : 0);
        expect(run.level.movesLeft).toBe(def.moves - moves);
        expect(run.level.progress.collected.reduce((a, b) => a + b, 0)).toBeGreaterThan(0);
        const done = completeLevel(run);
        expect(done.finalScore).toBe(run.score + run.level.movesLeft * def.moveBonus);
    });
    it('loses a level when the moves run out', () => {
        const run = createRun('levels', 1, 1);
        const lastMove = { ...run, level: { ...run.level, movesLeft: 1 } };
        const outcome = playFirstMove(lastMove);
        expect(outcome.levelState).toBe('lost');
        expect(outcome.run.level.movesLeft).toBe(0);
    });
    it('adds time bonuses in time mode', () => {
        let run = createRun('time', 3);
        let bonus = 0;
        for (let i = 0; i < 15; i++) {
            const outcome = playFirstMove(run);
            bonus += outcome.timeBonusMs;
            run = outcome.run;
        }
        expect(run.time.limitMs).toBe(TIME_LIMIT_MS + bonus);
    });
    it('wins obstacle levels with a casual player', () => {
        // Introduction levels of every obstacle type (and the conveyor belt) are won by the tuning
        // bot in most games.
        // Drop items (level 9) move only through matches, which the half-random bot finds less
        // often, so it wins that level a little less often.
        const minWins = { 3: 6, 5: 6, 7: 6, 9: 5, 11: 8, 14: 8, 17: 8, 20: 8, 24: 8 };
        for (const [level, min] of Object.entries(minWins)) {
            let wins = 0;
            for (let game = 0; game < 12; game++)
                if (botPlayLevel(Number(level), 500 + game).won)
                    wins++;
            expect(wins, `level ${level}`).toBeGreaterThanOrEqual(min);
        }
    });
    it('validates saved runs', () => {
        const run = createRun('levels', 1, 2);
        const roundTrip = JSON.parse(JSON.stringify(run));
        expect(parseRun(roundTrip, 'levels')).toEqual(run);
        expect(parseRun(roundTrip, 'zen')).toBeUndefined();
        expect(parseRun({ ...run, board: run.board.slice(1) }, 'levels')).toBeUndefined();
        expect(parseRun(null, 'zen')).toBeUndefined();
        const time = createRun('time', 1);
        expect(parseRun({ ...time, time: undefined }, 'time')).toBeUndefined();
        // Levels with crates: crate cells are empty, everything else must hold a piece.
        const crates = createRun('levels', 1, 7);
        const json = JSON.parse(JSON.stringify(crates));
        expect(parseRun(json, 'levels')).toEqual(crates);
        const crateCell = crates.level.field.crates.findIndex((hp) => hp > 0);
        const broken = { ...json, board: json.board.map((p, i) => (i === crateCell ? json.board[0] : p)) };
        expect(parseRun(broken, 'levels')).toBeUndefined();
        expect(parseRun({ ...json, level: { ...json.level, field: undefined } }, 'levels')).toBeUndefined();
        // Shaped levels: void cells stay empty; the geometry must be valid.
        const shapedLevel = Array.from({ length: 40 }, (_, i) => i + 4).find((n) => getLevel(n).geo.mask.includes(0));
        const shaped = createRun('levels', 1, shapedLevel);
        const shapedJson = JSON.parse(JSON.stringify(shaped));
        expect(parseRun(shapedJson, 'levels')).toEqual(shaped);
        const voidCell = shaped.geo.mask.indexOf(0);
        const onVoid = { ...shapedJson, board: shapedJson.board.map((p, i) => (i === voidCell ? shapedJson.board.find(Boolean) : p)) };
        expect(parseRun(onVoid, 'levels')).toBeUndefined();
        expect(parseRun({ ...shapedJson, geo: { ...shapedJson.geo, width: 3 } }, 'levels')).toBeUndefined();
        expect(parseRun({ ...shapedJson, geo: undefined }, 'levels')).toBeUndefined();
        // Zen / Time saves from before shaped boards have no geometry: they are classic.
        const zen = createRun('zen', 3);
        const oldZen = JSON.parse(JSON.stringify(zen));
        delete oldZen.geo;
        expect(parseRun(oldZen, 'zen')).toEqual(zen);
    });
});
