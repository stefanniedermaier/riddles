import { beforeEach, describe, expect, it } from 'vitest';
import { getGame } from '@/games/registry';
import { saveSlot as minesSlot } from '@/games/mines/index';
import { runMigrations } from '../migrations';
import { defineSaveSlot } from '../saveSlot';
import { load, save } from '../storage';
const isCounter = (raw) => typeof raw === 'object' && raw !== null && Number.isInteger(raw.n);
describe('defineSaveSlot', () => {
    beforeEach(() => localStorage.clear());
    it('stores, loads, validates and clears one value', () => {
        const slot = defineSaveSlot('test:current:v1', isCounter);
        expect(slot.exists()).toBe(false);
        expect(slot.load()).toBeNull();
        slot.save({ n: 3 });
        expect(slot.exists()).toBe(true);
        expect(slot.load()).toEqual({ n: 3 });
        save('test:current:v1', { n: 'three' });
        expect(slot.exists()).toBe(false);
        expect(slot.load()).toBeNull();
        slot.clear();
        expect(load('test:current:v1', null)).toBeNull();
    });
    it('does not offer an invalid save on the home screen', () => {
        save(minesSlot.key, { puzzle: 'from an old version' });
        expect(getGame('mines').hasSavedGame()).toBe(false);
    });
});
describe('runMigrations', () => {
    beforeEach(() => localStorage.clear());
    it('keeps going when a step fails', () => {
        const ran = [];
        runMigrations([
            () => ran.push('a'),
            () => {
                throw new Error('broken');
            },
            () => ran.push('c'),
        ]);
        expect(ran).toEqual(['a', 'c']);
    });
    it('resets old Shapes level progress once (levels were rebuilt) and keeps the rest', () => {
        save('shapes:progress:v1', { unlocked: 7 });
        save('shapes:progress:v2', { level: 9 });
        save('shapes:current:levels:v1', { any: 'thing' });
        save('shapes:current:levels:v2', { any: 'thing' });
        save('shapes:current:zen:v1', { keep: true });
        const migrate = getGame('shapes').migrate;
        migrate();
        for (const key of ['shapes:progress:v1', 'shapes:progress:v2', 'shapes:current:levels:v1', 'shapes:current:levels:v2']) {
            expect(load(key, null)).toBeNull();
        }
        expect(load('shapes:current:zen:v1', null)).toEqual({ keep: true });
        // Idempotent: the new progress is never touched.
        save('shapes:progress:v3', { level: 4 });
        migrate();
        expect(load('shapes:progress:v3', null)).toEqual({ level: 4 });
    });
});
