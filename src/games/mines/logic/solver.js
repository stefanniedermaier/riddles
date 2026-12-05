/**
 * Logic solver. It only uses what a player can see – the numbers of revealed cells, the mines
 * known so far and the total mine count – and never guesses.
 *
 * Every revealed number gives a constraint "exactly k mines among these unknown cells".
 * Techniques, in the order they are tried (see `Technique`):
 *
 * 1. **Single number** – k = 0 → all its cells are safe; k = cell count → all are mines.
 * 2. **Two numbers** – for two overlapping constraints the mines in the shared cells are
 *    bounded from both sides; this can fix the cells outside the overlap (1-1 and 1-2
 *    patterns, subsets).
 * 3. **Arrangements** – the constraints are split into independent groups; all arrangements
 *    of mines in a group are enumerated. A cell that is safe (or a mine) in every arrangement
 *    is deduced.
 * 4. **Mines left** – the arrangements of all groups are combined with the number of mines
 *    left (including cells that touch no number).
 */
import { neighbourTable } from './board';
/** Upper bound of search nodes per group in technique 3; bigger groups are skipped. */
const NODE_BUDGET = 200_000;
const isUnknown = (k, cell) => k.numbers[cell] === -1 && k.mines[cell] === 0;
function buildConstraints(k) {
    const table = neighbourTable(k.width, k.height);
    const result = [];
    for (let cell = 0; cell < k.numbers.length; cell++) {
        const number = k.numbers[cell];
        if (number < 0)
            continue;
        const cells = [];
        let known = 0;
        for (const n of table[cell]) {
            if (k.mines[n])
                known++;
            else if (k.numbers[n] === -1)
                cells.push(n);
        }
        if (cells.length > 0)
            result.push({ source: cell, cells, count: number - known });
    }
    return result;
}
function step(technique, safe, mines, sources) {
    const s = [...new Set(safe)].sort((a, b) => a - b);
    const m = [...new Set(mines)].sort((a, b) => a - b);
    return s.length || m.length ? { technique, safe: s, mines: m, sources } : null;
}
// --- Technique 1 ----------------------------------------------------------------------
function singleStep(c) {
    if (c.count === 0)
        return step(1, c.cells, [], [c.source]);
    if (c.count === c.cells.length)
        return step(1, [], c.cells, [c.source]);
    return null;
}
/** All deductions of technique 1 at once (used by the generator for speed). */
function allSingleSteps(k) {
    const safe = new Set();
    const mines = new Set();
    const sources = [];
    for (const c of buildConstraints(k)) {
        const s = singleStep(c);
        if (!s)
            continue;
        for (const cell of s.safe)
            safe.add(cell);
        for (const cell of s.mines)
            mines.add(cell);
        sources.push(c.source);
    }
    return step(1, safe, mines, sources);
}
// --- Technique 2 ----------------------------------------------------------------------
function pairStep(a, b) {
    const inB = new Set(b.cells);
    const shared = a.cells.filter((cell) => inB.has(cell));
    if (shared.length === 0)
        return null;
    const inShared = new Set(shared);
    const onlyA = a.cells.filter((cell) => !inShared.has(cell));
    const onlyB = b.cells.filter((cell) => !inShared.has(cell));
    // Mines in the shared cells: at least what A and B cannot place elsewhere, at most what
    // both allow.
    const lo = Math.max(0, a.count - onlyA.length, b.count - onlyB.length);
    const hi = Math.min(shared.length, a.count, b.count);
    if (lo > hi)
        return null; // contradiction – cannot happen for consistent boards
    const safe = [];
    const mines = [];
    const fix = (cells, min, max) => {
        if (cells.length === 0)
            return;
        if (max === 0)
            safe.push(...cells);
        else if (min === cells.length)
            mines.push(...cells);
    };
    fix(onlyA, a.count - hi, a.count - lo);
    fix(onlyB, b.count - hi, b.count - lo);
    fix(shared, lo, hi);
    return step(2, safe, mines, [a.source, b.source]);
}
function findPairStep(constraints) {
    const byCell = new Map();
    constraints.forEach((c, index) => {
        for (const cell of c.cells) {
            const list = byCell.get(cell);
            if (list)
                list.push(index);
            else
                byCell.set(cell, [index]);
        }
    });
    for (let i = 0; i < constraints.length; i++) {
        const partners = new Set();
        for (const cell of constraints[i].cells)
            for (const j of byCell.get(cell))
                if (j > i)
                    partners.add(j);
        for (const j of [...partners].sort((x, y) => x - y)) {
            const s = pairStep(constraints[i], constraints[j]);
            if (s)
                return s;
        }
    }
    return null;
}
function buildGroups(constraints) {
    // Union-find over constraints that share a cell.
    const parent = constraints.map((_, index) => index);
    const find = (x) => {
        while (parent[x] !== x) {
            parent[x] = parent[parent[x]];
            x = parent[x];
        }
        return x;
    };
    const owner = new Map();
    constraints.forEach((c, index) => {
        for (const cell of c.cells) {
            const other = owner.get(cell);
            if (other === undefined)
                owner.set(cell, index);
            else
                parent[find(index)] = find(other);
        }
    });
    const groups = new Map();
    constraints.forEach((c, index) => {
        const root = find(index);
        let group = groups.get(root);
        if (!group) {
            group = { cells: [], constraints: [], byCount: null };
            groups.set(root, group);
        }
        group.constraints.push(c);
    });
    for (const group of groups.values()) {
        const cells = new Set();
        for (const c of group.constraints)
            for (const cell of c.cells)
                cells.add(cell);
        group.cells = [...cells];
        group.byCount = enumerate(group);
    }
    return [...groups.values()];
}
/** Enumerates all arrangements of a group (null if it exceeds the node budget). */
function enumerate(group) {
    // Order cells so that constraints are completed early (better pruning): follow the
    // constraints one after another.
    const order = [];
    const placed = new Set();
    for (const c of group.constraints) {
        for (const cell of c.cells) {
            if (!placed.has(cell)) {
                placed.add(cell);
                order.push(cell);
            }
        }
    }
    const index = new Map(order.map((cell, i) => [cell, i]));
    const cellConstraints = order.map(() => []);
    group.constraints.forEach((c, ci) => {
        for (const cell of c.cells)
            cellConstraints[index.get(cell)].push(ci);
    });
    const mines = group.constraints.map(() => 0);
    const open = group.constraints.map((c) => c.cells.length);
    const value = new Uint8Array(order.length);
    const result = new Map();
    let nodes = 0;
    let aborted = false;
    const visit = (i, total) => {
        if (aborted)
            return;
        if (++nodes > NODE_BUDGET) {
            aborted = true;
            return;
        }
        if (i === order.length) {
            let entry = result.get(total);
            if (!entry) {
                entry = { arrangements: 0, mineIn: order.map(() => 0) };
                result.set(total, entry);
            }
            entry.arrangements++;
            for (let j = 0; j < order.length; j++)
                entry.mineIn[j] += value[j];
            return;
        }
        for (const v of [0, 1]) {
            let ok = true;
            for (const ci of cellConstraints[i]) {
                const need = group.constraints[ci].count - mines[ci] - v;
                const left = open[ci] - 1;
                if (need < 0 || need > left) {
                    ok = false;
                    break;
                }
            }
            if (!ok)
                continue;
            for (const ci of cellConstraints[i]) {
                mines[ci] += v;
                open[ci] -= 1;
            }
            value[i] = v;
            visit(i + 1, total + v);
            for (const ci of cellConstraints[i]) {
                mines[ci] -= v;
                open[ci] += 1;
            }
        }
    };
    visit(0, 0);
    if (aborted)
        return null;
    // Re-map per-cell counts to the group's cell order.
    for (const entry of result.values()) {
        const remapped = group.cells.map((cell) => entry.mineIn[index.get(cell)]);
        entry.mineIn = remapped;
    }
    return result;
}
/** Deductions from the arrangements of a group, restricted to the allowed mine counts. */
function groupDeductions(group, allowed) {
    const safe = [];
    const mines = [];
    if (!group.byCount)
        return { safe, mines };
    let total = 0;
    const mineIn = group.cells.map(() => 0);
    for (const [count, entry] of group.byCount) {
        if (!allowed(count))
            continue;
        total += entry.arrangements;
        entry.mineIn.forEach((n, i) => (mineIn[i] += n));
    }
    if (total === 0)
        return { safe, mines };
    group.cells.forEach((cell, i) => {
        if (mineIn[i] === 0)
            safe.push(cell);
        else if (mineIn[i] === total)
            mines.push(cell);
    });
    return { safe, mines };
}
/** Mine totals reachable by combining the given groups. */
function reachableSums(groups) {
    let sums = new Set([0]);
    for (const group of groups) {
        const next = new Set();
        for (const s of sums)
            for (const count of group.byCount.keys())
                next.add(s + count);
        sums = next;
    }
    return sums;
}
function mineCountStep(k, groups) {
    if (groups.some((group) => !group.byCount))
        return null;
    let known = 0;
    for (const m of k.mines)
        known += m;
    const left = k.totalMines - known;
    const inGroups = new Set();
    for (const group of groups)
        for (const cell of group.cells)
            inGroups.add(cell);
    const free = [];
    for (let cell = 0; cell < k.numbers.length; cell++) {
        if (isUnknown(k, cell) && !inGroups.has(cell))
            free.push(cell);
    }
    const fits = (sum) => left - sum >= 0 && left - sum <= free.length;
    const safe = [];
    const mines = [];
    groups.forEach((group, gi) => {
        const others = reachableSums(groups.filter((_, i) => i !== gi));
        const d = groupDeductions(group, (count) => [...others].some((s) => fits(count + s)));
        safe.push(...d.safe);
        mines.push(...d.mines);
    });
    const freeCounts = [...reachableSums(groups)].filter(fits).map((sum) => left - sum);
    if (free.length > 0 && freeCounts.length > 0) {
        if (Math.max(...freeCounts) === 0)
            safe.push(...free);
        else if (Math.min(...freeCounts) === free.length)
            mines.push(...free);
    }
    return step(4, safe, mines, []);
}
// --- Entry point -------------------------------------------------------------------------
/**
 * The next logical deduction with the easiest technique that finds one (up to
 * `maxTechnique`), or null if the position cannot be solved further without guessing.
 */
