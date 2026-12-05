import { afterEach, describe, expect, it, vi } from 'vitest';
import { newRun } from '../logic/physics';
import { generateMaze } from '../logic/maze';
describe('Tilt Maze save', () => {
    afterEach(() => {
        localStorage.clear();
        vi.resetModules();
    });
    it('stands a game of the landscape board (v0.19) up like its maze', async () => {
        const run = { ...newRun(generateMaze(3, 'easy'), 3), x: 6.5, y: 1.5, vx: 0.5, vy: -1, started: true, ticks: 60 };
        localStorage.setItem('riddles:tiltmaze:current:v1', JSON.stringify({ run, elapsedMs: 1000 }));
        const { saveSlot } = await import('../index');
        const saved = saveSlot.load();
        expect(saved?.run).toMatchObject({ x: 1.5, y: 6.5, vx: -1, vy: 0.5, seed: 3 });
        expect(saved?.elapsedMs).toBe(1000);
        expect(localStorage.getItem('riddles:tiltmaze:current:v1')).toBeNull();
    });
});
