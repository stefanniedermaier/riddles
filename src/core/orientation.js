function orientation() {
    return typeof screen === 'undefined' ? undefined : screen.orientation;
}
/** Asks for portrait (best effort); returns the function that lifts the lock again. */
export function lockPortrait() {
    try {
        orientation()
            ?.lock?.('portrait')
            .catch(() => { });
    }
    catch {
        // Not supported here.
    }
    return () => {
        try {
            orientation()?.unlock?.();
        }
        catch {
            // Not supported here.
        }
    };
}