export function findStep(k, maxTechnique = 4, minTechnique = 1) {
    const constraints = buildConstraints(k);
    if (minTechnique <= 1) {
        for (const c of constraints) {
            const s = singleStep(c);
            if (s)
                return s;
        }
    }
    if (maxTechnique < 2)
        return null;
    if (minTechnique <= 2) {
        const s = findPairStep(constraints);
        if (s)
            return s;
    }
    if (maxTechnique < 3)
        return null;
    const groups = buildGroups(constraints);
    for (const group of groups) {
        const d = groupDeductions(group, () => true);
        const s = step(3, d.safe, d.mines, group.constraints.map((c) => c.source).sort((a, b) => a - b));
        if (s)
            return s;
    }
    if (maxTechnique < 4)
        return null;
    return mineCountStep(k, groups);
}
/**
 * Solves a board from its start cell like a player would. `counts` are the true adjacent
 * mine counts, `isMine` the true layout (used only to reveal numbers of cells proven safe).
 */
export function solveBoard(width, height, isMine, counts, start, totalMines) {
    const k = {
        width,
        height,
        numbers: new Int8Array(width * height).fill(-1),
        mines: new Uint8Array(width * height),
        totalMines,
    };
    const table = neighbourTable(width, height);
    let revealed = 0;
    const reveal = (cell) => {
        const stack = [cell];
        while (stack.length > 0) {
            const current = stack.pop();
            if (k.numbers[current] !== -1 || isMine[current])
                continue;
            k.numbers[current] = counts[current];
            revealed++;
            if (counts[current] === 0)
                for (const n of table[current])
                    if (k.numbers[n] === -1)
                        stack.push(n);
        }
    };
    reveal(start);
    const safeCells = width * height - totalMines;
    const grade = [0, 0, 0, 0];
    while (revealed < safeCells) {
        const s = allSingleSteps(k) ?? findStep(k, 4, 2);
        if (!s)
            return { solved: false, grade, knowledge: k };
        grade[s.technique - 1] += 1;
        for (const mine of s.mines)
            k.mines[mine] = 1;
        for (const cell of s.safe)
            reveal(cell);
    }
    return { solved: true, grade, knowledge: k };
}
