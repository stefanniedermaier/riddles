import { describe, expect, it, vi } from 'vitest';
import { createWakeLock } from '../wakeLock';
function fakeApi() {
    const release = vi.fn().mockResolvedValue(undefined);
    const request = vi.fn().mockResolvedValue({ release });
    return { api: { wakeLock: { request } }, request, release };
}
describe('createWakeLock', () => {
    it('asks for the screen lock and releases it', async () => {
        const { api, request, release } = fakeApi();
        const lock = createWakeLock(api);
        lock.acquire();
        await Promise.resolve();
        expect(request).toHaveBeenCalledWith('screen');
        await Promise.resolve();
        lock.release();
        expect(release).toHaveBeenCalled();
        lock.dispose();
    });
    it('releases a lock that arrives after it is no longer wanted', async () => {
        const { api, release } = fakeApi();
        const lock = createWakeLock(api);
        lock.acquire();
        lock.release();
        await new Promise((resolve) => setTimeout(resolve));
        expect(release).toHaveBeenCalled();
        lock.dispose();
    });
    it('does nothing without the API or when refused', async () => {
        const lock = createWakeLock({});
        expect(() => lock.acquire()).not.toThrow();
        lock.dispose();
        const refused = createWakeLock({ wakeLock: { request: vi.fn().mockRejectedValue(new Error('no')) } });
        refused.acquire();
        await new Promise((resolve) => setTimeout(resolve));
        refused.dispose();
    });
});
