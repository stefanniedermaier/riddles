import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { settings } from '@/core/settings';
import { recordFinish, recordStart, resetStats } from '@/core/stats';
import { poolOf } from '../generate';
import { saveSlotOf } from '../index';
import { generatePuzzle } from '../logic/generator';
import { sudokuSettings } from '../settings';
import SudokuLobby from '../SudokuLobby.vue';
const Empty = { template: '<div />' };
async function mountLobby(path = '/sudoku') {
    vi.spyOn(poolOf('classic'), 'warm').mockImplementation(() => { });
    vi.spyOn(poolOf('mini'), 'warm').mockImplementation(() => { });
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/', component: Empty },
            { path: '/sudoku', name: 'sudoku', component: SudokuLobby },
            { path: '/sudoku/play', name: 'sudoku-play', component: Empty },
        ],
    });
    await router.push(path);
    const wrapper = mount(SudokuLobby, { global: { plugins: [router] } });
    return { wrapper, router };
}
describe('SudokuLobby', () => {
    beforeEach(() => {
        localStorage.clear();
        resetStats();
        settings.value.locale = 'en';
        sudokuSettings.value.lastMode = 'classic';
    });
    it('lists the difficulties of the chosen grid with their best times', async () => {
        recordStart('sudoku', 'mini-easy');
        recordFinish('sudoku', 'mini-easy', { timeMs: 65000 });
        const { wrapper } = await mountLobby();
        expect(wrapper.findAll('.choice')).toHaveLength(4);
        expect(wrapper.find('.choice__detail').text()).toBe('Not solved yet');
        await wrapper.findAll('[role="radio"]')[1].trigger('click');
        expect(wrapper.findAll('.choice')).toHaveLength(3);
        expect(wrapper.find('.choice__detail').text()).toBe('Best 1:05');
        expect(wrapper.find('.choice__meta').exists()).toBe(false);
    });
    it('continues and starts games of the chosen grid', async () => {
        sudokuSettings.value.lastMode = 'mini';
        const puzzle = generatePuzzle('easy', 1, { size: 6 });
        const values = puzzle.givens.slice();
        saveSlotOf('mini').save({ puzzle, values, notes: values.map(() => 0), elapsedMs: 0, hintsUsed: 0, selected: null });
        const { wrapper, router } = await mountLobby();
        expect(wrapper.text()).toContain('6×6 · Easy · 0:00');
        await wrapper.findAll('.choice')[1].trigger('click');
        await flushPromises();
        // A running game: a confirm comes first, nothing starts yet.
        expect(router.currentRoute.value.name).toBe('sudoku');
        // The classic grid has no running game; the mini one stays above the switch, with its size.
        await wrapper.findAll('[role="radio"]')[0].trigger('click');
        const html = wrapper.html();
        expect(html.indexOf('6×6 · Easy · 0:00')).toBeLessThan(html.indexOf('role="radiogroup"'));
        await wrapper.find('.continue').trigger('click');
        await flushPromises();
        expect(router.currentRoute.value.query).toEqual({ mode: 'mini' });
        await router.push('/sudoku');
        await wrapper.findAll('.choice')[2].trigger('click');
        await flushPromises();
        expect(router.currentRoute.value.query).toEqual({ new: 'hard' });
    });
    it('offers the daily puzzle on both grids', async () => {
        const { wrapper, router } = await mountLobby();
        // The daily card comes with the lazily loaded game registry.
        await vi.waitFor(() => expect(wrapper.find('.note--daily').exists()).toBe(true));
        const buttons = wrapper.findAll('.note--daily button');
        expect(buttons.map((button) => button.text())).toEqual(['Play 9×9', 'Play 6×6']);
        await buttons[1].trigger('click');
        await flushPromises();
        const query = router.currentRoute.value.query;
        expect(query).toMatchObject({ mode: 'mini', new: 'medium' });
        expect(query.seed).toBeTruthy();
        expect(query.daily).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });
    it('opens a mini challenge on the mini grid', async () => {
        const { wrapper } = await mountLobby('/sudoku?challenge=mini-medium');
        expect(sudokuSettings.value.lastMode).toBe('mini');
        expect(wrapper.find('.choice--challenge').text()).toContain('Medium');
    });
});
