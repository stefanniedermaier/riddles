/** Limits of level boards. */
export const GEO_LIMITS = { minWidth: 6, maxWidth: 9, minHeight: 6, maxHeight: 10, minCells: 36 };
/** A rectangular board without voids. */
function rectGeometry(width, height) {
    return { width, height, mask: new Array(width * height).fill(1) };
}
/** Width and height of the classic board (Zen, Time). */
export const SIZE = 8;
/** Cells of the classic board. */
export const CELLS = SIZE * SIZE;
/** The classic 8×8 board. */
export const CLASSIC = rectGeometry(SIZE, SIZE);
/** Number of cells (playable or void) of a geometry. */
export const cellCount = (geo) => geo.width * geo.height;
export const isPlayable = (geo, cell) => geo.mask[cell] === 1;
/** Playable cells in reading order. */
export function playableCells(geo) {
    const cells = [];
    for (let cell = 0; cell < geo.mask.length; cell++)
        if (geo.mask[cell] === 1)
            cells.push(cell);
    return cells;
}
/**
 * Exit cell of every column: its lowest playable cell (drop items are collected there).
 * `-1` for a column without playable cells.
 */
export function exitCells(geo) {
    const exits = [];
    for (let col = 0; col < geo.width; col++) {
        let exit = -1;
        for (let row = geo.height - 1; row >= 0 && exit < 0; row--) {
            if (isPlayable(geo, row * geo.width + col))
                exit = row * geo.width + col;
        }
        exits.push(exit);
    }
    return exits;
}
/** Number of different piece kinds (shapes) that exist. Levels may use fewer. */
export const KIND_COUNT = 6;
/** Kind of the colourless prism special – never part of a regular match. */
export const PRISM_KIND = -1;
/** Kind of a drop item (levels): never matches, cannot be cleared, collected at the bottom. */
export const ITEM_KIND = -2;
/** Conveyor belt directions (`Field.belts`): 0 = no belt. */
export const BELT = { up: 1, right: 2, down: 3, left: 4 };
/** Per-cell obstacle arrays of a field. */
export const FIELD_LAYERS = ['crates', 'targets', 'chains', 'pots', 'weeds', 'hives', 'belts'];
/** Cells that hold no piece because an obstacle occupies them. */
export function isBlocked(field, cell) {
    return (field !== undefined &&
        (field.crates[cell] > 0 || field.pots[cell] > 0 || field.hives[cell] > 0 || field.weeds[cell] > 0));
}
export const rowOf = (cell, geo = CLASSIC) => Math.floor(cell / geo.width);
export const colOf = (cell, geo = CLASSIC) => cell % geo.width;
export const cellAt = (row, col, geo = CLASSIC) => row * geo.width + col;
/** Two playable, orthogonally neighbouring cells. */
export function areAdjacent(a, b, geo = CLASSIC) {
    if (!isPlayable(geo, a) || !isPlayable(geo, b))
        return false;
    const dr = Math.abs(rowOf(a, geo) - rowOf(b, geo));
    const dc = Math.abs(colOf(a, geo) - colOf(b, geo));
    return dr + dc === 1;
}
/** Playable orthogonal neighbours of a cell. */
export function neighbours(cell, geo) {
    const list = [];
    const row = rowOf(cell, geo);
    const col = colOf(cell, geo);
    if (row > 0)
        list.push(cell - geo.width);
    if (row < geo.height - 1)
        list.push(cell + geo.width);
    if (col > 0)
        list.push(cell - 1);
    if (col < geo.width - 1)
        list.push(cell + 1);
    return list.filter((next) => isPlayable(geo, next));
}
export function isMatchable(piece) {
    return piece != null && piece.kind >= 0;
}
export function isItem(piece) {
    return piece != null && piece.kind === ITEM_KIND;
}
export function cloneField(field) {
    return {
        crates: field.crates.slice(),
        targets: field.targets.slice(),
        chains: field.chains.slice(),
        pots: field.pots.slice(),
        weeds: field.weeds.slice(),
        hives: field.hives.slice(),
        belts: field.belts.slice(),
        weedClock: field.weedClock,
        itemsPending: field.itemsPending,
        maxItems: field.maxItems,
    };
}
/** A field without any obstacle. */
export function emptyField(cells = CELLS) {
    const zeros = () => new Array(cells).fill(0);
    return {
        crates: zeros(),
        targets: zeros(),
        chains: zeros(),
        pots: zeros(),
        weeds: zeros(),
        hives: zeros(),
        belts: zeros(),
        weedClock: 0,
        itemsPending: 0,
        maxItems: 0,
    };
}
const count = (cells) => cells.reduce((sum, value) => sum + (value > 0 ? 1 : 0), 0);
const sum = (cells) => cells.reduce((total, value) => total + value, 0);
/** Remaining obstacles of a field (targets: remaining layers). */
export function fieldCounts(field) {
    return {
        crates: count(field.crates),
        targets: sum(field.targets),
        chains: count(field.chains),
        pots: count(field.pots),
        weeds: count(field.weeds),
        hives: count(field.hives),
    };
}
/** Game modes. */
export const MODES = ['zen', 'time', 'levels'];
