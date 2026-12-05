import { describe, expect, it } from 'vitest';
import { generateMaze } from '../logic/maze';
import { aspectOf, drawBox, drawFrame, PALETTES, scaleOf } from '../render';
/** A 2D context that accepts every call (jsdom has no canvas) and counts them. */
function fakeContext() {
    let calls = 0;
    const gradient = { addColorStop: () => undefined };
    const target = {};
    const ctx = new Proxy(target, {
        get(t, key) {
            if (key in t)
                return t[key];
            return () => {
                calls++;
                return key === 'createLinearGradient' || key === 'createRadialGradient' ? gradient : undefined;
            };
        },
        set(t, key, value) {
            t[key] = value;
            return true;
        },
    });
    return { ctx: ctx, calls: () => calls };
}
const luminance = (hex) => {
    const [r, g, b] = [1, 3, 5].map((i) => {
        const c = Number.parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a, b) => {
    const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
    return (x + 0.05) / (y + 0.05);
};
describe('render', () => {
    it('keeps the board portrait and fits it to the width', () => {
        const maze = generateMaze(1, 'hard');
        expect(aspectOf(maze)).toBeLessThan(1);
        const { u, ox } = scaleOf(maze, 600);
        expect(u * maze.cols + 2 * ox).toBeCloseTo(600);
    });
    it('walls stand out from the floor and holes are dark, in both themes', () => {
        for (const palette of Object.values(PALETTES)) {
            expect(contrast(palette.wall, palette.floorLight)).toBeGreaterThan(2);
            expect(contrast(palette.wall, palette.floorDark)).toBeGreaterThan(1.8);
            // The holes also have a lit rim; the dark box's floor is dark wood itself.
            expect(contrast(palette.hole, palette.floorDark)).toBeGreaterThan(1.9);
            expect(contrast(palette.goal, palette.hole)).toBeGreaterThan(8);
        }
    });
    it('draws the box and frames (rolling, falling, won, with the stick) without errors', () => {
        const maze = generateMaze(2, 'expert');
        for (const theme of ['light', 'dark']) {
            const { ctx, calls } = fakeContext();
            drawBox(ctx, { maze, seed: 2, width: 600, height: 400, theme });
            expect(calls()).toBeGreaterThan(50);
            const view = {
                maze,
                seed: 2,
                width: 600,
                height: 400,
                dpr: 1,
                theme,
                ball: { x: 0.5, y: 0.5 },
                falling: 0,
                hole: { x: 0, y: 0 },
                checkpoint: 0,
                time: 1,
                won: null,
                motion: true,
                stick: null,
            };
            expect(() => drawFrame(ctx, null, view)).not.toThrow();
            expect(() => drawFrame(ctx, null, { ...view, falling: 0.5, hole: { x: 3.5, y: 2.5 } })).not.toThrow();
            expect(() => drawFrame(ctx, null, { ...view, won: 0.3, stick: { x: 100, y: 100, dx: 20, dy: -10 } })).not.toThrow();
        }
    });
});
