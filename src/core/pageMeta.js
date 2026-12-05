import { gameSlug } from '@/games/slugs';
import { locale, t } from './i18n';
import { pageUrl } from './site';
/** Meta of the home page and of game lobbies; `null` for every other page. */
export function metaFor(route, gameIds) {
    const name = typeof route.name === 'string' ? route.name : '';
    if (name === 'home')
        return { title: t('seo.title'), description: t('seo.description'), path: '' };
    if (gameIds.includes(name)) {
        return {
            title: t('seo.gameTitle', { game: t(`${name}.name`) }),
            description: t(`${name}.seo.about`),
            path: `${gameSlug(name)}/`,
        };
    }
    return null;
}
function setMeta(selector, create, attribute, value) {
    let el = document.head.querySelector(selector);
    if (value === null) {
        el?.remove();
        return;
    }
    if (!el) {
        el = create();
        document.head.append(el);
    }
    el.setAttribute(attribute, value);
}
const metaTag = (attribute, key) => () => {
    const el = document.createElement('meta');
    el.setAttribute(attribute, key);
    return el;
};
const linkTag = (rel, hreflang) => () => {
    const el = document.createElement('link');
    el.rel = rel;
    if (hreflang)
        el.hreflang = hreflang;
    return el;
};
/** Applies `meta` to the document head (title is set by the caller). */
export function applyMeta(meta) {
    const description = meta?.description ?? t('seo.description');
    setMeta('meta[name="description"]', metaTag('name', 'description'), 'content', description);
    const path = meta?.path ?? null;
    const url = path === null ? null : pageUrl(path, locale.value);
    setMeta('link[rel="canonical"]', linkTag('canonical'), 'href', url);
    setMeta('meta[property="og:url"]', metaTag('property', 'og:url'), 'content', url);
    for (const language of ['en', 'de', 'x-default']) {
        const target = language === 'x-default' ? 'en' : language;
        setMeta(`link[rel="alternate"][hreflang="${language}"]`, linkTag('alternate', language), 'href', path === null ? null : pageUrl(path, target));
    }
}
