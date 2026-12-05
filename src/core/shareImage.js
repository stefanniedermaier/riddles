/**
 * Renders the image that is shared with a result ("Share result" in the win dialog):
 * a 1080 × 1080 card in the game's look (`core/resultThemes.ts`) – the game's colour or
 * scene with its motif, the medal on rays at the top, the title, a panel with the game logo,
 * name, difficulty and the result, an optional "personal best" badge and the app's address.
 *
 * With `records` (sharing the personal records) the panel is taller and lists one row per
 * difficulty or mode – label on the left, best time / high score on the right.
 *
 * Drawn on a canvas, so it works offline and needs no server. The game logo is an inline
 * SVG from the page (see {@link svgToImage}); the motif and the horizon are the theme's SVGs.
 */
import { icons } from '@/components/icons';
const SIZE = 1080;
/** Relative luminance of a `#rrggbb` colour (canvas normalises fill styles to that form). */
function luminance(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex))
        return 0;
    const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/**
 * Copies the definitions an svg references but does not contain (shared gradients from
 * `core/svgDefs.ts`) into it, so it still draws them as a standalone image.
 */
function inlineSharedDefs(svg) {
    const own = new Set([...svg.querySelectorAll('[id]')].map((el) => el.id));
    const missing = new Set();
    for (const el of [svg, ...svg.querySelectorAll('*')]) {
        for (const attr of el.attributes) {
            for (const [, id] of attr.value.matchAll(/url\(\s*["']?#([^"')\s]+)["']?\s*\)/g)) {
                if (id && !own.has(id))
                    missing.add(id);
            }
        }
    }
    const found = [...missing].flatMap((id) => {
        const def = document.getElementById(id);
        return def ? [def.cloneNode(true)] : [];
    });
    if (found.length === 0)
        return;
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.append(...found);
    svg.prepend(defs);
}
/**
 * Turns an inline SVG of the page into an image. CSS variables in its attributes would not
 * resolve in a standalone image, so the computed colours and fonts are copied onto a clone.
 */
