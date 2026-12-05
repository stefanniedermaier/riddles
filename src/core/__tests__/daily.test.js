import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { byStreak, dailyResult, dailySeed, dailySummary, dateKey, isDailyOnHome, isDateKey, recordDaily, setDailyClock, setDailyOnHome, today, } from '../daily';
beforeEach(() => localStorage.clear());
afterEach(() => setDailyClock());
describe('the day', () => {
    it('is the local date and changes at local midnight', () => {
        setDailyClock(() => new Date(2026, 10, 30, 23, 59, 59));
        expect(today()).toBe('2026-11-30');
        setDailyClock(() => new Date(2026, 11, 1, 0, 0, 1));
        expect(today()).toBe('2026-12-01');
        expect(dateKey(new Date(2027, 0, 5))).toBe('2027-01-05');
    });
    it('accepts only real dates', () => {
        expect(isDateKey('2026-11-30')).toBe(true);
        expect(isDateKey('2028-02-29')).toBe(true);
        expect(isDateKey('2026-02-29')).toBe(false);
        expect(isDateKey('2026-13-01')).toBe(false);
        expect(isDateKey('30.11.2026')).toBe(false);
        expect(isDateKey(20261130)).toBe(false);
    });
});
describe('dailySeed', () => {
    it('is the same for everyone on a day and differs between days, games and variants', () => {
        const seed = dailySeed('sudoku', 'medium', '2026-11-30');
        expect(dailySeed('sudoku', 'medium', '2026-11-30')).toBe(seed);
        expect(dailySeed('sudoku', 'medium', '2026-12-01')).not.toBe(seed);
        expect(dailySeed('links', 'medium', '2026-11-30')).not.toBe(seed);
        expect(dailySeed('sudoku', 'hard', '2026-11-30')).not.toBe(seed);
    });
});
describe('daily results', () => {
    it('count the first finished attempt for a time and the best of the day for a score', () => {
        expect(recordDaily('sudoku', '2026-11-30', { value: 90_000, kind: 'time', version: 1 })).toBe(true);
        expect(recordDaily('sudoku', '2026-11-30', { value: 60_000, kind: 'time', version: 1 })).toBe(false);
        expect(dailyResult('sudoku', '2026-11-30')?.value).toBe(90_000);
        recordDaily('caveflyer', '2026-11-30', { value: 500, kind: 'score', version: 1 });
        expect(recordDaily('caveflyer', '2026-11-30', { value: 400, kind: 'score', version: 1 })).toBe(false);
        expect(recordDaily('caveflyer', '2026-11-30', { value: 900, kind: 'score', version: 1 })).toBe(true);
        expect(dailyResult('caveflyer', '2026-11-30')?.value).toBe(900);
        expect(recordDaily('sudoku', 'tomorrow', { value: 1, kind: 'time', version: 1 })).toBe(false);
    });
    it('give days played and streaks across months', () => {
        const time = { value: 1000, kind: 'time', version: 1 };
        for (const date of ['2026-11-01', '2026-11-02', '2026-11-03', '2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01']) {
            recordDaily('links', date, time);
        }
        const summary = dailySummary('links', '2026-12-01');
        expect(summary).toMatchObject({ days: 7, current: 4, longest: 4 });
        expect(summary.recent[0].date).toBe('2026-12-01');
        // Today still open: the streak up to yesterday stands …
        expect(dailySummary('links', '2026-12-02').current).toBe(4);
        // … a missed day ends it.
        expect(dailySummary('links', '2026-12-03').current).toBe(0);
        expect(dailySummary('mines', '2026-12-01')).toMatchObject({ days: 0, current: 0, longest: 0, recent: [] });
    });
    it('keep the seed and the distance, so the daily can be shared later', () => {
        recordDaily('solitaire', '2026-11-30', { value: 95_000, kind: 'time', version: 2, seed: 123_456 });
        recordDaily('caveflyer', '2026-11-30', { value: 700, kind: 'score', version: 1, seed: 42, distance: 312 });
        expect(dailyResult('solitaire', '2026-11-30')).toEqual({ value: 95_000, kind: 'time', version: 2, seed: 123_456 });
        expect(dailyResult('caveflyer', '2026-11-30')).toMatchObject({ seed: 42, distance: 312 });
        // A broken seed makes the stored result invalid (it is dropped, like other broken data).
        localStorage.setItem('riddles:daily:v1', JSON.stringify({ links: { '2026-11-30': { value: 1, kind: 'time', version: 1, seed: -3 } } }));
        expect(dailyResult('links', '2026-11-30')).toBeUndefined();
    });
    it('ignore broken stored data', () => {
        localStorage.setItem('riddles:daily:v1', JSON.stringify({ sudoku: { '2026-11-30': { value: 'x' }, nonsense: {} }, links: 5 }));
        expect(dailyResult('sudoku', '2026-11-30')).toBeUndefined();
        expect(dailySummary('sudoku', '2026-11-30').days).toBe(0);
    });
});
describe('the home screen row', () => {
    it('lists the longest current streak first, ties in the given order', () => {
        const time = { value: 1000, kind: 'time', version: 1 };
        for (const date of ['2026-11-28', '2026-11-29'])
            recordDaily('links', date, time);
        for (const date of ['2026-11-27', '2026-11-28', '2026-11-29'])
            recordDaily('mines', date, time);
        // A streak that ended before yesterday does not count.
        recordDaily('pipes', '2026-11-20', time);
        const games = [{ id: 'sudoku' }, { id: 'pipes' }, { id: 'links' }, { id: 'mines' }];
        expect(byStreak(games, '2026-11-30').map((game) => game.id)).toEqual(['mines', 'links', 'sudoku', 'pipes']);
    });
    it('leaves out the games switched off in the settings', async () => {
        expect(isDailyOnHome('sudoku')).toBe(true);
        setDailyOnHome('sudoku', false);
        setDailyOnHome('sudoku', false);
        expect(isDailyOnHome('sudoku')).toBe(false);
        expect(isDailyOnHome('links')).toBe(true);
        await Promise.resolve(); // persistent refs write in a microtask
        expect(JSON.parse(localStorage.getItem('riddles:daily:home:v1'))).toEqual(['sudoku']);
        setDailyOnHome('sudoku', true);
        expect(isDailyOnHome('sudoku')).toBe(true);
    });
});
