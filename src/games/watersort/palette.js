/**
 * Water colours (12; light and dark variants of the same colour families), chosen to be easy
 * to tell apart. The most distinct colours come first, so smaller levels only use those.
 * Letters (setting "Show symbols") help when colours are hard to tell apart.
 */
const LIGHT = [
    '#d81b2c', // red
    '#1565d8', // blue
    '#0f9438', // green
    '#f2c200', // yellow
    '#f26b00', // orange
    '#5b1fa8', // purple
    '#00a2b8', // cyan
    '#e33aa8', // pink
    '#1c1c1c', // black
    '#6b3a1a', // brown
    '#9a9a9a', // grey
    '#7cc242', // lime
];
const DARK = [
    '#ff3b4f', // red
    '#3b9cff', // blue
    '#2fd35f', // green
    '#ffe23a', // yellow
    '#ff9530', // orange
    '#9d5cff', // purple
    '#43e3f0', // cyan
    '#ff9ad8', // pink
    '#f4f4f4', // white
    '#a0703f', // brown
    '#7a7a7a', // grey
    '#b6f05a', // lime
];
export function waterColor(theme, color) {
    const list = theme === 'dark' ? DARK : LIGHT;
    return list[color % list.length];
}
/** Relative luminance (WCAG) of a #rrggbb colour. */
function luminance(hex) {
    const [r, g, b] = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
/** Black or white, whichever contrasts more (always ≥ 4.5:1). */
function bestOn(hex) {
    const l = luminance(hex);
    return (l + 0.05) / 0.05 >= 1.05 / (l + 0.05) ? '#000000' : '#ffffff';
}
/** Text colour for a symbol on a layer. */
export function symbolColor(theme, color) {
    return bestOn(waterColor(theme, color));
}
export function colorLabel(color) {
    return String.fromCharCode(65 + color);
}
/** Mixes a #rrggbb colour with white (`amount` > 0) or black (`amount` < 0). */
export function shade(hex, amount) {
    const target = amount > 0 ? 255 : 0;
    const a = Math.abs(amount);
    const channels = [1, 3, 5].map((i) => {
        const c = parseInt(hex.slice(i, i + 2), 16);
        return Math.round(c + (target - c) * a)
            .toString(16)
            .padStart(2, '0');
    });
    return `#${channels.join('')}`;
}
