import { describe, expect, it } from 'vitest';
import { FEATURE_START, createLevelField, getLevel, goalStatus, goalsMet, } from '../levels';
import { geometryProblems } from '../shapes';
import { BELT, cellCount, emptyField, exitCells, isPlayable } from '../types';
const none = () => ({ collected: [0, 0, 0, 0, 0, 0], specials: 0, items: 0 });
const count = (values) => values.filter((v) => v > 0).length;
describe('levels', () => {
    it('is deterministic and never ends', () => {
        expect(getLevel(12)).toEqual(getLevel(12));
        expect(getLevel(12)).not.toEqual(getLevel(13));
        expect(getLevel(5000).level).toBe(5000);
    });
    it('has sane parameters and layouts for many levels', () => {
        const problems = [];
        const check = (ok, message) => {
            if (!ok)
                problems.push(message);
        };
        for (let n = 1; n <= 300; n++) {
            const def = getLevel(n);
            const { layout } = def;
            check(def.level === n, `L${n}: level number`);
            check(def.kinds === (n <= 5 ? 5 : 6), `L${n}: kinds`);
            check(def.moves >= 12 && def.moves <= 40, `L${n}: moves ${def.moves}`);
            check(def.goals.length >= 1 && def.goals.length <= 3, `L${n}: goal count`);
            check(def.moveBonus > 0, `L${n}: move bonus`);
            if (def.features.length === 0) {
                check(def.goals[0].type === 'score', `L${n}: classic levels start with a score goal`);
                const collects = def.goals.filter((g) => g.type === 'collect');
                for (const goal of collects) {
                    check(goal.kind < def.kinds && goal.count > 0, `L${n}: collect goal`);
                    check(goal.count <= def.moves * 3, `L${n}: collect goal reachable`);
                }
                check(new Set(collects.map((g) => g.kind)).size === collects.length, `L${n}: distinct kinds`);
                const specials = def.goals.filter((g) => g.type === 'specials');
                for (const goal of specials)
                    check(goal.count <= 3, `L${n}: specials goal`);
            }
            const { geo } = def;
            check(geometryProblems(geo).length === 0, `L${n}: geometry ${geometryProblems(geo).join(', ')}`);
            check(def.shape === 'classic' || n >= 4, `L${n}: shaped board too early`);
            const exits = new Set(exitCells(geo));
            const layers = [
                layout.crates,
                layout.chains,
                layout.targets,
                layout.pots,
                layout.weeds,
                layout.hives,
                layout.belts,
            ];
            for (const values of layers)
                check(values.length === cellCount(geo), `L${n}: layer length`);
            for (let cell = 0; cell < cellCount(geo); cell++) {
                const row = Math.floor(cell / geo.width);
                const mirror = row * geo.width + (geo.width - 1 - (cell % geo.width));
                const used = layers.map((values) => values[cell]).filter((v) => v > 0);
                check(used.length <= 1, `L${n}: overlapping obstacles on ${cell}`);
                check(used.length === 0 || isPlayable(geo, cell), `L${n}: obstacle on a void cell ${cell}`);
                for (const values of [layout.crates, layout.chains, layout.targets, layout.weeds, layout.hives]) {
                    check(values[mirror] === values[cell], `L${n}: layout not symmetric at ${cell}`);
                }
                check((layout.pots[mirror] > 0) === (layout.pots[cell] > 0), `L${n}: pots not symmetric`);
                check(layout.pots[cell] <= def.kinds, `L${n}: pot kind`);
                // Nothing fixed blocks an exit cell (drop items must be collected there).
                const fixed = layout.crates[cell] + layout.chains[cell] + layout.pots[cell] + layout.weeds[cell] + layout.hives[cell];
                check(!exits.has(cell) || fixed === 0, `L${n}: obstacle on an exit cell`);
                check(!exits.has(cell) || layout.belts[cell] === 0, `L${n}: belt on an exit cell`);
                check(layout.crates[cell] <= 2, `L${n}: crate hit points`);
                check(layout.targets[cell] <= 2, `L${n}: target layers`);
                check(layout.hives[cell] <= 5, `L${n}: hive fill`);
            }
            // Belts form closed loops: every belt cell is entered by exactly one other belt cell.
            const entered = new Map();
            layout.belts.forEach((dir, cell) => {
                if (dir === 0)
                    return;
                const to = dir === BELT.up ? cell - geo.width : dir === BELT.down ? cell + geo.width : dir === BELT.right ? cell + 1 : cell - 1;
                check(layout.belts[to] > 0, `L${n}: belt leads off the loop at ${cell}`);
                entered.set(to, (entered.get(to) ?? 0) + 1);
            });
            for (const [cell, times] of entered)
                check(times === 1, `L${n}: belt cell ${cell} entered ${times}×`);
            check(def.features.includes('belts') === layout.belts.some((v) => v > 0), `L${n}: belts feature`);
            // Goals match the layout.
            const sum = (values) => values.reduce((a, b) => a + b, 0);
            const expected = {
                targets: sum(layout.targets),
                crates: count(layout.crates),
                chains: count(layout.chains),
                pots: count(layout.pots),
                weeds: count(layout.weeds),
                hives: count(layout.hives),
                items: layout.items,
            };
            for (const goal of def.goals) {
                if (goal.type in expected && 'count' in goal) {
                    check(goal.count === expected[goal.type], `L${n}: ${goal.type} goal count`);
                }
            }
            for (const [type, value] of Object.entries(expected)) {
                check(value === 0 || def.goals.some((goal) => goal.type === type), `L${n}: ${type} without goal`);
            }
            check(def.features.includes('items') === layout.items > 0, `L${n}: items feature`);
            for (const cell of layout.itemStart) {
                check(isPlayable(geo, cell), `L${n}: item start on a void`);
                check(layout.crates[cell] + layout.chains[cell] === 0, `L${n}: item start blocked`);
            }
        }
        expect(problems).toEqual([]);
    });
    it('introduces each obstacle type on its own level', () => {
        for (const [feature, level] of Object.entries(FEATURE_START)) {
            const def = getLevel(level);
            expect(def.features).toEqual(feature === 'belts' ? ['targets', 'belts'] : [feature]);
            // Only one thing is new: introductions play on the classic board.
            expect(def.shape).toBe('classic');
        }
        expect(getLevel(4).shape).not.toBe('classic');
        const shaped = Array.from({ length: 60 }, (_, i) => getLevel(i + 4)).filter((d) => d.shape !== 'classic');
        expect(shaped.length).toBeGreaterThan(18);
        expect(getLevel(1).features).toEqual([]);
        expect(getLevel(2).features).toEqual([]);
        // No obstacle type appears before its introduction.
        for (let n = 1; n < 40; n++) {
            for (const feature of getLevel(n).features) {
                expect(n).toBeGreaterThanOrEqual(FEATURE_START[feature]);
            }
        }
    });
    it('evaluates classic goals', () => {
        const def = getLevel(2);
        expect(def.features).toEqual([]);
        const target = def.goals[0].target;
        const all = { collected: [99, 99, 99, 99, 99, 99], specials: 9, items: 0 };
        expect(goalsMet(def, target, all)).toBe(true);
        expect(goalsMet(def, target - 1, all)).toBe(false);
        expect(goalStatus(def, 0, none()).every((s) => !s.done && s.current === 0)).toBe(true);
    });
    it('evaluates obstacle goals from the field', () => {
        const def = getLevel(FEATURE_START.targets);
        const field = createLevelField(def);
        const [status] = goalStatus(def, 0, none(), field);
        expect(status.goal.type).toBe('targets');
        expect(status.current).toBe(0);
        const cleared = { ...field, targets: field.targets.map(() => 0) };
        expect(goalsMet(def, 0, none(), cleared)).toBe(true);
        expect(goalsMet(def, 0, none(), { ...emptyField(), targets: field.targets })).toBe(false);
        const items = getLevel(FEATURE_START.items);
        const itemField = createLevelField(items);
        expect(itemField.itemsPending).toBe(items.layout.items - items.layout.itemStart.length);
        expect(goalsMet(items, 0, { ...none(), items: items.layout.items }, itemField)).toBe(true);
    });
});
