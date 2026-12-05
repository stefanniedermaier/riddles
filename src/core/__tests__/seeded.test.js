import { beforeEach, describe, expect, it } from 'vitest';
import { decodeSeed, encodeSeed, moveOrigin, originOf, setOrigin } from '../seeded';
beforeEach(() => localStorage.clear());
describe('seeds in links', () => {
    it('round-trip in base 36 and reject anything else', () => {
        for (const seed of [0, 1, 42, 123_456_789, 0xffffffff])
            expect(decodeSeed(encodeSeed(seed))).toBe(seed);
        expect(encodeSeed(0xffffffff)).toBe('1z141z3');
        expect(decodeSeed('1z141z4')).toBeUndefined();
        expect(decodeSeed('ABC')).toBeUndefined();
        expect(decodeSeed('12345678')).toBeUndefined();
        expect(decodeSeed(undefined)).toBeUndefined();
    });
});
describe('the origin of a puzzle', () => {
    it('belongs to its seed only', () => {
        setOrigin('links', { seed: 7, variant: 'easy', daily: '2026-11-30', friend: { result: '1:02', kind: 'time' } });
        expect(originOf('links', 7)?.daily).toBe('2026-11-30');
        expect(originOf('links', 8)).toBeNull();
        expect(originOf('links', undefined)).toBeNull();
        expect(originOf('mines', 7)).toBeNull();
    });
    it('moves with a card game turning the daily seed into its deal', () => {
        setOrigin('solitaire', { seed: 7, variant: 'draw1', daily: '2026-11-30' });
        moveOrigin('solitaire', 7, 99);
        expect(originOf('solitaire', 7)).toBeNull();
        expect(originOf('solitaire', 99)?.daily).toBe('2026-11-30');
    });
    it('ignores broken stored data', () => {
        localStorage.setItem('riddles:shared:origin:v1', JSON.stringify({ links: { seed: 'x' }, mines: { seed: 3, variant: 'easy', daily: 'today' } }));
        expect(originOf('links', 3)).toBeNull();
        expect(originOf('mines', 3)).toBeNull();
    });
});
