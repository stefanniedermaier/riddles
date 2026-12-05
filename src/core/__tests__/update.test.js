import { beforeEach, describe, expect, it, vi } from 'vitest';
const pwa = vi.hoisted(() => ({
    options: undefined,
    activate: vi.fn(async () => { }),
}));
vi.mock('virtual:pwa-register', () => ({
    registerSW: (options) => {
        pwa.options = options;
        return pwa.activate;
    },
}));
import { applyUpdate, checkForUpdate, initUpdates, resetUpdateState, updateAvailable, } from '../update';
class FakeWorker extends EventTarget {
    state;
    constructor(state) {
        super();
        this.state = state;
    }
    become(state) {
        this.state = state;
        this.dispatchEvent(new Event('statechange'));
    }
}
function register(registration) {
    initUpdates();
    pwa.options.onRegisteredSW('/sw.js', registration);
}
describe('app updates', () => {
    beforeEach(() => {
        resetUpdateState();
        pwa.activate.mockClear();
        vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(true);
    });
    it('also checks when the app returns to the foreground, at most every 30 minutes', () => {
        vi.useFakeTimers();
        try {
            const update = vi.fn(async () => { });
            register({ update });
            const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
            document.dispatchEvent(new Event('visibilitychange'));
            expect(update).not.toHaveBeenCalled(); // just registered
            vi.advanceTimersByTime(31 * 60 * 1000);
            document.dispatchEvent(new Event('visibilitychange'));
            expect(update).toHaveBeenCalledOnce();
            document.dispatchEvent(new Event('visibilitychange'));
            expect(update).toHaveBeenCalledOnce();
            hidden.mockRestore();
        }
        finally {
            vi.useRealTimers();
        }
    });
    it('reports the latest version when nothing new is found', async () => {
        const update = vi.fn(async () => { });
        register({ update, waiting: null, installing: null });
        await expect(checkForUpdate()).resolves.toBe('current');
        expect(update).toHaveBeenCalledOnce();
    });
    it('waits until a new version is downloaded', async () => {
        const worker = new FakeWorker('installing');
        register({ update: async () => { }, waiting: null, installing: worker });
        const result = checkForUpdate();
        worker.become('installed');
        await Promise.resolve();
        pwa.options.onNeedRefresh();
        await expect(result).resolves.toBe('available');
    });
    it('reports a discarded download as failure', async () => {
        const worker = new FakeWorker('installing');
        register({ update: async () => { }, waiting: null, installing: worker });
        const result = checkForUpdate();
        worker.become('redundant');
        await expect(result).resolves.toBe('failed');
    });
    it('returns a waiting version without asking the server again', async () => {
        const update = vi.fn(async () => { });
        register({ update });
        pwa.options.onNeedRefresh();
        expect(updateAvailable.value).toBe(true);
        await expect(checkForUpdate()).resolves.toBe('available');
        expect(update).not.toHaveBeenCalled();
    });
    it('knows when it is offline or has no service worker', async () => {
        initUpdates();
        await expect(checkForUpdate()).resolves.toBe('failed');
        vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);
        await expect(checkForUpdate()).resolves.toBe('offline');
    });
    it('activates the new version with a reload', () => {
        initUpdates();
        applyUpdate();
        expect(pwa.activate).toHaveBeenCalledWith(true);
    });
});
