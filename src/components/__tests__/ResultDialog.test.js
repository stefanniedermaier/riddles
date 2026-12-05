import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';
import { nextTick } from 'vue';
import { settings } from '@/core/settings';
import ResultDialog from '../ResultDialog.vue';
const panel = () => document.querySelector('[role="dialog"]');
const rows = [{ label: 'Score', value: '120' }];
describe('ResultDialog', () => {
    afterEach(() => {
        document.body.innerHTML = '';
        delete document.documentElement.dataset.game;
    });
    it("wears a puzzle's banner: game colour, motif and logo", async () => {
        settings.value.locale = 'en';
        const wrapper = mount(ResultDialog, { props: { open: true, title: 'Solved!', rows, game: 'sudoku' }, attachTo: document.body });
        await nextTick();
        expect(panel().classList).toContain('result-panel--banner');
        expect(panel().style.getPropertyValue('--result-game')).toBe('var(--game-sudoku)');
        expect(panel().style.getPropertyValue('--band-tile')).toMatch(/^url\("data:image\/svg\+xml,/);
        expect(panel().querySelector('.result__band svg')).not.toBeNull();
        wrapper.unmount();
    });
    it("takes a game's own scene, also when the game comes from the page", async () => {
        document.documentElement.dataset.game = 'bubbles';
        const wrapper = mount(ResultDialog, { props: { open: true, title: 'Level complete!', rows }, attachTo: document.body });
        await nextTick();
        expect(panel().classList).toContain('result-panel--scene');
        expect(panel().classList).toContain('result-panel--bubbles');
        expect(panel().style.getPropertyValue('--color-accent')).toBe('#4ff3ff');
        wrapper.unmount();
        // The card games share the felt.
        const cards = mount(ResultDialog, { props: { open: true, title: 'Solved!', rows, game: 'spider' }, attachTo: document.body });
        await nextTick();
        expect(panel().classList).toContain('result-panel--cards');
        cards.unmount();
    });
    it('stays plain without a known game', async () => {
        const wrapper = mount(ResultDialog, { props: { open: true, title: 'Solved!', rows }, attachTo: document.body });
        await nextTick();
        expect(panel().classList).not.toContain('result-panel');
        expect(panel().querySelector('.result__band')).toBeNull();
        wrapper.unmount();
    });
});
