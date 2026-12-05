/**
 * The great cavern: a huge, dark violet hall. Far away crystal walls glimmer (parallax 0.12),
 * wide light shafts fall from high cracks, giant columns stand in the haze (parallax 0.4) and
 * mist lies on the floor. On the walls small glowing crystals; the hazards are stalactites,
 * stalagmites and pillars – a stalactite and a stalagmite almost meeting, with a gap to fly
 * through, crystals glowing at their tips.
 */
import { caveAt, HEIGHT, isOpen, unit } from '../logic/cave';
import { alpha, drawMotes, drawSpike, glow, items } from './common';
export const CAVERN = {
    wall: '#0b0716',
    stone: '#1c1433',
    stoneEdge: '#251a40',
    ink: '#06040c',
    rim: 'rgba(215, 190, 255, 0.85)',
    rimSoft: 'rgba(180, 140, 255, 0.25)',
    hazard: '#0a0714',
    hazardHalo: 'rgba(200, 170, 255, 0.3)',
    hazardRim: 'rgba(238, 225, 255, 0.95)',
    hazardLine: 'rgba(170, 140, 220, 0.35)',
    mote: 'rgba(230, 215, 255, 0.5)',
    front: '#05030a',
};
const CRYSTALS = ['196, 170, 255', '143, 243, 255', '255, 184, 230'];
const D_FAR = 121;
const D_SHAFT = 122;
const D_COLUMN = 123;
const D_CRYSTAL = 124;
export function cavernBack(f) {
    drawCrystalWalls(f);
    drawShafts(f);
    drawColumns(f);
    drawMist(f);
    drawMotes(f, 0.6, 0.035);
}
/** Faint crystal clusters on the far walls, glimmering. */
function drawCrystalWalls({ ctx, view, u, oy, left, visible, fade }) {
    const offset = left * 0.12;
    const bandBottom = oy + HEIGHT * u;
    for (const i of items(offset, visible, 3.4)) {
        const r = (k) => unit(view.seed, D_FAR + k * 7, i);
        const x = (i * 3.4 - offset + r(0) * 2) * u;
        const fromTop = r(1) < 0.5;
        const hue = CRYSTALS[Math.floor(r(2) * CRYSTALS.length)];
        const base = fromTop ? oy + r(3) * 1.5 * u : bandBottom - r(3) * 1.5 * u;
        const dir = fromTop ? 1 : -1;
        ctx.globalAlpha = 0.22 * fade;
        ctx.fillStyle = `rgb(${hue})`;
        for (let k = 0; k < 3; k++) {
            const w = (0.25 + r(4 + k) * 0.3) * u;
            const h = (1 + r(7 + k) * 2.2) * u;
            const cx = x + (k - 1) * w * 1.3;
            const lean = (k - 1) * 0.25 * u;
            ctx.beginPath();
            ctx.moveTo(cx - w / 2, base - dir * u);
            ctx.lineTo(cx - w / 2, base);
            ctx.lineTo(cx + lean, base + dir * h);
            ctx.lineTo(cx + w / 2, base);
            ctx.lineTo(cx + w / 2, base - dir * u);
            ctx.fill();
        }
        const twinkle = view.motion ? 0.6 + 0.4 * Math.sin(view.time * 1.1 + i * 2.3) : 1;
        ctx.globalAlpha = fade;
        glow(ctx, x, base + dir * 1.2 * u, 1.4 * u, `rgba(${hue}, ${alpha(0.16 * twinkle)})`);
    }
    ctx.globalAlpha = 1;
}
/** Wide, pale violet shafts of light from high cracks. */
function drawShafts({ ctx, view, u, oy, left, visible, fade }) {
    const offset = left * 0.25;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const i of items(offset, visible, 12)) {
        if (unit(view.seed, D_SHAFT, i) < 0.45)
            continue;
        const x = (i * 12 - offset + unit(view.seed, D_SHAFT + 1, i) * 5) * u;
        const w = (1.2 + unit(view.seed, D_SHAFT + 2, i) * 1.2) * u;
        const breathe = (view.motion ? 0.75 + 0.25 * Math.sin(view.time * 0.4 + i) : 1) * fade;
        const g = ctx.createLinearGradient(0, 0, 0, oy + HEIGHT * u);
        g.addColorStop(0, `rgba(215, 195, 255, ${(0.12 * breathe).toFixed(3)})`);
        g.addColorStop(1, 'rgba(215, 195, 255, 0)');
        ctx.fillStyle = g;
        const slant = -1.6 * u;
        ctx.beginPath();
        ctx.moveTo(x - w * 0.3, 0);
        ctx.lineTo(x + w * 0.3, 0);
        ctx.lineTo(x + w + slant, oy + HEIGHT * u);
        ctx.lineTo(x - w + slant, oy + HEIGHT * u);
        ctx.closePath();
        ctx.fill();
    }
    ctx.restore();
}
/** Giant columns from floor to ceiling in the haze, some broken off. */
function drawColumns({ ctx, view, u, oy, left, visible, fade }) {
    const offset = left * 0.4;
    const bandBottom = oy + HEIGHT * u;
    ctx.fillStyle = '#1f1638';
    ctx.globalAlpha = 0.5 * fade;
    for (const i of items(offset, visible, 7)) {
        const r = (k) => unit(view.seed, D_COLUMN + k * 5, i);
        if (r(0) < 0.35)
            continue;
        const x = (i * 7 - offset + r(1) * 3) * u;
        const w = (0.5 + r(2) * 0.5) * u;
        const broken = r(3) < 0.4;
        // Upper half: a stalactite; lower half: a stalagmite; whole: a column with a waist.
        const waist = oy + (4 + r(4) * 2) * u;
        ctx.beginPath();
        ctx.moveTo(x - w * 1.3, 0);
        ctx.quadraticCurveTo(x - w * 0.9, oy + 2 * u, x - w * 0.35, waist - (broken ? 1.2 * u : 0));
        ctx.lineTo(x + w * 0.35, waist - (broken ? 1.2 * u : 0));
        ctx.quadraticCurveTo(x + w * 0.9, oy + 2 * u, x + w * 1.3, 0);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - w * 1.5, view.height);
        ctx.lineTo(x - w * 1.5, bandBottom);
        ctx.quadraticCurveTo(x - w, bandBottom - 2 * u, x - w * 0.35, waist + (broken ? 1.2 * u : 0));
        ctx.lineTo(x + w * 0.35, waist + (broken ? 1.2 * u : 0));
        ctx.quadraticCurveTo(x + w, bandBottom - 2 * u, x + w * 1.5, bandBottom);
        ctx.lineTo(x + w * 1.5, view.height);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
}
/** Mist lying on the floor of the hall. */
function drawMist({ ctx, view, u, oy, fade }) {
    const drift = view.motion ? Math.sin(view.time * 0.12) * 0.4 : 0;
    const y = oy + (8.4 + drift) * u;
    const g = ctx.createLinearGradient(0, y - 2 * u, 0, view.height);
    g.addColorStop(0, 'rgba(190, 170, 240, 0)');
    g.addColorStop(0.5, `rgba(190, 170, 240, ${(0.1 * fade).toFixed(3)})`);
    g.addColorStop(1, `rgba(190, 170, 240, ${(0.05 * fade).toFixed(3)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, y - 2 * u, view.width, view.height - y + 2 * u);
}
/** Small glowing crystals on the floor and the ceiling. */
export function cavernSurface(f, weight) {
    const { ctx, u, view } = f;
    const spacing = 1.3;
    for (const i of items(f.left, f.visible, spacing)) {
        const r = (k) => unit(view.seed, D_CRYSTAL + k * 3, i);
        if (r(0) < 0.45)
            continue;
        const wx = i * spacing + r(1) * 0.6;
        const w = weight(wx);
        if (w <= 0)
            continue;
        const { top, bottom } = caveAt(view.seed, wx, view.speed, view.world);
        const onCeiling = r(2) < 0.4;
        if (onCeiling && isOpen(top))
            continue;
        const hue = CRYSTALS[Math.floor(r(3) * CRYSTALS.length)];
        const x = f.toX(wx);
        const y = f.toY(onCeiling ? top - 0.03 : bottom + 0.03);
        const dir = onCeiling ? 1 : -1;
        const s = (0.08 + r(4) * 0.08) * u;
        const pulse = view.motion ? 0.75 + 0.25 * Math.sin(view.time * 1.4 + i) : 1;
        ctx.globalAlpha = w;
        glow(ctx, x, y + dir * s * 1.4, s * 3.4, `rgba(${hue}, ${alpha(0.42 * pulse)})`);
        f.lights.push({ x, y: y + dir * s * 1.4, r: s * 4, color: `rgba(${hue}, 0.5)`, core: s * 0.4, coreColor: `rgb(${hue})` });
        ctx.fillStyle = `rgb(${hue})`;
        ctx.strokeStyle = f.pal.ink;
        ctx.lineWidth = Math.max(1, 0.03 * u);
        for (const [dx, k] of [[-0.6, 0.7], [0, 1], [0.55, 0.8]]) {
            ctx.beginPath();
            ctx.moveTo(x + dx * s - s * 0.35, y);
            ctx.lineTo(x + dx * s + dx * s * 0.3, y + dir * s * 2.4 * k);
            ctx.lineTo(x + dx * s + s * 0.35, y);
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
    }
    ctx.globalAlpha = 1;
}
/** A crystal glowing just inside a spike's tip (`dir`: 1 for a tip pointing up, -1 down). */
function tipCrystal(f, tip, dir) {
    const { ctx, u, view, toX, toY } = f;
    const pulse = view.motion ? 0.75 + 0.25 * Math.sin(view.time * 2 + tip.x) : 1;
    const cx = toX(tip.x);
    const cy = toY(tip.y + dir * 0.42);
    glow(ctx, cx, cy, 0.5 * u, `rgba(200, 175, 255, ${alpha(0.5 * pulse)})`);
    f.lights.push({ x: cx, y: cy, r: 0.7 * u, color: 'rgba(200, 175, 255, 0.55)', core: 0.06 * u, coreColor: '#e3d6ff' });
    ctx.fillStyle = '#e3d6ff';
    ctx.strokeStyle = f.pal.ink;
    ctx.lineWidth = Math.max(1, 0.03 * u);
    ctx.beginPath();
    ctx.moveTo(cx, cy - 0.15 * u);
    ctx.lineTo(cx + 0.075 * u, cy);
    ctx.lineTo(cx, cy + 0.15 * u);
    ctx.lineTo(cx - 0.075 * u, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
}
export function cavernObstacle(f, obstacle) {
    if (obstacle.kind === 'pillar') {
        drawSpike(f, obstacle.upper, 'layers');
        drawSpike(f, obstacle.lower, 'layers');
        tipCrystal(f, obstacle.upper[2], -1);
        tipCrystal(f, obstacle.lower[2], 1);
        // A faint glimmer in the gap shows the way through.
        const { ctx, u, toX, toY, view } = f;
        const gx = toX((obstacle.upper[2].x + obstacle.lower[2].x) / 2);
        const gy = toY((obstacle.upper[2].y + obstacle.lower[2].y) / 2);
        const pulse = view.motion ? 0.7 + 0.3 * Math.sin(view.time * 2.4) : 1;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        glow(ctx, gx, gy, 0.8 * u, `rgba(215, 195, 255, ${alpha(0.18 * pulse)})`);
        ctx.restore();
    }
    else if (obstacle.kind === 'root') {
        drawSpike(f, obstacle.points, 'layers');
        tipCrystal(f, obstacle.points[2], -1);
    }
    else if (obstacle.kind === 'rock') {
        drawSpike(f, obstacle.points, 'layers');
        tipCrystal(f, obstacle.points[2], 1);
    }
}
