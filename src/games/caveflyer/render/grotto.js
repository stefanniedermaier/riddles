/**
 * The firefly grotto: a friendly, hand-inked underground world in deep blues. Layers, back to
 * front: pale, misty pillars and stalactites far away (parallax 0.15), slanted light shafts,
 * silhouettes of giant mushrooms and hanging vines with glowing bulbs (parallax 0.45), a
 * drifting fog band and floating motes; on the walls thin vines, grass and small glowing
 * mushrooms; hazards are thorny brambles, crystal-capped stalagmites, silk webs and spiders.
 */
import { caveAt, HEIGHT, isOpen, spiderY, unit } from '../logic/cave';
import { alpha, drawHazardBody, drawHazardEdge, drawMotes, glow, hazardPath, items, TAU } from './common';
export const GROTTO = {
    wall: '#050b13',
    stone: '#0f1f31',
    stoneEdge: '#14283d',
    ink: '#04090f',
    rim: 'rgba(170, 225, 255, 0.85)',
    rimSoft: 'rgba(120, 200, 255, 0.25)',
    hazard: '#060c14',
    hazardHalo: 'rgba(150, 215, 255, 0.3)',
    hazardRim: 'rgba(205, 240, 255, 0.95)',
    hazardLine: 'rgba(120, 170, 210, 0.35)',
    mote: 'rgba(200, 235, 255, 0.55)',
    front: '#03070c',
};
const C = {
    far: '#1e3a55',
    shaft: '200, 230, 255',
    mid: '#142b44',
    midEdge: 'rgba(150, 210, 245, 0.22)',
    bulb: '#8ff3ff',
    bulbWarm: '#ffd98a',
    fog: '120, 170, 210',
    grass: '#0c1c2c',
    grassTip: '#5f9fc4',
    glowCap: '#9af7ff',
    glowCapPink: '#ffb8e6',
    vine: '#0d1d2e',
    crystal: '#a8f2ff',
    web: 'rgba(225, 240, 255, 0.85)',
    dew: '#ffffff',
    eye: '#f6f9ff',
    pupil: '#0a0f1c',
};
/** Glow colours of the giant mushrooms (r, g, b). */
const MID_GLOWS = ['143, 243, 255', '196, 170, 255', '255, 184, 230', '160, 255, 200'];
// Decoration channels (different from the cave's own).
const D_FAR = 101;
const D_SHAFT = 103;
const D_MID = 104;
const D_GRASS = 107;
const D_CAP = 108;
const D_VINE = 109;
/** The background layers. */
export function grottoBack(f) {
    drawFar(f);
    drawShafts(f);
    drawMid(f);
    drawFog(f);
    drawMotes(f, 0.7, 0.04);
}
/** Decoration on the walls, faded by `weight` (0 … 1) where the grotto blends into another biome. */
export function grottoSurface(f, weight) {
    drawVines(f, weight);
    drawFloorLife(f, weight);
}
/** The grotto's hazards. */
export function grottoObstacle(f, obstacle) {
    if (obstacle.kind === 'web')
        drawWeb(f, obstacle);
    else if (obstacle.kind === 'spider')
        drawSpider(f, obstacle);
    else if (obstacle.kind === 'root')
        drawBramble(f, obstacle.points);
    else if (obstacle.kind === 'rock')
        drawStalagmite(f, obstacle.points);
}
/** Misty pillars and stalactites far away, lighter towards the bottom (fog). */
function drawFar({ ctx, view, u, oy, left, visible, fade }) {
    const offset = left * 0.15;
    const bandBottom = oy + HEIGHT * u;
    // Faint and without an outline: they only hint at depth and must never look like the
    // obstacles (which are dark with a bright contour).
    ctx.fillStyle = C.far;
    ctx.globalAlpha = 0.4 * fade;
    for (const i of items(offset, visible, 2.2)) {
        const r = unit(view.seed, D_FAR, i);
        const x = (i * 2.2 - offset + r) * u;
        const w = (0.35 + unit(view.seed, D_FAR + 1, i) * 0.55) * u;
        if (r < 0.55) {
            // A stalactite from the top.
            const len = (1.5 + unit(view.seed, D_FAR + 2, i) * 3.2) * u;
            ctx.beginPath();
            ctx.moveTo(x - w, 0);
            ctx.lineTo(x - w, oy);
            ctx.bezierCurveTo(x - w * 0.8, oy + len * 0.55, x - w * 0.15, oy + len * 0.85, x, oy + len);
            ctx.bezierCurveTo(x + w * 0.15, oy + len * 0.85, x + w * 0.8, oy + len * 0.55, x + w, oy);
            ctx.lineTo(x + w, 0);
            ctx.fill();
        }
        else {
            // A pillar or mound from the bottom.
            const h = (1.2 + unit(view.seed, D_FAR + 3, i) * 3.4) * u;
            ctx.beginPath();
            ctx.moveTo(x - w * 1.4, view.height);
            ctx.lineTo(x - w * 1.4, bandBottom);
            ctx.bezierCurveTo(x - w * 1.1, bandBottom - h * 0.7, x - w * 0.4, bandBottom - h, x, bandBottom - h);
            ctx.bezierCurveTo(x + w * 0.4, bandBottom - h, x + w * 1.1, bandBottom - h * 0.7, x + w * 1.4, bandBottom);
            ctx.lineTo(x + w * 1.4, view.height);
            ctx.fill();
        }
    }
    ctx.globalAlpha = 1;
}
/** Slanted light shafts from cracks in the ceiling (parallax 0.3), slowly breathing. */
function drawShafts({ ctx, view, u, oy, left, visible, fade }) {
    const offset = left * 0.3;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (const i of items(offset, visible, 9)) {
        if (unit(view.seed, D_SHAFT, i) < 0.4)
            continue;
        const x = (i * 9 - offset + unit(view.seed, D_SHAFT + 1, i) * 4) * u;
        const w = (0.6 + unit(view.seed, D_SHAFT + 2, i) * 0.9) * u;
        const breathe = (view.motion ? 0.75 + 0.25 * Math.sin(view.time * 0.5 + i * 1.7) : 1) * fade;
        const g = ctx.createLinearGradient(0, oy, 0, oy + HEIGHT * u);
        g.addColorStop(0, `rgba(${C.shaft}, ${(0.14 * breathe).toFixed(3)})`);
        g.addColorStop(1, `rgba(${C.shaft}, 0)`);
        ctx.fillStyle = g;
        const slant = 2.4 * u;
        ctx.beginPath();
        ctx.moveTo(x - w * 0.4, oy);
        ctx.lineTo(x + w * 0.4, oy);
        ctx.lineTo(x + w + slant, oy + HEIGHT * u);
        ctx.lineTo(x - w + slant, oy + HEIGHT * u);
        ctx.closePath();
        ctx.fill();
    }
    ctx.restore();
}
/** Giant mushrooms and hanging vines with glowing bulbs (parallax 0.45). */
function drawMid(f) {
    // Hazy, so they read as far away and are never taken for obstacles.
    f.ctx.globalAlpha = 0.4 * f.fade;
    drawMidItems(f);
    f.ctx.globalAlpha = 1;
}
function drawMidItems({ ctx, view, u, oy, left, visible }) {
    const offset = left * 0.45;
    const bandBottom = oy + HEIGHT * u;
    ctx.lineWidth = Math.max(1, 0.05 * u);
    for (const i of items(offset, visible, 3.1)) {
        const r = unit(view.seed, D_MID, i);
        const x = (i * 3.1 - offset + unit(view.seed, D_MID + 1, i) * 1.5) * u;
        if (r < 0.45) {
            // A giant mushroom: stem and cap, glowing dots under the cap.
            const h = (3 + unit(view.seed, D_MID + 2, i) * 3) * u;
            const capW = (0.7 + unit(view.seed, D_MID + 3, i) * 0.8) * u;
            const hue = MID_GLOWS[Math.floor(unit(view.seed, D_MID + 7, i) * MID_GLOWS.length)];
            const lean = (unit(view.seed, D_MID + 4, i) - 0.5) * 0.6 * u;
            const capY = bandBottom - h;
            ctx.fillStyle = C.mid;
            ctx.strokeStyle = C.midEdge;
            ctx.beginPath();
            ctx.moveTo(x - 0.1 * u, view.height);
            ctx.lineTo(x - 0.1 * u, bandBottom);
            ctx.quadraticCurveTo(x - 0.08 * u + lean * 0.5, bandBottom - h * 0.5, x - 0.06 * u + lean, capY);
            ctx.lineTo(x + 0.06 * u + lean, capY);
            ctx.quadraticCurveTo(x + 0.12 * u + lean * 0.5, bandBottom - h * 0.5, x + 0.1 * u, bandBottom);
            ctx.lineTo(x + 0.1 * u, view.height);
            ctx.fill();
            ctx.beginPath();
            ctx.ellipse(x + lean, capY, capW, capW * 0.55, 0, Math.PI, 0);
            ctx.quadraticCurveTo(x + lean, capY + capW * 0.25, x + lean - capW, capY);
            ctx.fill();
            ctx.stroke();
            const pulse = view.motion ? 0.7 + 0.3 * Math.sin(view.time * 1.3 + i) : 1;
            for (const dx of [-0.55, 0, 0.55]) {
                const bx = x + lean + dx * capW;
                const by = capY + capW * 0.08;
                glow(ctx, bx, by, 0.32 * u, `rgba(${hue}, ${alpha(0.5 * pulse)})`);
                ctx.fillStyle = `rgb(${hue})`;
                ctx.beginPath();
                ctx.arc(bx, by, 0.045 * u, 0, TAU);
                ctx.fill();
            }
        }
        else if (r < 0.8) {
            // A hanging vine with a warm bulb.
            const len = (1.2 + unit(view.seed, D_MID + 5, i) * 2.6) * u;
            const sway = view.motion ? Math.sin(view.time * 0.8 + i) * 0.12 * u : 0;
            ctx.strokeStyle = C.mid;
            ctx.lineWidth = Math.max(1.5, 0.07 * u);
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, oy);
            ctx.quadraticCurveTo(x + 0.3 * u, oy + len * 0.5, x + sway, oy + len);
            ctx.stroke();
            const warm = unit(view.seed, D_MID + 6, i) < 0.5;
            glow(ctx, x + sway, oy + len, 0.45 * u, warm ? 'rgba(255, 217, 138, 0.45)' : 'rgba(143, 243, 255, 0.4)');
            ctx.fillStyle = warm ? C.bulbWarm : C.bulb;
            ctx.beginPath();
            ctx.ellipse(x + sway, oy + len + 0.06 * u, 0.07 * u, 0.1 * u, 0, 0, TAU);
            ctx.fill();
            ctx.lineWidth = Math.max(1, 0.05 * u);
        }
    }
}
/** A soft fog band drifting across the middle. */
function drawFog({ ctx, view, u, oy, fade }) {
    const drift = view.motion ? Math.sin(view.time * 0.15) * 0.8 : 0;
    const y = oy + (6.2 + drift) * u;
    const g = ctx.createLinearGradient(0, y - 1.6 * u, 0, y + 1.6 * u);
    g.addColorStop(0, `rgba(${C.fog}, 0)`);
    g.addColorStop(0.5, `rgba(${C.fog}, ${(0.07 * fade).toFixed(3)})`);
    g.addColorStop(1, `rgba(${C.fog}, 0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, y - 1.6 * u, view.width, 3.2 * u);
}
/** Thin vines and small bulbs hanging from the ceiling (decoration, thin and short). */
function drawVines(f, weight) {
    const { ctx, u, view } = f;
    const spacing = 0.9;
    for (const i of items(f.left, f.visible, spacing)) {
        const r = unit(view.seed, D_VINE, i);
        if (r < 0.5)
            continue;
        const wx = i * spacing;
        const w = weight(wx);
        if (w <= 0)
            continue;
        const { top } = caveAt(view.seed, wx, view.speed, view.world);
        if (isOpen(top))
            continue;
        ctx.globalAlpha = w;
        const len = 0.18 + r * 0.32;
        const sway = view.motion ? Math.sin(view.time * 1.4 + i) * 0.05 : 0;
        ctx.strokeStyle = C.vine;
        ctx.lineWidth = Math.max(1, 0.05 * u);
        ctx.beginPath();
        ctx.moveTo(f.toX(wx), f.toY(top - 0.05));
        ctx.quadraticCurveTo(f.toX(wx + 0.08 + sway), f.toY(top + len * 0.5), f.toX(wx + sway * 2), f.toY(top + len));
        ctx.stroke();
        if (r > 0.82) {
            const bx = f.toX(wx + sway * 2);
            const by = f.toY(top + len + 0.05);
            glow(ctx, bx, by, 0.22 * u, 'rgba(143, 243, 255, 0.5)');
            f.lights.push({ x: bx, y: by, r: 0.3 * u, color: 'rgba(143, 243, 255, 0.55)', core: 0.04 * u, coreColor: C.bulb });
            ctx.fillStyle = C.bulb;
            ctx.beginPath();
            ctx.arc(bx, by, 0.04 * u, 0, TAU);
            ctx.fill();
        }
    }
    ctx.globalAlpha = 1;
}
/** Grass blades with pale tips and small glowing mushrooms on the floor. */
function drawFloorLife(f, weight) {
    const { ctx, u, view } = f;
    const spacing = 0.4;
    // All blades in one path, all tips in another: two draw calls instead of hundreds.
    const blades = new Path2D();
    const tips = new Path2D();
    const tip = Math.max(0.8, 0.02 * u);
    for (const i of items(f.left, f.visible, spacing)) {
        const r = unit(view.seed, D_GRASS, i);
        if (r < 0.35)
            continue;
        const wx = i * spacing;
        if (weight(wx) < 0.5)
            continue;
        const { bottom } = caveAt(view.seed, wx, view.speed, view.world);
        const sway = view.motion ? Math.sin(view.time * 1.8 + i * 0.7) * 0.04 : 0;
        for (const dx of [-0.07, 0, 0.08]) {
            const h = 0.14 + r * 0.16 - Math.abs(dx);
            const tx = f.toX(wx + dx * 2 + sway);
            const ty = f.toY(bottom - h);
            blades.moveTo(f.toX(wx + dx), f.toY(bottom + 0.06));
            blades.quadraticCurveTo(f.toX(wx + dx * 1.2), f.toY(bottom - h * 0.6), tx, ty);
            tips.moveTo(tx + tip, ty);
            tips.arc(tx, ty, tip, 0, TAU);
        }
    }
    ctx.lineCap = 'round';
    ctx.strokeStyle = C.grass;
    ctx.lineWidth = Math.max(1.5, 0.06 * u);
    ctx.stroke(blades);
    ctx.fillStyle = C.grassTip;
    ctx.fill(tips);
    // Glowing mushrooms, small enough to stay out of the way.
    const capSpacing = 1.7;
    for (const i of items(f.left, f.visible, capSpacing)) {
        const r = unit(view.seed, D_CAP, i);
        if (r < 0.5)
            continue;
        const wx = i * capSpacing + r;
        const w = weight(wx);
        if (w <= 0)
            continue;
        ctx.globalAlpha = w;
        const { bottom } = caveAt(view.seed, wx, view.speed, view.world);
        const pink = unit(view.seed, D_CAP + 1, i) < 0.3;
        const x = f.toX(wx);
        const y = f.toY(bottom + 0.02);
        const s = (0.09 + r * 0.06) * u;
        const pulse = view.motion ? 0.75 + 0.25 * Math.sin(view.time * 1.6 + i) : 1;
        glow(ctx, x, y - s * 1.6, s * 3.2, pink ? `rgba(255, 184, 230, ${alpha(0.4 * pulse)})` : `rgba(154, 247, 255, ${alpha(0.4 * pulse)})`);
        f.lights.push({ x, y: y - s * 1.6, r: s * 4, color: pink ? 'rgba(255, 184, 230, 0.5)' : 'rgba(154, 247, 255, 0.5)', core: s * 0.5, coreColor: pink ? C.glowCapPink : C.glowCap });
        ctx.fillStyle = C.grass;
        ctx.fillRect(x - s * 0.18, y - s * 1.6, s * 0.36, s * 1.6);
        ctx.fillStyle = pink ? C.glowCapPink : C.glowCap;
        ctx.strokeStyle = f.pal.ink;
        ctx.lineWidth = Math.max(1, 0.03 * u);
        ctx.beginPath();
        ctx.ellipse(x, y - s * 1.6, s, s * 0.62, 0, Math.PI, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }
    ctx.globalAlpha = 1;
}
/** A thorny bramble hanging from the ceiling: thorns along both sides, twisted strands. */
function drawBramble(f, points) {
    const { ctx, u, toX, toY } = f;
    const [a, b, c] = points;
    const body = hazardPath(f, points);
    drawHazardBody(f, body);
    // Thorns: small hooks along both edges, pointing outwards and down.
    ctx.fillStyle = f.pal.hazard;
    ctx.strokeStyle = f.pal.hazardRim;
    ctx.lineWidth = Math.max(1, 0.03 * u);
    for (const [p, side] of [[a, -1], [b, 1]]) {
        for (const t of [0.3, 0.52, 0.74]) {
            const x = p.x + (c.x - p.x) * t;
            const y = p.y + (c.y - p.y) * t;
            const out = 0.2 * (1 - t * 0.4);
            ctx.beginPath();
            ctx.moveTo(toX(x), toY(y - 0.1));
            ctx.lineTo(toX(x + side * out), toY(y + 0.06));
            ctx.lineTo(toX(x), toY(y + 0.08));
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
        }
    }
    // Twisted strands inside.
    ctx.save();
    ctx.clip(body);
    ctx.strokeStyle = f.pal.hazardLine;
    ctx.lineWidth = Math.max(1, 0.035 * u);
    for (const k of [0.3, 0.7]) {
        ctx.beginPath();
        ctx.moveTo(toX(a.x + (b.x - a.x) * k), toY(a.y));
        ctx.quadraticCurveTo(toX(c.x + (k - 0.5) * 0.5), toY((a.y + c.y) / 2), toX(c.x), toY(c.y));
        ctx.stroke();
    }
    ctx.restore();
    drawHazardEdge(f, body);
}
/** A stalagmite growing from the floor: layer lines and a glowing crystal near its tip. */
function drawStalagmite(f, points) {
    const { ctx, u, toX, toY, view } = f;
    const [a, b, c] = points;
    const body = hazardPath(f, points);
    drawHazardBody(f, body);
    // Layer lines.
    ctx.save();
    ctx.clip(body);
    ctx.strokeStyle = f.pal.hazardLine;
    ctx.lineWidth = Math.max(1, 0.035 * u);
    for (const t of [0.3, 0.55, 0.78]) {
        const y = a.y + (c.y - a.y) * t;
        ctx.beginPath();
        ctx.moveTo(toX(a.x), toY(y + 0.08));
        ctx.quadraticCurveTo(toX(c.x), toY(y - 0.1), toX(b.x), toY(y + 0.05));
        ctx.stroke();
    }
    ctx.restore();
    drawHazardEdge(f, body);
    // The crystal near the tip.
    const pulse = view.motion ? 0.75 + 0.25 * Math.sin(view.time * 2 + c.x) : 1;
    const cx = toX(c.x + (b.x - a.x) * 0.02);
    const cy = toY(c.y + 0.42);
    glow(ctx, cx, cy, 0.5 * u, `rgba(168, 242, 255, ${alpha(0.5 * pulse)})`);
    f.lights.push({ x: cx, y: cy, r: 0.7 * u, color: 'rgba(168, 242, 255, 0.55)', core: 0.06 * u, coreColor: C.crystal });
    ctx.fillStyle = C.crystal;
    ctx.strokeStyle = f.pal.ink;
    ctx.lineWidth = Math.max(1, 0.03 * u);
    ctx.beginPath();
    ctx.moveTo(cx, cy - 0.15 * u);
    ctx.lineTo(cx + 0.075 * u, cy);
    ctx.lineTo(cx, cy + 0.1 * u);
    ctx.lineTo(cx - 0.075 * u, cy);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
}
/** Scratch arrays of `drawWeb` (screen positions of a web's corners). */
const webX = [];
const webY = [];
/** The rings of a web's spiral, as fractions of the way from the hub to the edge. */
const SPIRAL = [0.22, 0.4, 0.58, 0.76, 0.92];
/**
 * A spider web: an orb web with spokes from the hub and a sagging spiral, held by one to three
 * thin threads to the walls. The web itself is deadly – a pale halo behind it and a bright
 * edge, like the other hazards; the threads are just silk (they do not count).
 */
export function drawWeb(f, web) {
    const { ctx, u, toX, toY, view } = f;
    const sway = view.motion ? Math.sin(view.time * 1.1 + web.hub.x) * 0.025 * u : 0;
    const hx = toX(web.hub.x) + sway;
    const hy = toY(web.hub.y);
    // The web's corners on screen, in arrays reused from frame to frame.
    const n = web.points.length;
    const px = webX;
    const py = webY;
    for (let i = 0; i < n; i++) {
        px[i] = toX(web.points[i].x) + sway;
        py[i] = toY(web.points[i].y);
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    // Threads to the walls.
    ctx.strokeStyle = 'rgba(225, 240, 255, 0.7)';
    ctx.lineWidth = Math.max(1, 0.025 * u);
    ctx.beginPath();
    for (const thread of web.threads) {
        ctx.moveTo(toX(thread.from.x) + sway, toY(thread.from.y));
        ctx.lineTo(toX(thread.to.x), toY(thread.to.y));
    }
    ctx.stroke();
    // The web's area: halo and a faint veil.
    const outline = new Path2D();
    for (let i = 0; i < n; i++) {
        if (i === 0)
            outline.moveTo(px[i], py[i]);
        else
            outline.lineTo(px[i], py[i]);
    }
    outline.closePath();
    ctx.strokeStyle = f.pal.hazardHalo;
    ctx.lineWidth = 0.3 * u;
    ctx.stroke(outline);
    ctx.fillStyle = 'rgba(205, 230, 255, 0.1)';
    ctx.fill(outline);
    // Spokes (to the corners and to the middle of each edge) and the sagging spiral.
    const silk = new Path2D();
    for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        silk.moveTo(hx, hy);
        silk.lineTo(px[i], py[i]);
        silk.moveTo(hx, hy);
        silk.lineTo((px[i] + px[j]) / 2, (py[i] + py[j]) / 2);
    }
    for (const k of SPIRAL) {
        // A ring of the spiral: the corners pulled towards the hub by `k`.
        for (let i = 0; i < n; i++) {
            const j = (i + 1) % n;
            const ax = hx + (px[i] - hx) * k;
            const ay = hy + (py[i] - hy) * k;
            const bx = hx + (px[j] - hx) * k;
            const by = hy + (py[j] - hy) * k;
            const mx = (ax + bx) / 2;
            const my = (ay + by) / 2;
            if (i === 0)
                silk.moveTo(ax, ay);
            // Each strand sags a little towards the hub.
            silk.quadraticCurveTo(mx + (hx - mx) * 0.14, my + (hy - my) * 0.14, bx, by);
        }
    }
    ctx.strokeStyle = C.web;
    ctx.lineWidth = Math.max(1, 0.026 * u);
    ctx.stroke(silk);
    // The deadly edge: ink and a bright contour all round.
    ctx.strokeStyle = f.pal.ink;
    ctx.lineWidth = Math.max(1.5, 0.08 * u);
    ctx.stroke(outline);
    ctx.strokeStyle = f.pal.hazardRim;
    ctx.lineWidth = Math.max(1.2, 0.04 * u);
    ctx.stroke(outline);
    f.hazards.push(outline);
    // Dew drops along the spiral.
    ctx.fillStyle = C.dew;
    for (let i = 0; i < n; i++) {
        const k = 0.4 + ((i * 3) % 5) * 0.12;
        const twinkle = view.motion ? 0.45 + 0.55 * Math.abs(Math.sin(view.time * 2.5 + i * 1.9)) : 0.9;
        ctx.globalAlpha = twinkle;
        ctx.beginPath();
        ctx.arc(hx + (px[i] - hx) * k, hy + (py[i] - hy) * k, Math.max(1, 0.035 * u), 0, TAU);
        ctx.fill();
    }
    ctx.globalAlpha = 1;
}
/**
 * A spider on its silk thread from the ceiling: a round body with the hazards' halo, ink
 * outline and bright contour, eight wiggling legs and big friendly eyes.
 */
function drawSpider(f, spider) {
    const { ctx, u, toX, toY, view } = f;
    const x = toX(spider.x);
    const y = toY(spiderY(spider, view.x));
    // Drawn a little larger than its hitbox (legs and eyes are soft edges).
    const r = spider.r * u * 1.15;
    const { top } = caveAt(view.seed, spider.x, view.speed, view.world);
    // The thread (not part of the hitbox: it is only silk).
    ctx.strokeStyle = 'rgba(225, 240, 255, 0.75)';
    ctx.lineWidth = Math.max(1, 0.025 * u);
    ctx.beginPath();
    ctx.moveTo(x, toY(top - 0.3));
    ctx.lineTo(x, y - r);
    ctx.stroke();
    // Legs: four a side, bending, wiggling a little – dark with a pale edge, so they show.
    const wiggle = view.motion ? Math.sin(view.time * 9 + spider.x) * 0.12 : 0;
    const legs = new Path2D();
    for (const side of [-1, 1]) {
        for (let i = 0; i < 4; i++) {
            const a = (-0.55 + i * 0.38 + (i % 2 ? wiggle : -wiggle)) * Math.PI;
            const knee = { x: x + side * Math.cos(a) * r * 1.6, y: y + Math.sin(a) * r * 1.1 - r * 0.6 };
            const foot = { x: x + side * Math.cos(a) * r * 2.3, y: y + Math.sin(a) * r * 1.2 + r * 0.6 };
            legs.moveTo(x + side * r * 0.5, y);
            legs.quadraticCurveTo(knee.x, knee.y, foot.x, foot.y);
        }
    }
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = f.pal.hazardRim;
    ctx.lineWidth = Math.max(2.5, 0.12 * u);
    ctx.stroke(legs);
    ctx.strokeStyle = f.pal.hazard;
    ctx.lineWidth = Math.max(1.5, 0.065 * u);
    ctx.stroke(legs);
    // Body: halo, dark fill, ink and bright contour.
    ctx.strokeStyle = f.pal.hazardHalo;
    ctx.lineWidth = 0.32 * u;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.stroke();
    ctx.fillStyle = f.pal.hazard;
    ctx.fill();
    ctx.strokeStyle = f.pal.ink;
    ctx.lineWidth = 0.12 * u;
    ctx.stroke();
    ctx.strokeStyle = f.pal.hazardRim;
    ctx.lineWidth = Math.max(1.2, 0.045 * u);
    ctx.stroke();
    const outline = new Path2D();
    outline.arc(x, y, r, 0, TAU);
    f.hazards.push(outline);
    // A pale marking on the back.
    ctx.fillStyle = 'rgba(160, 120, 255, 0.55)';
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.55);
    ctx.lineTo(x + r * 0.22, y - r * 0.2);
    ctx.lineTo(x, y + r * 0.05);
    ctx.lineTo(x - r * 0.22, y - r * 0.2);
    ctx.closePath();
    ctx.fill();
    // Eyes: two big ones, looking at the firefly, and two small ones.
    const look = Math.max(-1, Math.min(1, (view.y - spiderY(spider, view.x)) / 2)) * 0.03 * u;
    for (const ex of [-0.32, 0.32]) {
        ctx.fillStyle = C.eye;
        ctx.beginPath();
        ctx.ellipse(x + ex * r, y + r * 0.3, r * 0.24, r * 0.3, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = C.pupil;
        ctx.beginPath();
        ctx.arc(x + ex * r - 0.03 * u, y + r * 0.34 + look, r * 0.13, 0, TAU);
        ctx.fill();
        f.lights.push({ x: x + ex * r, y: y + r * 0.3, r: 0.22 * u, color: 'rgba(200, 160, 255, 0.5)', core: r * 0.1, coreColor: '#e9dcff' });
    }
    ctx.fillStyle = C.eye;
    for (const ex of [-0.12, 0.12]) {
        ctx.beginPath();
        ctx.arc(x + ex * r, y + r * 0.02, r * 0.08, 0, TAU);
        ctx.fill();
    }
}
