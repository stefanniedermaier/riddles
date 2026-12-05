import { describe, expect, it } from 'vitest';
import { currentStep, nextStep, reportEvent, startTutorial } from '@/core/tutorial';
import { isTurn, neighbour, step } from '../engine';
import { PRACTICE_FRUIT, SNAKE_TUTORIAL, TUTORIAL_SIZE, tutorialFood, tutorialStart } from '../tutorial';
const DIRECTIONS = ['up', 'right', 'down', 'left'];
/** A greedy player: towards the fruit, never into a wall or itself if it can help it. */
function steer(run) {
    const size = run.size;
    const head = run.body[0];
    const safe = DIRECTIONS.filter((d) => {
        if (d !== run.direction && !isTurn(run.direction, d))
            return false;
        const cell = neighbour(head, d, size, false);
        return cell >= 0 && !run.body.slice(0, -1).includes(cell);
    });
    const distance = (cell) => Math.abs((cell % size) - (run.food % size)) + Math.abs(Math.floor(cell / size) - Math.floor(run.food / size));
    return safe.sort((a, b) => distance(neighbour(head, a, size, false)) - distance(neighbour(head, b, size, false)))[0] ?? run.direction;
}
describe('Snake tutorial', () => {
    it('puts the fruit one turn away, inside and off the snake', () => {
        const start = tutorialStart();
        expect(start.body.every((cell) => cell >= 0 && cell < TUTORIAL_SIZE ** 2)).toBe(true);
        for (const direction of DIRECTIONS) {
            const run = { ...start, direction };
            const food = tutorialFood(run);
            expect(food).toBeGreaterThanOrEqual(0);
            expect(run.body).not.toContain(food);
            const row = Math.floor(food / TUTORIAL_SIZE);
            const col = food % TUTORIAL_SIZE;
            expect([row, col].every((v) => v > 0 && v < TUTORIAL_SIZE - 1)).toBe(true);
        }
    });
    it('asks for a few turns and several fruit, not just one of each', () => {
        let state = nextStep(SNAKE_TUTORIAL, startTutorial());
        state = reportEvent(SNAKE_TUTORIAL, state, { kind: 'turn', direction: 'up', turns: 1 });
        expect(state.index).toBe(1);
        state = reportEvent(SNAKE_TUTORIAL, state, { kind: 'turn', direction: 'left', turns: 4 });
        state = reportEvent(SNAKE_TUTORIAL, state, { kind: 'eat', eaten: 1 });
        state = nextStep(SNAKE_TUTORIAL, state);
        const practice = state.index;
        state = reportEvent(SNAKE_TUTORIAL, state, { kind: 'eat', eaten: PRACTICE_FRUIT });
        expect(state.index).toBe(practice);
        state = reportEvent(SNAKE_TUTORIAL, state, { kind: 'eat', eaten: PRACTICE_FRUIT + 1 });
        expect(state.index).toBe(practice + 1);
    });
    it('can be played through by a simple player without crashing', () => {
        let run = tutorialStart();
        let state = startTutorial();
        let crashes = 0;
        let turns = 0;
        for (let guard = 0; guard < 500 && !state.done; guard++) {
            const current = currentStep(SNAKE_TUTORIAL, state);
            if (current.kind === 'explain') {
                state = nextStep(SNAKE_TUTORIAL, state);
                turns = 0;
                if (currentStep(SNAKE_TUTORIAL, state)?.target && run.food < 0)
                    run = { ...run, food: tutorialFood(run) };
                continue;
            }
            const before = state.index;
            const turn = steer(run);
            if (turn !== run.direction)
                state = reportEvent(SNAKE_TUTORIAL, state, { kind: 'turn', direction: turn, turns: ++turns });
            const outcome = step(run, turn);
            if (outcome.died)
                crashes++;
            run = outcome.run;
            if (outcome.ate)
                state = reportEvent(SNAKE_TUTORIAL, state, { kind: 'eat', eaten: run.eaten });
            // The view places the first fruit when a step that points at it begins.
            if (state.index !== before)
                turns = 0;
            if (state.index !== before && currentStep(SNAKE_TUTORIAL, state)?.target && run.food < 0)
                run = { ...run, food: tutorialFood(run) };
        }
        expect(crashes).toBe(0);
        expect(state.done).toBe(true);
        expect(run.body.length).toBe(tutorialStart().body.length + 1 + PRACTICE_FRUIT);
    });
});
