/**
 * Puzzle supply for the UI: generation runs in a Web Worker and one puzzle per difficulty
 * and mode is kept ready in storage, so starting a new game is usually instant.
 */
import { createPuzzlePool } from '@/core/pool';
import { createWorkerClient } from '@/core/worker';
import { poolKeyOf } from './index';
import { isSudokuPuzzle, modeOfPuzzle, sizeOfMode, } from './logic/types';
const generateInWorker = createWorkerClient(() => new Worker(new URL('./generator.worker.ts', import.meta.url), { type: 'module' }), () => import('./logic/generator').then((module) => module.handleGenerateRequest));
function createPool(mode) {
    return createPuzzlePool({
        key: poolKeyOf(mode),
        generate: (difficulty, seed) => generateInWorker({ difficulty, seed, size: sizeOfMode(mode) }),
        isValid: (puzzle) => isSudokuPuzzle(puzzle) && modeOfPuzzle(puzzle) === mode,
    });
}
// A Map (not a plain object): the mode can come from the URL, and Map keys can never touch
// Object.prototype.
const pools = new Map();
/** Puzzle pool of a mode (created lazily). */
export function poolOf(mode) {
    let pool = pools.get(mode);
    if (!pool) {
        pool = createPool(mode);
        pools.set(mode, pool);
    }
    return pool;
}
