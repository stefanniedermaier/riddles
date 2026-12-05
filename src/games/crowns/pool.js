import { createPuzzlePool } from '@/core/pool';
import { createWorkerClient } from '@/core/worker';
import { isCrownsPuzzle } from './logic/types';
const generate = createWorkerClient(() => new Worker(new URL('./generator.worker.ts', import.meta.url), { type: 'module' }), () => import('./logic/generator').then((module) => module.handleGenerateRequest));
/** One prefetched puzzle per difficulty, stored under `riddles:crowns:pool:v1`. */
export const crownsPool = createPuzzlePool({
    key: 'crowns:pool:v1',
    generate: (difficulty, seed) => generate({ difficulty, seed }),
    isValid: isCrownsPuzzle,
});
