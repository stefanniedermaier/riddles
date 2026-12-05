import { colOf, neighbors8, rowOf } from '@/core/grid';
export function unitId(size, unit) {
    const offset = unit.kind === 'row' ? 0 : unit.kind === 'col' ? size : 2 * size;
    return offset + unit.index;
}
export function unitFromId(size, id) {
    if (id < size)
        return { kind: 'row', index: id };
    if (id < 2 * size)
        return { kind: 'col', index: id - size };
    return { kind: 'region', index: id - 2 * size };
}
export function createGeometry(size, regions) {
    const unitCells = Array.from({ length: 3 * size }, () => []);
    const cellUnits = [];
    for (let cell = 0; cell < size * size; cell++) {
        const units = [
            rowOf(size, cell),
            size + colOf(size, cell),
            2 * size + regions[cell],
        ];
        cellUnits.push(units);
        for (const u of units)
            unitCells[u].push(cell);
    }
    const peers = [];
    for (let cell = 0; cell < size * size; cell++) {
        const set = new Set();
        for (const u of cellUnits[cell])
            for (const other of unitCells[u])
                set.add(other);
        for (const n of neighbors8(size, cell))
            set.add(n);
        set.delete(cell);
        peers.push([...set].sort((a, b) => a - b));
    }
    return { size, regions, unitCells, cellUnits, peers };
}
