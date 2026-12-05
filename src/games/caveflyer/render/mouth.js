/**
 * Cave mouths: where the grotto opens to the night forest (or the forest dives back into a
 * cave), ivy and long roots hang from the edge of the rising ceiling, swaying a little, and the
 * moonlight falls in.
 */
import { caveAt, isOpen, openness, unit } from '../logic/cave';
import { glow, items } from './common';
const D_IVY = 171;
export function drawMouths(f) {
    const { ctx, u, view } = f;
    if (view.world === 1)
        return;
    ctx.lineCap = 'round';
    for (const i of items(f.left, f.visible, 0.32)) {
        const r = (k) => unit(view.seed, D_IVY + k * 3, i);
        const wx = i * 0.32 + r(0) * 0.15;
        const open = openness(view.seed, wx, view.speed, view.world);
        // Only along the edge of a mouth: the ceiling is rising but still there.
        if (open <= 0.02 || open >= 0.95)
            continue;
        const { top } = caveAt(view.seed, wx, view.speed, view.world);
        if (isOpen(top) || r(1) < 0.35)
            continue;
        const len = (0.4 + r(2) * 1.1) * (1 - open);
        const sway = view.motion ? Math.sin(view.time * 0.9 + i * 0.7) * 0.06 : 0;
        const x0 = f.toX(wx);
        const y0 = f.toY(top - 0.05);
        const x1 = f.toX(wx + sway);
        const y1 = f.toY(top + len);
        ctx.strokeStyle = '#0f2a1d';
        ctx.lineWidth = Math.max(1, 0.045 * u);
        ctx.beginPath();
        ctx.moveTo(x0, y0);
        ctx.quadraticCurveTo(f.toX(wx + 0.1), f.toY(top + len * 0.5), x1, y1);
        ctx.stroke();
        // Leaves along the strand.
        ctx.fillStyle = '#1c4a33';
        for (let k = 1; k <= 3; k++) {
            const t = k / 4;
            ctx.beginPath();
            ctx.ellipse(x0 + (x1 - x0) * t + (k % 2 ? 1 : -1) * 0.05 * u, y0 + (y1 - y0) * t, 0.07 * u, 0.035 * u, k % 2 ? 0.5 : -0.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    // Moonlight falling into the mouth.
    const centre = f.left + f.visible / 2;
    const open = openness(view.seed, centre, view.speed, view.world);
    if (open > 0.05 && open < 0.95) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        glow(ctx, f.toX(centre), f.toY(1), 3 * u, `rgba(200, 230, 255, ${(0.12 * Math.sin(Math.PI * open)).toFixed(3)})`);
        ctx.restore();
    }
}
