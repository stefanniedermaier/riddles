import { describe, expect, it } from 'vitest';
import { BIOME_TIME, BIOMES, biomeOf, BLEND_TIME, distanceAt, stretchFrom, timeAt } from '../logic/biomes';
import { corridorAt } from '../logic/cave';
import { CAVERN } from '../render/cavern';
import { FALLS } from '../render/falls';
import { FOREST } from '../render/forest';
import { GROTTO } from '../render/grotto';
import { ICE } from '../render/ice';
import { LAVA } from '../render/lava';
import { drawScene } from '../render/scene';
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
// jsdom has no Path2D either: a stand-in that accepts the path commands.
class FakePath {
    moveTo() { }
    lineTo() { }
    arc() { }
    ellipse() { }
    quadraticCurveTo() { }
    bezierCurveTo() { }
    closePath() { }
    addPath() { }
}
;
globalThis.Path2D ??= FakePath;
const SEED = 1;
function view(x, extra = {}) {
    const { top, bottom } = corridorAt(SEED, x, 'normal');
    return {
        width: 900,
        height: 500,
        seed: SEED,
        speed: 'normal',
        world: 2,
        x,
        y: (top + bottom) / 2,
        vy: 0,
        taken: new Set(),
        time: 12.3,
        holding: false,
        motion: true,
        trail: [{ x: x - 0.3, y: (top + bottom) / 2 }],
        crashed: false,
        dark: false,
        glow: 0,
        ...extra,
    };
}
/** The middle of the first stretch of `biome`, and the middle of the blend into it. */
function placesOf(biome) {
    for (let i = 0; i < 40; i++) {
        if (biomeOf(SEED, i, 'normal') !== biome)
            continue;
        const start = timeAt(stretchFrom(i, 'normal'), 'normal');
        const blend = i > 0 && biomeOf(SEED, i - 1, 'normal') !== biome ? distanceAt(start + BLEND_TIME / 2, 'normal') : null;
        return { middle: distanceAt(start + (i === 0 ? 4 : BIOME_TIME / 2), 'normal'), blend };
    }
    throw new Error(`no ${biome}`);
}
describe('drawScene', () => {
    it('draws every biome and every blend, in all modes, without errors', () => {
        for (const biome of BIOMES) {
            const { middle, blend } = placesOf(biome);
            for (const extra of [{}, { dark: true }, { motion: false }, { crashed: true, width: 390, height: 760 }, { marker: middle + 2 }]) {
                const { ctx, calls } = fakeContext();
                const result = drawScene(ctx, view(middle, extra));
                expect(result.b).toBe(biome);
                expect(calls()).toBeGreaterThan(100);
                if (blend === null)
                    continue;
                const mixed = drawScene(fakeContext().ctx, view(blend, extra));
                expect(mixed.a).not.toBe(mixed.b);
            }
        }
    });
    it('draws flights saved before biomes as the grotto', () => {
        const { ctx } = fakeContext();
        expect(drawScene(ctx, view(placesOf('lava').middle, { world: 1 }))).toEqual({ a: 'grotto', b: 'grotto', t: 0 });
    });
});
/** Relative luminance (WCAG) of `#rrggbb` or `rgba(r, g, b, a)` (alpha ignored). */
function luminance(color) {
    const [r, g, b] = color.startsWith('#')
        ? [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16))
        : color.slice(color.indexOf('(') + 1).split(',').map(Number);
    const channel = (c) => {
        const v = c / 255;
        return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    };
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}
const contrast = (a, b) => {
    const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
};
describe('palettes', () => {
    const palettes = { grotto: GROTTO, cavern: CAVERN, falls: FALLS, ice: ICE, lava: LAVA, forest: FOREST };
    it('keep walls and hazards dark with a bright rim in every biome (readability first)', () => {
        for (const palette of Object.values(palettes)) {
            expect(luminance(palette.wall)).toBeLessThan(0.02);
            expect(luminance(palette.hazard)).toBeLessThan(0.02);
            expect(contrast(palette.hazardRim, palette.hazard)).toBeGreaterThan(10);
            expect(contrast(palette.rim, palette.wall)).toBeGreaterThan(8);
        }
    });
});
