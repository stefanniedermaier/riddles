/**
 * Loaders of the per-language catalogues. Separate chunks, so the start bundle holds only
 * the active language; the service worker precaches both, so switching works offline.
 */
export const catalogueLoaders = {
    en: () => import('./locales/messages.en'),
    de: () => import('./locales/messages.de'),
};
