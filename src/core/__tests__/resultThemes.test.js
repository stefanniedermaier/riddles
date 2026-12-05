import { describe, expect, it } from 'vitest';
import { gameModules } from '@/games/modules';
import { resultTheme, svgUrl } from '../resultThemes';
/** WCAG contrast ratio of two `#rrggbb` colours. */
function contrast(a, b) {
    const lum = (hex) => {
        const [r, g, bl] = [1, 3, 5].map((i) => {
            const c = parseInt(hex.slice(i, i + 2), 16) / 255;
            return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
    };
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
}
describe('result themes', () => {
    it('give every game a motif tile, a medal and confetti', () => {
        const invalid = (markup) => markup !== undefined && new DOMParser().parseFromString(markup, 'image/svg+xml').querySelector('parsererror') !== null;
        for (const { id } of gameModules) {
            const theme = resultTheme(id);
            expect(theme).toBeDefined();
            expect(theme.tile.svg).toMatch(/^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="\d+" height="\d+"/);
            // Valid SVG – a broken tile silently draws nothing.
            expect({ id, tile: invalid(theme.tile.svg), horizon: invalid(theme.horizon) }).toEqual({ id, tile: false, horizon: false });
            expect(theme.confetti.length).toBeGreaterThanOrEqual(4);
            expect(theme.style === 'scene').toBe(theme.scene !== undefined);
        }
    });
    it('keep the text of a scene readable', () => {
        for (const { id } of gameModules) {
            const scene = resultTheme(id).scene;
            if (!scene)
                continue;
            for (const bg of [scene.bgTop, scene.bgBottom]) {
                expect(contrast(scene.text, bg), `${id} text`).toBeGreaterThanOrEqual(4.5);
                expect(contrast(scene.muted, bg), `${id} muted`).toBeGreaterThanOrEqual(4.5);
                expect(contrast(scene.accent, bg), `${id} accent`).toBeGreaterThanOrEqual(4.5);
            }
            expect(contrast(scene.onAccent, scene.accent), `${id} button`).toBeGreaterThanOrEqual(4.5);
        }
    });
    it('make a CSS url from svg markup', () => {
        expect(svgUrl('<svg a="#1"/>')).toBe('url("data:image/svg+xml,%3Csvg%20a%3D%22%231%22%2F%3E")');
    });
});