export function svgToImage(svg) {
    const clone = svg.cloneNode(true);
    const source = [svg, ...svg.querySelectorAll('*')];
    const target = [clone, ...clone.querySelectorAll('*')];
    source.forEach((el, i) => {
        const style = getComputedStyle(el);
        const out = target[i];
        const tag = el.tagName.toLowerCase();
        if (tag === 'stop') {
            out.setAttribute('stop-color', style.stopColor);
            out.setAttribute('stop-opacity', style.stopOpacity);
            return;
        }
        for (const prop of ['fill', 'stroke']) {
            // Paint servers (gradients) stay referenced by id; only plain colours are resolved.
            if (out.getAttribute(prop)?.startsWith('url('))
                continue;
            const value = style[prop];
            if (value && !value.startsWith('url('))
                out.setAttribute(prop, value);
        }
        if (tag === 'text')
            out.setAttribute('font-family', style.fontFamily);
        out.removeAttribute('class');
    });
    inlineSharedDefs(clone);
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clone.setAttribute('width', '256');
    clone.setAttribute('height', '256');
    const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`;
    return new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = url;
    });
}
/** Writes text, shrinking the font until it fits `maxWidth`. */
function fitText(ctx, text, x, y, maxWidth, weight, size, family) {
    let px = size;
    do {
        ctx.font = `${weight} ${px}px ${family}`;
        if (ctx.measureText(text).width <= maxWidth)
            break;
        px -= 2;
    } while (px > 12);
    ctx.fillText(text, x, y);
}
const DEFAULT_MEDAL = { light: '#fff6b0', mid: '#ffc21a', deep: '#e08a00', ring: '#e3a000', icon: '#ffffff' };
/** Loads SVG markup as an image (motif tiles, horizons); `null` if it cannot be drawn. */
function svgImage(markup) {
    return new Promise((resolve) => {
        const image = new Image();
        image.onload = () => resolve(image);
        image.onerror = () => resolve(null);
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
    });
}
/** Fills the card with the motif tile, scaled up for the large image. */
function drawTile(ctx, tile, scale) {
    const pattern = ctx.createPattern(tile, 'repeat');
    if (!pattern)
        return;
    if (typeof DOMMatrix === 'function')
        pattern.setTransform(new DOMMatrix().scale(scale));
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, SIZE, SIZE);
}
/** Height of a records row, at most (fewer rows are not stretched). */
const RECORD_ROW = 88;
/** The records panel: header and padding above and below the rows. */
const RECORDS_HEADER = 200;
const RECORDS_PADDING = 25;
const RECORDS_MAX_HEIGHT = 580;
/**
 * Where things go: a single result, or the records – a panel as tall as its rows (at most
 * 580 px, then the rows get lower); medal, title and panel stay centred as a group.
 */
function layoutOf(rows) {
    if (rows === undefined)
        return { medalY: 220, titleY: 470, panel: { x: 90, y: 520, w: 900, h: 430 } };
    const h = Math.min(RECORDS_MAX_HEIGHT, RECORDS_HEADER + RECORDS_PADDING + Math.max(1, rows) * RECORD_ROW);
    const shift = Math.round((RECORDS_MAX_HEIGHT - h) / 2);
    return { medalY: 180 + shift, titleY: 380 + shift, panel: { x: 90, y: 410 + shift, w: 900, h } };
}
/** The records: one row per variant below the header, label left, value right. */
function drawRecords(ctx, records, area, colors, family) {
    const rowH = Math.min(RECORD_ROW, area.h / Math.max(1, records.length));
    // One size for all rows: as large as the row allows, smaller until every row fits.
    let size = Math.round(Math.min(46, rowH * 0.56));
    const fits = (px) => records.every((record) => {
        ctx.font = `900 ${px}px ${family}`;
        const value = ctx.measureText(record.value).width;
        ctx.font = `700 ${px}px ${family}`;
        return ctx.measureText(record.label).width + value + 30 <= area.w;
    });
    while (size > 24 && !fits(size))
        size -= 2;
    records.forEach((record, i) => {
        const top = area.y + i * rowH;
        const baseline = top + rowH / 2 + size * 0.36;
        if (i > 0) {
            ctx.fillStyle = colors.line;
            ctx.fillRect(area.x, top, area.w, 2);
        }
        ctx.textAlign = 'right';
        ctx.fillStyle = colors.text;
        ctx.font = `900 ${size}px ${family}`;
        const valueWidth = Math.min(area.w * 0.55, ctx.measureText(record.value).width);
        fitText(ctx, record.value, area.x + area.w, baseline, area.w * 0.55, 900, size, family);
        ctx.textAlign = 'left';
        ctx.fillStyle = colors.muted;
        fitText(ctx, record.label, area.x, baseline, area.w - valueWidth - 30, 700, size, family);
    });
}
function drawTrophy(ctx, cx, cy, medal) {
    // Rays.
    ctx.save();
    ctx.translate(cx, cy);
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = medal.light;
    for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, 300, a, a + Math.PI / 28);
        ctx.closePath();
        ctx.fill();
    }
    ctx.restore();
    // Medallion: outer ring, white ring, disc.
    const r = 112;
    ctx.save();
    ctx.shadowColor = medal.mid;
    ctx.shadowBlur = 40;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
    ctx.fillStyle = medal.ring;
    ctx.fill();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(cx, cy, r + 6, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    const disc = ctx.createRadialGradient(cx - 35, cy - 40, 10, cx, cy, r);
    disc.addColorStop(0, medal.light);
    disc.addColorStop(0.55, medal.mid);
    disc.addColorStop(1, medal.deep);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = disc;
    ctx.fill();
    // The trophy icon (24 × 24 paths) in white.
    ctx.save();
    const scale = 5.4;
    ctx.translate(cx - 12 * scale, cy - 12.5 * scale);
    ctx.scale(scale, scale);
    ctx.strokeStyle = medal.icon;
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(120, 60, 0, 0.45)';
    ctx.shadowOffsetY = 0.5;
    for (const path of icons.trophy)
        ctx.stroke(new Path2D(path.d));
    ctx.restore();
}
export async function renderResultCard(card) {
    const canvas = document.createElement('canvas');
    canvas.width = SIZE;
    canvas.height = SIZE;
    const ctx = canvas.getContext('2d');
    if (!ctx)
        return null;
    const family = card.fontFamily || 'system-ui, sans-serif';
    const theme = card.theme;
    const scene = theme?.scene;
    const [tile, horizon] = await Promise.all([
        theme ? svgImage(theme.tile.svg) : Promise.resolve(null),
        theme?.horizon ? svgImage(theme.horizon) : Promise.resolve(null),
    ]);
    // --- Background: the game's scene, or its colour.
    if (scene) {
        const bg = ctx.createLinearGradient(0, 0, 0, SIZE);
        bg.addColorStop(0, scene.bandTop);
        bg.addColorStop(0.45, scene.bandBottom);
        bg.addColorStop(1, scene.bgBottom);
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, SIZE, SIZE);
    }
    else {
        ctx.fillStyle = card.accent;
        ctx.fillRect(0, 0, SIZE, SIZE);
        // Game colours are light in dark mode: darken them so the white text keeps its contrast.
        if (luminance(String(ctx.fillStyle)) > 0.3) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
            ctx.fillRect(0, 0, SIZE, SIZE);
        }
        const shade = ctx.createLinearGradient(0, 0, 0, SIZE);
        shade.addColorStop(0, 'rgba(255, 255, 255, 0.22)');
        shade.addColorStop(0.45, 'rgba(255, 255, 255, 0)');
        shade.addColorStop(1, 'rgba(0, 0, 0, 0.32)');
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, SIZE, SIZE);
    }
    if (tile) {
        drawTile(ctx, tile, 2.2);
    }
    else if (!scene) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        for (let y = 24; y < SIZE; y += 48) {
            for (let x = 24; x < SIZE; x += 48) {
                ctx.beginPath();
                ctx.arc(x, y, 3, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    }
    const records = card.records;
    const layout = layoutOf(records?.length);
    // The horizon (hills and fence, the grotto floor, the neon floor, cards) behind the title.
    const horizonY = layout.titleY - 160;
    if (horizon && theme?.horizon) {
        // Stretched across, unless it keeps its shape (the card fan: bottom left, true to size).
        if (theme.horizon.includes('preserveAspectRatio="none"'))
            ctx.drawImage(horizon, 0, horizonY, SIZE, 200);
        else
            ctx.drawImage(horizon, 0, horizonY, (200 * 400) / 120, 200);
    }
    drawTrophy(ctx, SIZE / 2, layout.medalY, theme?.medal ?? DEFAULT_MEDAL);
    // --- Title.
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = scene ? scene.text : '#ffffff';
    ctx.shadowColor = scene?.glow ?? 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = scene?.glow ? 24 : 6;
    ctx.shadowOffsetY = scene?.glow ? 0 : 4;
    if (scene && luminance(scene.text) < 0.2) {
        // Dark text on a light scene (the garden): the accent with a white outline.
        ctx.shadowColor = 'transparent';
        ctx.lineWidth = 14;
        ctx.strokeStyle = '#ffffff';
        ctx.lineJoin = 'round';
        ctx.font = `900 84px ${family}`;
        ctx.strokeText(card.title, SIZE / 2, layout.titleY, 900);
        ctx.fillStyle = scene.accent;
    }
    fitText(ctx, card.title, SIZE / 2, layout.titleY, 900, 900, 84, family);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    // --- Panel: white on the game colour, the scene's own colours in a scene.
    const panel = layout.panel;
    const colors = scene
        ? { panel: scene.bgTop, text: scene.text, muted: scene.muted, line: scene.line, edge: scene.edge, accent: scene.accent }
        : { panel: '#ffffff', text: '#1d1b26', muted: '#636070', line: '#e4e1ea', edge: card.accent, accent: card.accent };
    ctx.shadowColor = scene?.glow ?? 'rgba(0, 0, 0, 0.3)';
    ctx.shadowBlur = scene?.glow ? 40 : 24;
    ctx.shadowOffsetY = scene?.glow ? 0 : 8;
    ctx.fillStyle = colors.panel;
    ctx.fillRect(panel.x, panel.y, panel.w, panel.h);
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    if (scene) {
        ctx.strokeStyle = colors.edge;
        ctx.lineWidth = 4;
        ctx.strokeRect(panel.x + 2, panel.y + 2, panel.w - 4, panel.h - 4);
    }
    // Coloured edge on the left, like the mode cards.
    ctx.fillStyle = colors.accent;
    ctx.fillRect(panel.x, panel.y, 14, panel.h);
    if (records) {
        // A smaller header: logo and game name, then the rows.
        if (card.logo) {
            ctx.save();
            ctx.translate(panel.x + 110, panel.y + 95);
            ctx.rotate(-0.08);
            ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
            ctx.shadowBlur = 12;
            ctx.shadowOffsetY = 4;
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(-64, -64, 128, 128);
            ctx.shadowColor = 'transparent';
            ctx.drawImage(card.logo, -56, -56, 112, 112);
            ctx.restore();
        }
        ctx.textAlign = 'left';
        ctx.fillStyle = colors.text;
        fitText(ctx, card.game, panel.x + 205, panel.y + (card.variant ? 88 : 116), panel.w - 245, 900, 60, family);
        if (card.variant) {
            ctx.fillStyle = colors.muted;
            fitText(ctx, card.variant, panel.x + 205, panel.y + 140, panel.w - 245, 600, 36, family);
        }
        ctx.fillStyle = colors.line;
        ctx.fillRect(panel.x + 50, panel.y + 185, panel.w - 100, 3);
        drawRecords(ctx, records, { x: panel.x + 50, y: panel.y + RECORDS_HEADER, w: panel.w - 100, h: panel.h - RECORDS_HEADER - RECORDS_PADDING }, colors, family);
    }
    // Logo, game name and difficulty.
    if (card.logo && !records) {
        // A white mat under the logo, tilted like the banner badge.
        ctx.save();
        ctx.translate(panel.x + 135, panel.y + 125);
        ctx.rotate(-0.08);
        ctx.shadowColor = 'rgba(0, 0, 0, 0.3)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 4;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-97, -97, 194, 194);
        ctx.shadowColor = 'transparent';
        ctx.drawImage(card.logo, -85, -85, 170, 170);
        ctx.restore();
    }
    if (!records) {
        ctx.textAlign = 'left';
        ctx.fillStyle = colors.text;
        fitText(ctx, card.game, panel.x + 260, panel.y + 115, panel.w - 300, 900, 64, family);
        ctx.fillStyle = colors.muted;
        fitText(ctx, card.variant, panel.x + 260, panel.y + 172, panel.w - 300, 600, 40, family);
        // Divider.
        ctx.fillStyle = colors.line;
        ctx.fillRect(panel.x + 50, panel.y + 255, panel.w - 100, 3);
    }
    // The result.
    if (card.result && !records) {
        ctx.fillStyle = colors.muted;
        fitText(ctx, card.resultLabel ?? '', panel.x + 50, panel.y + 315, 400, 700, 36, family);
        ctx.fillStyle = colors.text;
        fitText(ctx, card.result, panel.x + 50, panel.y + 400, 420, 900, 104, family);
    }
    // Personal best badge: gold on the game colour, the accent in a scene.
    if (card.badge && !records) {
        ctx.font = `800 34px ${family}`;
        const width = Math.min(430, ctx.measureText(card.badge).width + 60);
        const bx = panel.x + panel.w - 50 - width;
        const by = panel.y + 330;
        if (scene) {
            ctx.fillStyle = scene.accent;
            ctx.globalAlpha = 0.18;
            ctx.fillRect(bx, by, width, 70);
            ctx.globalAlpha = 1;
            ctx.strokeStyle = scene.accent;
            ctx.lineWidth = 3;
            ctx.strokeRect(bx, by, width, 70);
            ctx.fillStyle = scene.accent;
        }
        else {
            const gold = ctx.createLinearGradient(0, by, 0, by + 70);
            gold.addColorStop(0, '#ffe27a');
            gold.addColorStop(1, '#f3a300');
            ctx.fillStyle = gold;
            ctx.fillRect(bx, by, width, 70);
            ctx.fillStyle = '#5a3000';
        }
        ctx.textAlign = 'center';
        fitText(ctx, card.badge, bx + width / 2, by + 47, width - 30, 800, 34, family);
    }
    // Footer.
    ctx.textAlign = 'center';
    ctx.fillStyle = scene ? scene.muted : 'rgba(255, 255, 255, 0.92)';
    fitText(ctx, card.footer, SIZE / 2, 1030, 960, 700, 34, family);
    return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
}
