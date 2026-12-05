/**
 * Clickjacking protection. GitHub Pages cannot send `X-Frame-Options` or a CSP
 * `frame-ancestors` header, and `frame-ancestors` is ignored in a `<meta>` policy – so the app
 * checks itself: inside a frame of another page it does not start, but shows a link that opens
 * it in its own window (built with DOM calls, no inline script, so the CSP stays strict).
 */
import { detectLocale } from './i18n';
/** Whether the page runs inside a frame (any frame: the app never embeds itself). */
export function isFramed(win = window) {
    try {
        return win.top !== win.self;
    }
    catch {
        // Reading `top` of a cross-origin parent may throw in old browsers: framed.
        return true;
    }
}
/** Replaces the content of `root` with a notice and a link to open the app in its own window. */
export function showFramedNotice(root, href = window.location.href) {
    const de = detectLocale(navigator.language) === 'de';
    const box = document.createElement('main');
    box.className = 'framed';
    const text = document.createElement('p');
    text.textContent = de
        ? 'Riddles läuft hier eingebettet in einer anderen Seite. Zu deiner Sicherheit startet es nur in einem eigenen Fenster.'
        : 'Riddles is embedded in another page here. For your safety it only runs in its own window.';
    const link = document.createElement('a');
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = de ? 'Riddles in eigenem Fenster öffnen' : 'Open Riddles in its own window';
    box.append(text, link);
    root.replaceChildren(box);
}
