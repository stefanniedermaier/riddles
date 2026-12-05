import { exposeWorker } from '@/core/worker';
import { handle } from './logic/handler';
exposeWorker(handle);
