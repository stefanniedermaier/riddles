export function createWakeLock(nav = globalThis.navigator) {
    let wanted = false;
    let sentinel = null;
    let pending = false;
    async function request() {
        const api = nav?.wakeLock;
        if (!api || sentinel || pending || typeof document === 'undefined' || document.hidden)
            return;
        pending = true;
        try {
            const lock = await api.request('screen');
            if (!wanted) {
                void lock.release().catch(() => { });
                return;
            }
            sentinel = lock;
            lock.addEventListener?.('release', () => {
                if (sentinel === lock)
                    sentinel = null;
            });
        }
        catch {
            // Refused (battery saver, not visible …): the screen simply dims as usual.
        }
        finally {
            pending = false;
        }
    }
    function onVisibility() {
        if (!document.hidden && wanted)
            void request();
    }
    if (typeof document !== 'undefined')
        document.addEventListener('visibilitychange', onVisibility);
    return {
        acquire() {
            wanted = true;
            void request();
        },
        release() {
            wanted = false;
            const lock = sentinel;
            sentinel = null;
            void lock?.release().catch(() => { });
        },
        dispose() {
            this.release();
            if (typeof document !== 'undefined')
                document.removeEventListener('visibilitychange', onVisibility);
        },
    };
}
