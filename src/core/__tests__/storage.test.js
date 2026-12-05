import { beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { ImportError, MAX_IMPORT_SIZE, clearAll, flushPersistentRefs, exportData, has, importData, listKeys, load, parseExport, save, usePersistentRef, } from '../storage';
describe('storage', () => {
    beforeEach(() => {
        localStorage.clear();
        clearAll();
    });
    it('saves and loads JSON values with prefix', () => {
        save('a', { x: 1 });
        expect(localStorage.getItem('riddles:a')).toBe('{"x":1}');
        expect(load('a', null)).toEqual({ x: 1 });
        expect(has('a')).toBe(true);
    });
    it('falls back on missing, broken or rejected data', () => {
        expect(load('missing', 5)).toBe(5);
        localStorage.setItem('riddles:broken', '{nope');
        expect(load('broken', 'x')).toBe('x');
        save('num', 3);
        expect(load('num', 0, (raw) => (typeof raw === 'string' ? raw : undefined))).toBe(0);
    });
    it('persistent refs write back and are shared per key', async () => {
        const a = usePersistentRef('shared', { n: 1 });
        const b = usePersistentRef('shared', { n: 99 });
        expect(b).toBe(a);
        a.value.n = 2;
        await nextTick();
        expect(load('shared', null)).toEqual({ n: 2 });
    });
    it('round-trips export and import', () => {
        save('one', 1);
        save('two', { deep: [1, 2] });
        localStorage.setItem('other-app', 'keep');
        const file = exportData('1.2.3');
        expect(file.data).toEqual({ one: 1, two: { deep: [1, 2] } });
        clearAll();
        expect(listKeys()).toEqual([]);
        expect(localStorage.getItem('other-app')).toBe('keep');
        importData(parseExport(JSON.stringify(file)));
        expect(load('one', 0)).toBe(1);
        expect(load('two', null)).toEqual({ deep: [1, 2] });
    });
    it('rejects invalid import files', () => {
        expect(() => parseExport('nope')).toThrow(ImportError);
        expect(() => parseExport('{"app":"other","format":1,"data":{}}')).toThrow(ImportError);
        expect(() => parseExport('{"app":"riddles","format":2,"data":{}}')).toThrow(ImportError);
    });
    it('rejects oversized files, arrays as data and unsafe keys', () => {
        const wrap = (data) => JSON.stringify({ app: 'riddles', format: 1, version: '1', exportedAt: '', data });
        expect(() => parseExport(' '.repeat(MAX_IMPORT_SIZE + 1))).toThrow('too-large');
        expect(() => parseExport(wrap([1, 2]))).toThrow('wrong-format');
        expect(() => parseExport(wrap({ 'bad key!': 1 }))).toThrow('wrong-format');
        expect(() => parseExport(wrap({ ['x'.repeat(81)]: 1 }))).toThrow('wrong-format');
        expect(parseExport(wrap({ 'sudoku:current:v1': 1 })).data).toEqual({ 'sudoku:current:v1': 1 });
    });
    it('restores the previous data when an import does not fit', () => {
        save('keep', { old: true });
        const file = parseExport(JSON.stringify({ app: 'riddles', format: 1, version: '1', exportedAt: '', data: { a: 1, b: 2 } }));
        const original = Storage.prototype.setItem;
        const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (key, value) {
            if (key === 'riddles:b')
                throw new DOMException('full', 'QuotaExceededError');
            original.call(this, key, value);
        });
        try {
            expect(() => importData(file)).toThrow('storage-failed');
        }
        finally {
            spy.mockRestore();
        }
        expect(listKeys()).toEqual(['keep']);
        expect(load('keep', null)).toEqual({ old: true });
    });
    it('batches persistent-ref changes into one write and flushes on demand', async () => {
        const state = usePersistentRef('batched', { a: 0, b: 0 });
        const spy = vi.spyOn(Storage.prototype, 'setItem');
        state.value.a = 1;
        state.value.b = 2;
        expect(spy).not.toHaveBeenCalled();
        await Promise.resolve();
        expect(spy).toHaveBeenCalledTimes(1);
        state.value.a = 3;
        flushPersistentRefs();
        expect(load('batched', null)).toEqual({ a: 3, b: 2 });
        // The export sees pending changes too.
        state.value.b = 4;
        expect(exportData('1').data.batched).toEqual({ a: 3, b: 4 });
        spy.mockRestore();
    });
    it('drops pending writes when all data is cleared', async () => {
        const state = usePersistentRef('dropped', { n: 0 });
        state.value.n = 1;
        clearAll();
        await Promise.resolve();
        expect(has('dropped')).toBe(false);
    });
});
