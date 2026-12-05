/**
 * Wind currents of every biome. Air (grotto, cavern) and gusts (forest): streaks drifting up
 * or down, stronger in the middle; water curtains (waterfalls): a band of falling water with
 * streaks and foam; spray: droplets rising from the pools; heat (ember depths): wavy shimmer
 * rising; cold draughts (ice cave): snowflakes drifting. Reduced motion: still marks pointing
 * the way (chevrons, still streaks).
 */
import { corridorAt, unit, windCellsAround, windIn } from '../logic/cave';
import { TAU } from './common';
export function drawWind(f) {
    const { view } = f;
    for (const cell of windCellsAround(f.left + f.visible / 2, f.visible / 2 + 16)) {
        const wind = windIn(view.seed, cell, view.speed, view.world);
        if (!wind || wind.x > f.left + f.visible || wind.x + wind.length < f.left)
            continue;
        f.ctx.save();
        if (wind.kind === 'water')
            drawCurtain(f, wind, cell);
        else
            drawStreaks(f, wind, cell);
        f.ctx.restore();
    }
}
const STYLE = {
    air: { up: 'rgb(190, 235, 255)', down: 'rgb(200, 210, 255)', count: 26 },
    gust: { up: 'rgb(200, 255, 215)', down: 'rgb(190, 230, 205)', count: 22 },
    spray: { up: 'rgb(220, 255, 250)', down: 'rgb(220, 255, 250)', count: 30 },
    heat: { up: 'rgb(255, 170, 90)', down: 'rgb(255, 170, 90)', count: 20 },
    draught: { up: 'rgb(235, 248, 255)', down: 'rgb(235, 248, 255)', count: 26 },
};
function drawStreaks(f, wind, cell) {
    const { ctx, u, view } = f;
    const dir = Math.sign(wind.strength);
    const strength = Math.min(1, Math.abs(wind.strength) / 6);
    const style = STYLE[wind.kind];
    ctx.lineCap = 'round';
    ctx.strokeStyle = dir < 0 ? style.up : style.down;
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = Math.max(1, 0.035 * u);
    for (let i = 0; i < style.count; i++) {
        const t = unit(view.seed, 300 + cell, i);
        const wx = wind.x + t * wind.length;
        const envelope = Math.sin(Math.PI * t);
        const { top, bottom } = corridorAt(view.seed, wx, view.speed, view.world);
        const span = bottom - top;
        const base = unit(view.seed, 340 + cell, i) * span;
        const travel = view.motion ? view.time * (1.4 + strength * 2.2) : 0;
        const wy = top + ((((base + dir * travel) % span) + span) % span);
        const len = (0.35 + strength * 0.45) * envelope;
        const x = f.toX(wx);
        const y = f.toY(wy);
        ctx.globalAlpha = 0.18 + 0.32 * envelope;
        if (wind.kind === 'spray' || wind.kind === 'draught') {
            // Droplets rising from the pools; snowflakes drifting with the draught.
            const drift = view.motion ? Math.sin(view.time * 1.7 + i) * 0.12 * u : 0;
            const r = (wind.kind === 'spray' ? 0.03 : 0.045) * u * (0.6 + envelope * 0.6);
            if (!view.motion && i % 3 !== 0)
                continue;
            ctx.beginPath();
            ctx.arc(x + drift, y, Math.max(0.8, r), 0, TAU);
            ctx.fill();
            continue;
        }
        if (wind.kind === 'heat') {
            // Wavy shimmer rising.
            const phase = view.motion ? view.time * 4 + i : i;
            ctx.beginPath();
            ctx.moveTo(x, y);
            for (let k = 1; k <= 4; k++) {
                ctx.lineTo(x + Math.sin(phase + k * 1.4) * 0.06 * u, y - (len * u * k) / 4);
            }
            ctx.stroke();
            continue;
        }
        if (view.motion) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.quadraticCurveTo(x + 0.08 * u, y - dir * len * 0.5 * u, x, y - dir * len * u);
            ctx.stroke();
        }
        else if (i % 3 === 0) {
            const s = 0.12 * u;
            ctx.beginPath();
            ctx.moveTo(x - s, y + dir * s * 0.5);
            ctx.lineTo(x, y - dir * s * 0.5);
            ctx.lineTo(x + s, y + dir * s * 0.5);
            ctx.stroke();
        }
    }
}
/** A water curtain: a translucent band from the ceiling to the floor, falling streaks and foam. */
function drawCurtain(f, wind, cell) {
    const { ctx, u, view } = f;
    const step = 0.2;
    const left = [];
    const right = [];
    for (let wx = wind.x; wx <= wind.x + wind.length + 1e-6; wx += step) {
        const { top, bottom } = corridorAt(view.seed, wx, view.speed, view.world);
        left.push({ x: f.toX(wx), y: f.toY(top - 0.3) });
        right.push({ x: f.toX(wx), y: f.toY(bottom + 0.2) });
    }
    // The band, densest in the middle (where it pushes hardest).
    const x0 = f.toX(wind.x);
    const x1 = f.toX(wind.x + wind.length);
    const g = ctx.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, 'rgba(190, 250, 245, 0)');
    g.addColorStop(0.5, 'rgba(190, 250, 245, 0.28)');
    g.addColorStop(1, 'rgba(190, 250, 245, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    left.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
    for (let i = right.length - 1; i >= 0; i--)
        ctx.lineTo(right[i].x, right[i].y);
    ctx.closePath();
    ctx.fill();
    // Falling streaks (still lines with reduced motion).
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgb(235, 255, 252)';
    ctx.lineWidth = Math.max(1, 0.04 * u);
    for (let i = 0; i < 18; i++) {
        const t = unit(view.seed, 360 + cell, i);
        const wx = wind.x + t * wind.length;
        const { top, bottom } = corridorAt(view.seed, wx, view.speed, view.world);
        const span = bottom - top;
        const fall = view.motion ? view.time * (6 + unit(view.seed, 380 + cell, i) * 3) : 0;
        const wy = top + ((unit(view.seed, 400 + cell, i) * span + fall) % span);
        const len = 0.6 + unit(view.seed, 420 + cell, i) * 0.8;
        ctx.globalAlpha = 0.25 + 0.45 * Math.sin(Math.PI * t);
        ctx.beginPath();
        ctx.moveTo(f.toX(wx), f.toY(wy));
        ctx.lineTo(f.toX(wx), f.toY(Math.min(bottom, wy + len)));
        ctx.stroke();
    }
    // Foam where it hits the floor.
    ctx.globalAlpha = 0.7;
    ctx.fillStyle = 'rgb(235, 255, 252)';
    for (let i = 0; i < 7; i++) {
        const wx = wind.x + (i + 0.5) * (wind.length / 7);
        const { bottom } = corridorAt(view.seed, wx, view.speed, view.world);
        const bob = view.motion ? Math.sin(view.time * 6 + i * 2) * 0.04 : 0;
        ctx.beginPath();
        ctx.arc(f.toX(wx), f.toY(bottom - 0.05 + bob), (0.1 + (i % 3) * 0.04) * u, 0, TAU);
        ctx.fill();
    }
}
