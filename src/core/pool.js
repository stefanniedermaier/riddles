/**
 * Keeps one pre-generated puzzle per difficulty in storage, so "New game" is instant.
 *
 *   const pool = createPuzzlePool<Difficulty, SudokuPuzzle>({
 *     key: 'sudoku:pool:v1',
 *     generate: (difficulty, seed) => generateInWorker({ difficulty, seed }),
 *   })
 *   const puzzle = await pool.take('hard') // cached or freshly generated
 *   pool.warm(['easy', 'medium', 'hard']) // fill the pool in the background
 */
import { randomSeed } from './rng';
import { load, save } from './storage';
export function createPuzzlePool(options) {
    const stored = load(options.key, {}, (raw) => typeof raw === 'object' && raw !== null ? (raw) : undefined);
    // A Map, because the keys come from storage (possibly an imported backup) and must never
    // be able to touch Object.prototype (e.g. a "__proto__" key).
    const pool = new Map();
    for (const [difficulty, puzzle] of Object.entries(stored)) {
        if (!options.isValid || options.isValid(puzzle))
            pool.set(difficulty, puzzle);
    }
    const inflight = new Map();
    function persist() {
        save(options.key, Object.fromEntries(pool));
    }
    function refill(difficulty) {
        const running = inflight.get(difficulty);
        if (running)
            return running;
        const job = options
            .generate(difficulty, randomSeed())
            .then((puzzle) => {
            pool.set(difficulty, puzzle);
            persist();
        })
            .catch(() => {
            // Background generation failures are not fatal – `take` will generate on demand.
        })
            .finally(() => inflight.delete(difficulty));
        inflight.set(difficulty, job);
        return job;
    }
    async function take(difficulty) {
        if (!pool.has(difficulty) && inflight.has(difficulty)) {
            await inflight.get(difficulty);
        }
        const cached = pool.get(difficulty);
        if (cached !== undefined) {
            pool.delete(difficulty);
            persist();
            void refill(difficulty);
            return cached;
        }
        const fresh = await options.generate(difficulty, randomSeed());
        void refill(difficulty);
        return fresh;
    }
    function warm(difficulties) {
        for (const difficulty of difficulties) {
            if (!pool.has(difficulty))
                void refill(difficulty);
        }
    }
    return { take, warm, make: (difficulty, seed) => options.generate(difficulty, seed) };
}
