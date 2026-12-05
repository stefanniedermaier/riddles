import { describe, expect, it } from 'vitest';
import { isFramed, showFramedNotice } from '../framing';
describe('framing', () => {
    it('detects a frame', () => {
        expect(isFramed(window)).toBe(false);
        const framed = { self: {}, top: {} };
        expect(isFramed(framed)).toBe(true);
        const hostile = {
            self: {},
            get top() {
                throw new Error('cross-origin');
            },
        };
        expect(isFramed(hostile)).toBe(true);
    });
    it('shows a link to open the app in its own window instead of the app', () => {
        const root = document.createElement('div');
        root.innerHTML = '<p>app</p>';
        showFramedNotice(root, 'https://example.test/riddles/');
        const link = root.querySelector('a');
        expect(root.innerHTML).not.toContain('<p>app</p>');
        expect(link.getAttribute('href')).toBe('https://example.test/riddles/');
        expect(link.target).toBe('_blank');
        expect(link.rel).toContain('noopener');
    });
});
