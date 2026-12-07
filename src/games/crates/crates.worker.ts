import { exposeWorker } from '@/core/worker'

import { handle, type CratesRequest, type CratesResponse } from './logic/handler'

exposeWorker<CratesRequest, CratesResponse>(handle)
