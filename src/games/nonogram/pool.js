import { createPuzzlePool } from '@/core/pool';
import { createWorkerClient } from '@/core/worker';
import { isNonogramPuzzle } from './logic/types';
const generate = createWorkerClient(() => new Worker(new URL('./generator.worker.ts', import.meta.url), { type: 'module' }), () => import('./logic/generator').then((module) => module.handleGenerateRequest));
/** One prefetched puzzle per difficulty, stored under `riddles:nonogram:pool:v1`. */
export const nonogramPool = createPuzzlePool({
    key: 'nonogram:pool:v1',
    generate: (difficulty, seed) => generate({ difficulty, seed }),
    isValid: isNonogramPuzzle,
});
