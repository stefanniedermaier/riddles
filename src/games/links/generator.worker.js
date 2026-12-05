import { exposeWorker } from '@/core/worker';
import { handleGenerateRequest } from './logic/generator';
exposeWorker(handleGenerateRequest);
