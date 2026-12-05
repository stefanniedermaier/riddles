import { beforeEach, describe, expect, it } from 'vitest';
import { releaseNotes } from '../releaseNotes';
import { clearAll, load, save } from '../storage';
import { compareVersions, dismissWhatsNew, initWhatsNew, notesBetween, pendingNotes } from '../whatsNew';
const note = (version, items = [`news of ${version}`]) => ({
    version,
    date: '2026-01-01',
    en: items,
    de: items,
});
const NOTES = [note('0.3.0'), note('0.2.1', []), note('0.2.0'), note('0.1.0')];
const versionsOf = (notes) => notes.map((n) => n.version);
describe('compareVersions', () => {
    it('compares numerically, part by part', () => {
        expect(compareVersions('0.10.0', '0.9.1')).toBeGreaterThan(0);
        expect(compareVersions('1.0.0', '1.0.0')).toBe(0);
        expect(compareVersions('1.2.3', '1.2.4')).toBeLessThan(0);
        expect(compareVersions('1.2.3-beta.1', '1.2.3')).toBe(0);
    });
});
describe('notesBetween', () => {
    it('lists every version after the old one up to the new one, newest first', () => {
        expect(versionsOf(notesBetween(NOTES, '0.1.0', '0.3.0'))).toEqual(['0.3.0', '0.2.0']);
    });
    it('skips versions without notes', () => {
        expect(notesBetween(NOTES, '0.2.0', '0.2.1')).toEqual([]);
    });
    it('without an old version lists only the current one', () => {
        expect(versionsOf(notesBetween(NOTES, null, '0.2.0'))).toEqual(['0.2.0']);
    });
});
describe('initWhatsNew', () => {
    beforeEach(() => {
        clearAll();
        pendingNotes.value = [];
    });
    it('shows nothing on a fresh install and remembers the version', async () => {
        await initWhatsNew('0.17.0');
        expect(pendingNotes.value).toEqual([]);
        expect(load('app:seenVersion', null)).toBe('0.17.0');
    });
    it('shows the notes since the last seen version after an update', async () => {
        save('app:seenVersion', '0.15.0');
        await initWhatsNew('0.17.0');
        expect(versionsOf(pendingNotes.value)).toEqual(['0.17.0', '0.16.1']);
        // Seen only once the dialog is closed.
        expect(load('app:seenVersion', null)).toBe('0.15.0');
        dismissWhatsNew('0.17.0');
        expect(pendingNotes.value).toEqual([]);
        expect(load('app:seenVersion', null)).toBe('0.17.0');
    });
    it('shows the current notes to players from before the feature', async () => {
        save('settings', { locale: 'de' });
        await initWhatsNew('0.17.0');
        expect(versionsOf(pendingNotes.value)).toEqual(['0.17.0']);
    });
    it('shows nothing when the version did not change', async () => {
        save('app:seenVersion', '0.17.0');
        await initWhatsNew('0.17.0');
        expect(pendingNotes.value).toEqual([]);
    });
});
describe('release notes', () => {
    it('have an entry for the current version', () => {
        expect(releaseNotes.map((n) => n.version)).toContain(__APP_VERSION__);
    });
    it('are sorted newest first, unique and in both languages', () => {
        const versions = releaseNotes.map((n) => n.version);
        expect(new Set(versions).size).toBe(versions.length);
        for (let i = 1; i < versions.length; i++) {
            expect(compareVersions(versions[i - 1], versions[i])).toBeGreaterThan(0);
        }
        for (const entry of releaseNotes) {
            expect(entry.version).toMatch(/^\d+\.\d+\.\d+$/);
            expect(entry.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
            expect(entry.de.length, `German notes of ${entry.version}`).toBe(entry.en.length);
        }
    });
});
