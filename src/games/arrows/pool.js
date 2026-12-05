import { createPuzzlePool } from '@/core/pool';
import { createWorkerClient } from '@/core/worker';
import { isArrowsPuzzle } from './logic/types';
const generate = createWorkerClient(() => new Worker(new URL('./generator.worker.ts', import.meta.url), { type: 'module' }), () => import('./logic/generator').then((module) => module.handleGenerateRequest));
/** One prefetched puzzle per difficulty, stored under `riddles:arrows:pool:v1`. */
export const arrowsPool = createPuzzlePool({
    key: 'arrows:pool:v1',
    generate: (difficulty, seed) => generate({ difficulty, seed }),
    isValid: isArrowsPuzzle,
});
