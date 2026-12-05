/**
 * Tiny promise-based RPC for Web Workers.
 *
 * Worker side:
 *   exposeWorker<Request, Response>((req) => generatePuzzle(req))
 *
 * App side:
 *   const generate = createWorkerClient<Request, Response>(
 *     () => new Worker(new URL('./generator.worker.ts', import.meta.url), { type: 'module' }),
 *     () => import('./logic/generator').then((m) => m.handleRequest),
 *   )
 *   const puzzle = await generate({ difficulty: 'hard', seed })
 *
 * If workers are unavailable or crash, requests fall back to running the handler on the
 * main thread (slower UI, but the game keeps working).
 *
 * An idle worker is terminated after `idleMs` (each one holds its own JS heap – iOS kills
 * memory-hungry installed apps) and recreated on the next request. A request that gets no
 * answer within `timeoutMs` counts as a crash: the worker is replaced and the request runs
 * on the main thread.
 */
function isRpcRequest(data) {
    return (typeof data === 'object' &&
        data !== null &&
        Number.isInteger(data.id) &&
        'payload' in data);
}
/** Call this at the top level of a `*.worker.ts` module. */
export function exposeWorker(handler) {
    const scope = self;
    async function answer(id, payload) {
        try {
            const result = await handler(payload);
            scope.postMessage({ id, ok: true, result });
        }
        catch (error) {
            scope.postMessage({ id, ok: false, error: String(error) });
        }
    }
    scope.onmessage = (event) => {
        // A dedicated worker only receives messages from the page that created it (their origin
        // is empty or our own). Anything else – or a malformed request – is ignored.
        if (event.origin !== '' && event.origin !== self.location.origin)
            return;
        if (!isRpcRequest(event.data))
            return;
        const { id, payload } = event.data;
        void answer(id, payload);
    };
}
export function createWorkerClient(createWorker, loadFallback, { idleMs = 30_000, timeoutMs = 60_000 } = {}) {
    let worker = null;
    let broken = typeof Worker === 'undefined';
    let nextId = 1;
    let idleTimer;
    const pending = new Map();
    function settle(id) {
        const entry = pending.get(id);
        if (!entry)
            return undefined;
        pending.delete(id);
        clearTimeout(entry.timer);
        if (pending.size === 0) {
            clearTimeout(idleTimer);
            idleTimer = setTimeout(stopWorker, idleMs);
        }
        return entry;
    }
    function stopWorker() {
        worker?.terminate();
        worker = null;
    }
    function failAll(error) {
        for (const id of [...pending.keys()])
            settle(id)?.reject(error);
    }
    function ensureWorker() {
        if (broken)
            return null;
        if (worker)
            return worker;
        try {
            worker = createWorker();
        }
        catch {
            broken = true;
            return null;
        }
        worker.onmessage = (event) => {
            const response = event.data;
            const entry = settle(response.id);
            if (!entry)
                return;
            if (response.ok)
                entry.resolve(response.result);
            else
                entry.reject(new Error(response.error));
        };
        worker.onerror = (event) => {
            event.preventDefault();
            broken = true;
            stopWorker();
            failAll(new Error('worker-crashed'));
        };
        return worker;
    }
    async function runFallback(request) {
        const handler = await loadFallback();
        return handler(request);
    }
    return (request) => {
        const target = ensureWorker();
        if (!target)
            return runFallback(request);
        clearTimeout(idleTimer);
        const id = nextId++;
        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => {
                // Hung: replace the worker (the next request starts a fresh one).
                stopWorker();
                failAll(new Error('worker-crashed'));
            }, timeoutMs);
            pending.set(id, { resolve, reject, timer });
            target.postMessage({ id, payload: request });
        }).catch((error) => {
            // A crashed worker should not lose the request – retry on the main thread.
            if (error instanceof Error && error.message === 'worker-crashed')
                return runFallback(request);
            throw error;
        });
    };
}
