export function createTouchGuard() {
    const active = new Set();
    let multi = false;
    return {
        down(event) {
            if (event.isPrimary) {
                active.clear();
                multi = false;
            }
            active.add(event.pointerId);
            if (active.size > 1)
                multi = true;
            return !multi;
        },
        up(event) {
            active.delete(event.pointerId);
            if (active.size === 0)
                multi = false;
        },
        get multi() {
            return multi;
        },
    };
}
