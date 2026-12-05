/** Public address of the site (canonical URLs, sitemap, link previews). */
const SITE_ORIGIN = 'https://riddles.niedermaier.bayern';
/** Base path of the app (`/`). */
export const BASE = import.meta.env.BASE_URL;
/** Path prefix of each language below the base path. */
export const LOCALE_PREFIX = { en: '', de: 'de/' };
/** Language of the page at `pathname`, or `null` for the default (English) pages. */
export function pageLocaleOf(pathname, base = BASE) {
    const de = `${base}${LOCALE_PREFIX.de}`;
    return pathname === de.slice(0, -1) || pathname.startsWith(de) ? 'de' : null;
}
/** Router base for the page at `pathname`: `/` or `/de/`. */
export function routerBase(pathname, base = BASE) {
    return `${base}${LOCALE_PREFIX[pageLocaleOf(pathname, base) ?? 'en']}`;
}
/**
 * Path of an old hash link (`/#/sudoku?challenge=easy` → `/sudoku?challenge=easy`),
 * or `null` when the location has no hash route.
 */
export function legacyHashTarget(location, base = BASE) {
    if (!location.hash.startsWith('#/'))
        return null;
    const route = location.hash.slice(2);
    return `${routerBase(location.pathname, base)}${route}`;
}
/** Rewrites an old hash link in the address bar (no reload, no history entry). */
export function rewriteLegacyHash() {
    const target = legacyHashTarget(window.location);
    if (target !== null)
        window.history.replaceState(window.history.state, '', target);
}
/** Absolute URL of a path below the base path in a language (`sudoku/` → `https://…/de/sudoku/`). */
export function pageUrl(path, language = 'en') {
    return `${SITE_ORIGIN}${BASE}${LOCALE_PREFIX[language]}${path}`;
}
