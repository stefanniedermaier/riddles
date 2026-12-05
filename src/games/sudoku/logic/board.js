function buildGeometry(size) {
    const boxRows = size === 9 ? 3 : 2;
    const boxCols = 3;
    const boxesPerBand = size / boxCols;
    const range = Array.from({ length: size }, (_, i) => i);
    const cellCount = size * size;
    const rowOf = Array.from({ length: cellCount }, (_, cell) => Math.floor(cell / size));
    const colOf = Array.from({ length: cellCount }, (_, cell) => cell % size);
    const boxOf = rowOf.map((row, cell) => Math.floor(row / boxRows) * boxesPerBand + Math.floor(colOf[cell] / boxCols));
    const rows = range.map((r) => range.map((c) => r * size + c));
    const cols = range.map((c) => range.map((r) => r * size + c));
    const boxes = range.map((b) => range.map((i) => {
        const row = Math.floor(b / boxesPerBand) * boxRows + Math.floor(i / boxCols);
        const col = (b % boxesPerBand) * boxCols + (i % boxCols);
        return row * size + col;
    }));
    const allUnits = [
        ...range.map((index) => ({ kind: 'box', index })),
        ...range.map((index) => ({ kind: 'row', index })),
        ...range.map((index) => ({ kind: 'col', index })),
    ];
    const peers = Array.from({ length: cellCount }, (_, cell) => {
        const set = new Set([
            ...rows[rowOf[cell]],
            ...cols[colOf[cell]],
            ...boxes[boxOf[cell]],
        ]);
        set.delete(cell);
        return [...set].sort((a, b) => a - b);
    });
    const isPeer = peers.map((list) => {
        const flags = new Uint8Array(cellCount);
        for (const p of list)
            flags[p] = 1;
        return flags;
    });
    let allDigits = 0;
    for (let d = 1; d <= size; d++)
        allDigits |= 1 << d;
    return {
        size,
        boxRows,
        boxCols,
        cellCount,
        rowOf,
        colOf,
        boxOf,
        rows,
        cols,
        boxes,
        allUnits,
        peers,
        isPeer,
        allDigits,
        digits: range.map((i) => i + 1),
    };
}
const GEOMETRIES = { 9: buildGeometry(9), 6: buildGeometry(6) };
export function geometry(size) {
    return GEOMETRIES[size];
}
/** Grid size for a grid with the given number of cells (81 → 9, 36 → 6). */
export function sizeOfCells(cellCount) {
    if (cellCount === 81)
        return 9;
    if (cellCount === 36)
        return 6;
    throw new Error(`Unsupported grid with ${cellCount} cells`);
}
export function geometryOfCells(cellCount) {
    return GEOMETRIES[sizeOfCells(cellCount)];
}
// --- Classic 9×9 shortcuts (used by classic-only code and tests) --------------------------
const CLASSIC = GEOMETRIES[9];
export const MINI = GEOMETRIES[6];
export const ROWS = CLASSIC.rows;
export const COLS = CLASSIC.cols;
export const BOXES = CLASSIC.boxes;
export const PEERS = CLASSIC.peers;
export function unitCells(unit, geo = CLASSIC) {
    const list = unit.kind === 'row' ? geo.rows : unit.kind === 'col' ? geo.cols : geo.boxes;
    return list[unit.index];
}
/** Bits 1..9 set (classic). */
export const ALL_DIGITS = CLASSIC.allDigits;
export { popcount } from '@/core/bits';
/** Digits (1–9) contained in a candidate mask, ascending. */
export function digitsOf(mask) {
    const digits = [];
    for (let d = 1; d <= 9; d++)
        if (mask & (1 << d))
            digits.push(d);
    return digits;
}
/** The single digit of a mask with exactly one bit set. */
export function singleDigit(mask) {
    return 31 - Math.clz32(mask);
}
/** All k-element combinations of `items` (k ≤ items.length). */
export function combinations(items, k) {
    const result = [];
    const current = [];
    const recurse = (start) => {
        if (current.length === k) {
            result.push([...current]);
            return;
        }
        for (let i = start; i <= items.length - (k - current.length); i++) {
            current.push(items[i]);
            recurse(i + 1);
            current.pop();
        }
    };
    recurse(0);
    return result;
}
