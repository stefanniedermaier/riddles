/**
 * The waterfalls: a teal grotto full of falling water. Far away waterfalls pour down
 * (parallax 0.15), mist clouds drift, mossy rocks stand in the haze (parallax 0.45); the walls
 * glint wet, moss hangs from the ceiling, drops fall from it and small pools lie on the floor.
 * Hazards: mossy, dripping roots and wet rocks, dewy webs. The water curtains themselves are
 * drawn with the wind (`wind.ts`).
 */
import { caveAt, HEIGHT, isOpen, unit } from '../logic/cave';
import { alpha, drawDrip, drawMotes, drawSpike, glow, items, TAU } from './common';
import { drawWeb } from './grotto';
export const FALLS = {
    wall: '#03100f',
    stone: '#0b2422',
    stoneEdge: '#0f2e2b',
    ink: '#020908',
    rim: 'rgba(170, 255, 240, 0.85)',
    rimSoft: 'rgba(110, 230, 210, 0.25)',
    hazard: '#041210',
    hazardHalo: 'rgba(150, 255, 235, 0.3)',
    hazardRim: 'rgba(215, 255, 248, 0.95)',
    hazardLine: 'rgba(110, 190, 175, 0.35)',
    mote: 'rgba(220, 255, 250, 0.5)',
    front: '#020807',
};
const D_FALL = 131;
const D_ROCK = 132;
const D_MOSS = 133;
const D_POOL = 134;
export function fallsBack(f) {
    drawFarFalls(f);
    drawMistClouds(f);
    drawRocks(f);
    drawMotes(f, 0.7, 0.035);
}
/** Distant waterfalls: pale bands with streaks running down, foam at their foot. */
function drawFarFalls({ ctx, view, u, oy, left, visible, fade }) {
    const offset = left * 0.15;
    const bandBottom = oy + HEIGHT * u;
    for (const i of items(offset, visible, 5)) {
        const r = (k) => unit(view.seed, D_FALL + k * 5, i);
        if (r(0) < 0.4)
            continue;
        const x = (i * 5 - offset + r(1) * 2) * u;
        const w = (0.4 + r(2) * 0.7) * u;
        const g = ctx.createLinearGradient(0, 0, 0, bandBottom);
        g.addColorStop(0, `rgba(170, 240, 235, ${(0.05 * fade).toFixed(3)})`);
        g.addColorStop(1, `rgba(200, 250, 245, ${(0.2 * fade).toFixed(3)})`);
        ctx.fillStyle = g;
        ctx.fillRect(x - w / 2, 0, w, bandBottom);
        // Streaks running down.
        ctx.strokeStyle = `rgba(225, 255, 252, ${(0.22 * fade).toFixed(3)})`;
        ctx.lineWidth = Math.max(1, 0.03 * u);
        ctx.beginPath();
        for (let k = 0; k < 4; k++) {
            const sx = x - w / 2 + ((k + 0.5) / 4) * w;
            const fall = view.motion ? (view.time * (2.2 + k * 0.3) * u) % (2 * u) : k * 0.5 * u;
            for (let y = -2 * u + fall; y < bandBottom; y += 2 * u) {
                ctx.moveTo(sx, y);
                ctx.lineTo(sx, y + 0.8 * u);
            }
        }
        ctx.stroke();
        ctx.globalAlpha = fade;
        glow(ctx, x, bandBottom - 0.3 * u, w * 1.6, 'rgba(210, 255, 250, 0.18)');
        ctx.globalAlpha = 1;
    }
}
/** Mist clouds drifting slowly. */
function drawMistClouds({ ctx, view, u, oy, left, visible, fade }) {
    const offset = left * 0.3;
    ctx.globalAlpha = fade;
    for (const i of items(offset, visible, 4)) {
        if (unit(view.seed, D_FALL + 40, i) < 0.5)
            continue;
        const drift = view.motion ? Math.sin(view.time * 0.2 + i) * 0.6 : 0;
        const x = (i * 4 - offset + drift) * u;
        const y = oy + (2 + unit(view.seed, D_FALL + 41, i) * 6) * u;
        glow(ctx, x, y, (1.6 + unit(view.seed, D_FALL + 42, i)) * u, 'rgba(170, 235, 230, 0.1)');
    }
    ctx.globalAlpha = 1;
}
/** Mossy rocks in the haze. */
function drawRocks({ ctx, view, u, oy, left, visible, fade }) {
    const offset = left * 0.45;
    const bandBottom = oy + HEIGHT * u;
    ctx.fillStyle = '#0c2a29';
    ctx.globalAlpha = 0.5 * fade;
    for (const i of items(offset, visible, 3.6)) {
        const r = (k) => unit(view.seed, D_ROCK + k * 5, i);
        if (r(0) < 0.4)
            continue;
        const x = (i * 3.6 - offset + r(1) * 1.6) * u;
        const w = (0.8 + r(2) * 1.2) * u;
        const h = (1.2 + r(3) * 2.4) * u;
        ctx.beginPath();
        ctx.moveTo(x - w, view.height);
        ctx.lineTo(x - w, bandBottom);
        ctx.bezierCurveTo(x - w, bandBottom - h, x + w * 0.2, bandBottom - h * 1.1, x + w, bandBottom - h * 0.3);
        ctx.lineTo(x + w, view.height);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
}
/** Moss and dripping water on the ceiling, small pools with a glint on the floor. */
export function fallsSurface(f, weight) {
    const { ctx, u, view } = f;
    // Moss strands from the ceiling, some with a drop falling from them.
    ctx.lineCap = 'round';
    for (const i of items(f.left, f.visible, 0.7)) {
        const r = (k) => unit(view.seed, D_MOSS + k * 3, i);
        if (r(0) < 0.4)
            continue;
        const wx = i * 0.7;
        const w = weight(wx);
        if (w <= 0)
            continue;
        const { top } = caveAt(view.seed, wx, view.speed, view.world);
        if (isOpen(top))
            continue;
        ctx.globalAlpha = w;
        const len = 0.2 + r(1) * 0.45;
        ctx.strokeStyle = '#1f5a45';
        ctx.lineWidth = Math.max(1.5, 0.07 * u);
        ctx.beginPath();
        ctx.moveTo(f.toX(wx - 0.08), f.toY(top - 0.05));
        ctx.quadraticCurveTo(f.toX(wx), f.toY(top + len * 0.7), f.toX(wx + 0.04), f.toY(top + len));
        ctx.stroke();
        if (r(2) > 0.65) {
            const period = 1.6 + r(3);
            const t = view.motion ? ((view.time + r(4) * period) % period) / period : 0.3;
            const dy = t * t * 3;
            ctx.fillStyle = 'rgba(220, 255, 250, 0.85)';
            ctx.beginPath();
            ctx.arc(f.toX(wx + 0.04), f.toY(top + len + 0.06 + dy), Math.max(1, 0.035 * u), 0, TAU);
            ctx.fill();
        }
    }
    // Pools on the floor.
    for (const i of items(f.left, f.visible, 2.3)) {
        const r = (k) => unit(view.seed, D_POOL + k * 3, i);
        if (r(0) < 0.5)
            continue;
        const wx = i * 2.3 + r(1);
        const w = weight(wx);
        if (w <= 0)
            continue;
        const { bottom } = caveAt(view.seed, wx, view.speed, view.world);
        const x = f.toX(wx);
        const y = f.toY(bottom + 0.04);
        const pw = (0.35 + r(2) * 0.35) * u;
        ctx.globalAlpha = w;
        ctx.fillStyle = 'rgba(80, 200, 190, 0.55)';
        ctx.beginPath();
        ctx.ellipse(x, y, pw, 0.06 * u, 0, 0, TAU);
        ctx.fill();
        const glint = view.motion ? 0.5 + 0.5 * Math.sin(view.time * 2 + i) : 0.8;
        ctx.strokeStyle = `rgba(230, 255, 252, ${alpha(0.8 * glint)})`;
        ctx.lineWidth = Math.max(1, 0.025 * u);
        ctx.beginPath();
        ctx.moveTo(x - pw * 0.5, y - 0.01 * u);
        ctx.lineTo(x + pw * 0.2, y - 0.01 * u);
        ctx.stroke();
        f.lights.push({ x, y, r: pw * 1.4, color: 'rgba(150, 255, 240, 0.25)', core: 0 });
    }
    ctx.globalAlpha = 1;
}
/** Drops hanging along a hazard's edge (wet look). */
function drips(f, points) {
    const { ctx, u, view, toX, toY } = f;
    const [a, b, c] = points;
    ctx.fillStyle = 'rgba(225, 255, 252, 0.9)';
    for (const [p, t] of [[a, 0.45], [b, 0.6], [a, 0.8]]) {
        const x = p.x + (c.x - p.x) * t;
        const y = p.y + (c.y - p.y) * t;
        const swell = view.motion ? 0.8 + 0.2 * Math.sin(view.time * 3 + x) : 1;
        ctx.beginPath();
        ctx.arc(toX(x), toY(y), Math.max(1, 0.04 * u * swell), 0, TAU);
        ctx.fill();
    }
}
export function fallsObstacle(f, obstacle) {
    if (obstacle.kind === 'web')
        drawWeb(f, obstacle);
    else if (obstacle.kind === 'root') {
        drawSpike(f, obstacle.points, 'strands', 'rgba(70, 160, 120, 0.45)');
        drips(f, obstacle.points);
        drawDrip(f, obstacle.points[2], 'rgba(215, 255, 250, 0.85)', 'rgba(150, 255, 240, 0.3)');
    }
    else if (obstacle.kind === 'rock') {
        drawSpike(f, obstacle.points, 'layers', 'rgba(70, 160, 120, 0.45)');
        drips(f, obstacle.points);
    }
}
