import { describe, expect, it } from 'vitest';
import { compareCodeUnits } from '../compare';
describe('compareCodeUnits', () => {
    it('sorts like sort() without a comparator, independent of the language', () => {
        const words = ['b', 'a', 'B', 'ä', '10', '9', '2026-12-02', '2026-01-31', 'a'];
        expect([...words].sort(compareCodeUnits)).toEqual([...words].sort());
        expect(compareCodeUnits('a', 'a')).toBe(0);
        expect(compareCodeUnits('Z', 'a')).toBeLessThan(0);
    });
});
