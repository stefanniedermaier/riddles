import { reactive } from 'vue';
let nextId = 1;
/** Currently visible toasts (rendered by `ToastHost.vue`). */
export const toasts = reactive([]);
/**
 * Shows a short, non-blocking message at the bottom of the screen. Only the newest message
 * is visible – a new toast replaces the previous one instead of stacking up.
 */
export function showToast(text, durationMs = 2800) {
    const id = nextId++;
    toasts.splice(0, toasts.length, { id, text });
    setTimeout(() => {
        const index = toasts.findIndex((toast) => toast.id === id);
        if (index >= 0)
            toasts.splice(index, 1);
    }, durationMs);
}
