/**
 * Board shapes of the levels. Every template is ASCII art (`#` playable cell, `.` void) and
 * left-right symmetric: obstacles are placed in mirrored pairs and symmetric boards feel
 * fair. Templates marked `flip` may also be used upside down.
 */
import { GEO_LIMITS, playableCells } from './types';
export const SHAPE_TEMPLATES = [
    {
        id: 'corners',
        score: 0.86,
        pace: 0.93,
        gentle: true,
        rows: ['.######.', '########', '########', '########', '########', '########', '########', '.######.'],
    },
    {
        id: 'octagon',
        score: 0.66,
        pace: 0.77,
        gentle: true,
        rows: ['..####..', '.######.', '########', '########', '########', '########', '.######.', '..####..'],
    },
    {
        id: 'tall',
        score: 0.96,
        pace: 0.99,
        gentle: true,
        rows: Array.from({ length: 10 }, () => '#######'),
    },
    {
        id: 'wide',
        score: 0.89,
        pace: 0.96,
        gentle: true,
        rows: Array.from({ length: 7 }, () => '#########'),
    },
    {
        id: 'narrow',
        score: 0.71,
        pace: 0.84,
        rows: Array.from({ length: 9 }, () => '######'),
    },
    {
        id: 'big',
        score: 1.49,
        pace: 1.37,
        rows: Array.from({ length: 10 }, () => '#########'),
    },
    {
        id: 'diamond',
        score: 0.77,
        pace: 0.9,
        rows: [
            '...###...',
            '..#####..',
            '.#######.',
            '#########',
            '#########',
            '#########',
            '.#######.',
            '..#####..',
            '...###...',
        ],
    },
    {
        id: 'heart',
        score: 0.61,
        pace: 0.75,
        rows: [
            '.###.###.',
            '#########',
            '#########',
            '#########',
            '.#######.',
            '..#####..',
            '...###...',
            '....#....',
        ],
    },
    {
        id: 'ring',
        score: 0.3,
        pace: 0.5,
        rows: ['########', '########', '##....##', '##....##', '##....##', '##....##', '########', '########'],
    },
    {
        id: 'donut',
        score: 0.29,
        pace: 0.48,
        rows: ['..#####..', '.#######.', '###...###', '###...###', '###...###', '.#######.', '..#####..'],
    },
    {
        id: 'hourglass',
        score: 0.71,
        pace: 0.8,
        rows: ['########', '########', '.######.', '..####..', '...##...', '..####..', '.######.', '########', '########'],
    },
    {
        id: 'plus',
        score: 0.82,
        pace: 0.9,
        rows: [
            '..#####..',
            '..#####..',
            '#########',
            '#########',
            '#########',
            '#########',
            '#########',
            '..#####..',
            '..#####..',
        ],
    },
    {
        id: 'arch',
        score: 0.42,
        pace: 0.6,
        flip: true,
        rows: ['########', '########', '########', '###..###', '###..###', '###..###', '###..###', '###..###'],
    },
    {
        id: 'cup',
        score: 0.44,
        pace: 0.64,
        rows: ['###...###', '###...###', '###...###', '#########', '#########', '#########', '.#######.'],
    },
    {
        id: 'mushroom',
        score: 0.65,
        pace: 0.8,
        rows: [
            '..#####..',
            '.#######.',
            '#########',
            '#########',
            '#########',
            '...###...',
            '...###...',
            '...###...',
            '..#####..',
        ],
    },
    {
        id: 'towers',
        score: 0.34,
        pace: 0.56,
        rows: [
            '###...###',
            '###...###',
            '###...###',
            '###...###',
            '#########',
            '#########',
            '###...###',
            '###...###',
            '###...###',
        ],
    },
    {
        id: 'pyramid',
        score: 0.59,
        pace: 0.75,
        flip: true,
        rows: ['...###...', '...###...', '.#######.', '.#######.', '#########', '#########', '#########', '#########'],
    },
    {
        id: 'window',
        score: 0.34,
        pace: 0.55,
        rows: ['#########', '##..#..##', '##..#..##', '#########', '#########', '##..#..##', '##..#..##', '#########'],
    },
];
/** Geometry of a template (optionally flipped upside down). */
/** Template of a level shape id (`classic` and unknown ids: none). */
export function findTemplate(shape) {
    return SHAPE_TEMPLATES.find((template) => template.id === shape.replace(/-flip$/, ''));
}
export function templateGeometry(template, flipped = false) {
    const rows = flipped ? template.rows.slice().reverse() : template.rows;
    const width = rows[0].length;
    const mask = rows.flatMap((row) => [...row].map((ch) => (ch === '#' ? 1 : 0)));
    return { width, height: rows.length, mask };
}
/**
 * Structural problems of a geometry (empty = fine): size limits, symmetry and that every
 * playable cell can take part in a match (it lies in a horizontal or vertical stretch of at
 * least three playable cells).
 */
export function geometryProblems(geo) {
    const problems = [];
    const { width, height, mask } = geo;
    if (width < GEO_LIMITS.minWidth || width > GEO_LIMITS.maxWidth)
        problems.push('width');
    if (height < GEO_LIMITS.minHeight || height > GEO_LIMITS.maxHeight)
        problems.push('height');
    if (mask.length !== width * height)
        problems.push('mask length');
    if (playableCells(geo).length < GEO_LIMITS.minCells)
        problems.push('too few cells');
    const on = (row, col) => row >= 0 && row < height && col >= 0 && col < width && mask[row * width + col] === 1;
    for (let row = 0; row < height; row++) {
        for (let col = 0; col < width; col++) {
            if (on(row, col) !== on(row, width - 1 - col))
                problems.push(`asymmetric ${row}/${col}`);
            if (!on(row, col))
                continue;
            const stretch = (dr, dc) => {
                let n = 1;
                for (let k = 1; on(row + dr * k, col + dc * k); k++)
                    n++;
                for (let k = 1; on(row - dr * k, col - dc * k); k++)
                    n++;
                return n;
            };
            if (stretch(0, 1) < 3 && stretch(1, 0) < 3)
                problems.push(`isolated ${row}/${col}`);
        }
    }
    return problems;
}
