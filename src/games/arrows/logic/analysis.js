/**
 * Board analysis: which arrow can leave, what blocks it, and how deep the chain of
 * dependencies is (used for grading, hints and tests).
 */
import { DELTAS } from './types';
/** Cells from (excluding) `head` to the board edge in direction `dir`. */
export function rayCells(size, head, dir) {
    const [dr, dc] = DELTAS[dir];
    const cells = [];
    let row = Math.floor(head / size) + dr;
    let col = (head % size) + dc;
    while (row >= 0 && row < size && col >= 0 && col < size) {
        cells.push(row * size + col);
        row += dr;
        col += dc;
    }
    return cells;
}
export const headOf = (arrow) => arrow.cells[arrow.cells.length - 1];
/** Arrow id per cell (-1 = empty) for the arrows that are still on the board. */
export function occupancy(puzzle, removed = []) {
    const gone = new Set(removed);
    const occ = new Int32Array(puzzle.size * puzzle.size).fill(-1);
    for (const arrow of puzzle.arrows) {
        if (gone.has(arrow.id))
            continue;
        for (const cell of arrow.cells)
            occ[cell] = arrow.id;
    }
    return occ;
}
/** First arrow in the way of `arrow`, or null when it can leave. */
export function blockerOf(puzzle, occ, arrow) {
    for (const cell of rayCells(puzzle.size, headOf(arrow), arrow.dir)) {
        const id = occ[cell];
        if (id >= 0 && id !== arrow.id)
            return id;
    }
    return null;
}
/** Ids of the arrows that can leave right now (ascending). */
export function freeArrows(puzzle, removed = []) {
    const gone = new Set(removed);
    const occ = occupancy(puzzle, gone);
    return puzzle.arrows
        .filter((arrow) => !gone.has(arrow.id) && blockerOf(puzzle, occ, arrow) === null)
        .map((arrow) => arrow.id);
}
/** All arrows on the ray of each arrow (they all have to leave first). */
export function dependencies(puzzle) {
    const occ = occupancy(puzzle);
    return puzzle.arrows.map((arrow) => {
        const deps = new Set();
        for (const cell of rayCells(puzzle.size, headOf(arrow), arrow.dir)) {
            const id = occ[cell];
            if (id >= 0 && id !== arrow.id)
                deps.add(id);
        }
        return [...deps];
    });
}
/**
 * Longest dependency chain (number of arrows on it). Returns `Infinity` if the dependencies
 * contain a cycle (unsolvable board).
 */
export function dependencyDepth(puzzle) {
    const deps = dependencies(puzzle);
    const depth = new Array(deps.length).fill(0);
    const state = new Uint8Array(deps.length); // 0 new, 1 visiting, 2 done
    let cyclic = false;
    const visit = (id) => {
        if (state[id] === 2)
            return depth[id];
        if (state[id] === 1) {
            cyclic = true;
            return 0;
        }
        state[id] = 1;
        let best = 0;
        for (const dep of deps[id])
            best = Math.max(best, visit(dep));
        state[id] = 2;
        depth[id] = best + 1;
        return depth[id];
    };
    let max = 0;
    for (let id = 0; id < deps.length; id++)
        max = Math.max(max, visit(id));
    return cyclic ? Infinity : max;
}
/**
 * Removes free arrows until none is left or none can move. Removing an arrow only ever frees
 * cells, so this greedy order succeeds exactly when the board is solvable.
 */
export function solveOrder(puzzle, removed = []) {
    const gone = new Set(removed);
    const occ = occupancy(puzzle, gone);
    const order = [];
    let progress = true;
    while (gone.size < puzzle.arrows.length && progress) {
        progress = false;
        for (const arrow of puzzle.arrows) {
            if (gone.has(arrow.id) || blockerOf(puzzle, occ, arrow) !== null)
                continue;
            gone.add(arrow.id);
            order.push(arrow.id);
            for (const cell of arrow.cells)
                occ[cell] = -1;
            progress = true;
        }
    }
    return gone.size === puzzle.arrows.length ? order : null;
}
/**
 * The cells beside a head, across its direction (left and right of an arrow pointing up or
 * down, above and below one pointing left or right).
 */
export function sideCells(size, head, dir) {
    const row = Math.floor(head / size);
    const col = head % size;
    const cells = [];
    if (dir === 0 || dir === 2) {
        if (col > 0)
            cells.push(head - 1);
        if (col < size - 1)
            cells.push(head + 1);
    }
    else {
        if (row > 0)
            cells.push(head - size);
        if (row < size - 1)
            cells.push(head + size);
    }
    return cells;
}
/**
 * Pairs of arrows whose heads lie side by side and point the same way – a row of parallel
 * arrows that all leave alike (the generator avoids them).
 */
export function parallelNeighbours(puzzle) {
    const headAt = new Map(puzzle.arrows.map((arrow) => [headOf(arrow), arrow]));
    const pairs = [];
    for (const arrow of puzzle.arrows) {
        for (const cell of sideCells(puzzle.size, headOf(arrow), arrow.dir)) {
            const other = headAt.get(cell);
            if (other && other.dir === arrow.dir && other.id > arrow.id)
                pairs.push([arrow.id, other.id]);
        }
    }
    return pairs;
}
