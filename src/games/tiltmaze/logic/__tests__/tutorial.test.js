import { describe, expect, it } from 'vitest';
import { currentStep, nextStep, reportEvent, startTutorial } from '@/core/tutorial';
import { en } from '../../i18n';
import { de } from '../../i18n.de';
import { botTilt } from '../bot';
import { centreOf, openNeighbours, shortestPath } from '../maze';
import { DT, FALL_STEPS, step } from '../physics';
import { parseRun } from '../run';
import { EAST, NORTH, SOUTH, WEST } from '../types';
import { coachCells, MAZE_TUTORIAL, settle, TUTORIAL_PACE, tutorialMaze, tutorialStart } from '../tutorial';
describe('Tilt Maze tutorial', () => {
    const maze = tutorialMaze();
    it('is a valid small maze: closed border, consistent walls, every cell reachable', () => {
        const { cols, rows, walls } = maze;
        expect([cols, rows]).toEqual([4, 5]);
        const has = (cell, bit) => (walls[cell] & bit) !== 0;
        for (let c = 0; c < cols; c++) {
            expect(has(c, NORTH)).toBe(true);
            expect(has((rows - 1) * cols + c, SOUTH)).toBe(true);
        }
        for (let r = 0; r < rows; r++) {
            expect(has(r * cols, WEST)).toBe(true);
            expect(has(r * cols + cols - 1, EAST)).toBe(true);
        }
        for (let cell = 0; cell < cols * rows; cell++) {
            const lastCol = cell % cols === cols - 1;
            const lastRow = cell + cols >= cols * rows;
            expect(lastCol || has(cell, EAST) === has(cell + 1, WEST)).toBe(true);
            expect(lastRow || has(cell, SOUTH) === has(cell + cols, NORTH)).toBe(true);
            expect(shortestPath(cols, rows, walls, maze.start, cell)).not.toBeNull();
            expect(openNeighbours(cols, rows, walls, cell).length).toBeGreaterThan(0);
        }
    });
    it('has one flag on the way and one hole beside it, as the generator would place them', () => {
        expect(maze.holes).toHaveLength(1);
        expect(maze.checkpoints).toHaveLength(1);
        expect(maze.solution).toEqual(shortestPath(maze.cols, maze.rows, maze.walls, maze.start, maze.goal, new Set(maze.holes)));
        expect(maze.solution[0]).toBe(maze.start);
        expect(maze.solution.at(-1)).toBe(maze.goal);
        expect(maze.solution).toContain(maze.checkpoints[0]);
        expect(maze.solution).not.toContain(maze.holes[0]);
        // The hole is reached only after the flag: a fall always goes back to it.
        const beforeFlag = maze.solution.slice(0, maze.solution.indexOf(maze.checkpoints[0]));
        const hole = maze.holes[0];
        expect(beforeFlag.some((cell) => openNeighbours(maze.cols, maze.rows, maze.walls, cell).includes(hole))).toBe(false);
        // The run is one the game itself would accept.
        expect(parseRun(tutorialStart(maze))).not.toBeNull();
        expect(coachCells('flag', maze)).toEqual(maze.checkpoints);
        expect(coachCells('goal', maze)).toEqual([maze.goal]);
    });
    it('is played through by the bot at the tutorial pace: the flag, then the goal', () => {
        let run = tutorialStart(maze);
        let state = startTutorial();
        let steps = 0;
        for (let guard = 0; guard < 20000 && !state.done; guard++) {
            const current = currentStep(MAZE_TUTORIAL, state);
            if (current.kind === 'explain') {
                state = nextStep(MAZE_TUTORIAL, state);
                run = settle(run);
                continue;
            }
            const outcome = step(run, maze, botTilt(maze, run));
            steps++;
            run = outcome.run;
            for (const event of outcome.events)
                state = reportEvent(MAZE_TUTORIAL, state, event);
        }
        expect(state.done).toBe(true);
        expect(run.won).toBe(true);
        expect(run.checkpoint).toBe(0);
        // About half a minute at most at the tutorial pace.
        expect((steps * DT) / TUTORIAL_PACE).toBeLessThan(30);
    });
    it('a fall into the hole puts the ball back at the flag', () => {
        // At the flag (reached), rolling left past the turn: straight into the hole.
        const flag = centreOf(maze, maze.checkpoints[0]);
        let run = { ...tutorialStart(maze), ...flag, checkpoint: 0, started: true };
        const events = [];
        for (let i = 0; i < 600 && !events.includes('back'); i++) {
            const outcome = step(run, maze, { x: -1, y: 0 });
            run = outcome.run;
            events.push(...outcome.events.map((e) => e.kind));
            if (outcome.events.some((e) => e.kind === 'fall')) {
                // The tutorial only waits; the physics bring the ball back after the fall.
                for (let k = 0; k < FALL_STEPS; k++) {
                    const back = step(run, maze, { x: 0, y: 0 });
                    run = back.run;
                    events.push(...back.events.map((e) => e.kind));
                }
            }
        }
        expect(events).toContain('fall');
        expect(events).toContain('back');
        expect({ x: run.x, y: run.y }).toEqual(flag);
        expect(run.won).toBe(false);
    });
    it('has every text in English and German', () => {
        for (const step of MAZE_TUTORIAL.steps) {
            const key = step.text.split('.').at(-1);
            expect(en.tutorial[key]).toBeTruthy();
            expect(de.tutorial[key]).toBeTruthy();
        }
        expect(en.tutorial.fell).toBeTruthy();
        expect(de.tutorial.fell).toBeTruthy();
    });
});
