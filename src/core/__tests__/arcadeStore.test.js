import { beforeEach, describe, expect, it } from 'vitest';
import { ref } from 'vue';
import { defineBestSpeeds, defineSpeedSetting, useLevelProgress } from '../arcadeStore';
import { settings } from '../settings';
import { flushPersistentRefs, load, save } from '../storage';
import { defineParsedSlot, defineVariantSlots } from '../saveSlot';
const SPEEDS = ['slow', 'fast'];
const isSpeed = (value) => SPEEDS.includes(value);
describe('arcade stores', () => {
    beforeEach(() => {
        localStorage.clear();
        settings.value.locale = 'en';
    });
    it('level progress keeps the furthest level and reads older saves', () => {
        save('test:progress:v1', { level: 3, stars: [1, 2] });
        const { progress, recordWin } = useLevelProgress('test:progress:v1');
        expect(progress.value).toEqual({ level: 3 });
        recordWin(1);
        expect(progress.value.level).toBe(3);
        recordWin(3);
        flushPersistentRefs();
        expect(load('test:progress:v1', null)).toEqual({ level: 4 });
    });
    it('best speeds are kept per mode, unknown values dropped', () => {
        save('test:records:v1', { a: 'fast', b: 'warp' });
        const { bestSpeeds, recordBestSpeed } = defineBestSpeeds('test:records:v1', ['a', 'b'], isSpeed);
        expect(bestSpeeds.value).toEqual({ a: 'fast', b: null });
        recordBestSpeed('b', 'slow');
        flushPersistentRefs();
        expect(load('test:records:v1', null)).toEqual({ a: 'fast', b: 'slow' });
    });
    it('the speed setting falls back on an unknown value and writes the settings', () => {
        const store = ref({ speed: 'warp', other: true });
        const { chosenSpeed, speedOptions } = defineSpeedSetting(store, 'snake', SPEEDS, isSpeed, 'slow');
        expect(chosenSpeed.value).toBe('slow');
        chosenSpeed.value = 'fast';
        expect(store.value).toEqual({ speed: 'fast', other: true });
        expect(speedOptions.value.map((option) => option.label)).toEqual(['Slow', 'Fast']);
    });
    it('parsed and per-variant slots validate, normalise and clear', () => {
        const parse = (raw, variant) => typeof raw === 'object' && raw !== null && raw.v === variant ? { v: variant, n: 1 } : undefined;
        const slots = defineVariantSlots((variant) => `test:current:${variant}:v1`, parse);
        expect(slots('a')).toBe(slots('a'));
        save('test:current:a:v1', { v: 'a' });
        save('test:current:b:v1', { v: 'a' });
        expect(slots('a').load()).toEqual({ v: 'a', n: 1 });
        expect(slots('b').exists()).toBe(false);
        slots('a').clear();
        expect(slots('a').load()).toBeNull();
        const single = defineParsedSlot('test:single:v1', (raw) => (raw === 1 ? 1 : null));
        single.save(1);
        expect(single.load()).toBe(1);
    });
});
