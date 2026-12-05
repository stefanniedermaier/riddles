import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it } from 'vitest';
import { settings } from '@/core/settings';
import { gameLayout, normalizeLayout, visibleGames } from '@/games/layout';
import GameOrderList from '../GameOrderList.vue';
const names = (wrapper) => wrapper.findAll('.order__name').map((el) => el.text());
describe('GameOrderList', () => {
    beforeEach(() => {
        settings.value.locale = 'en';
        gameLayout.value = normalizeLayout(null);
    });
    it('lists all games in the stored order', () => {
        gameLayout.value = normalizeLayout({ order: ['shapes', 'sudoku'] });
        const wrapper = mount(GameOrderList);
        expect(names(wrapper)).toEqual(['Shapes', 'Sudoku', 'Stars', 'Links', 'Nonogram', 'Arrows', 'Merge', 'Blocks', 'Snake', 'Bubbles', 'Cave Flyer', 'Tilt Maze', 'Mines', 'Pipes', 'Water Sort', 'Code Breaker', 'Solitaire', 'Spider', 'FreeCell', 'TriPeaks']);
    });
    it('moves a game with the arrow keys on its handle and announces it', async () => {
        const wrapper = mount(GameOrderList, { attachTo: document.body });
        await wrapper.findAll('.order__handle')[0].trigger('keydown', { key: 'ArrowDown' });
        await flushPromises();
        expect(names(wrapper).slice(0, 2)).toEqual(['Stars', 'Sudoku']);
        expect(wrapper.text()).toContain('Sudoku moved to position 2.');
        await wrapper.findAll('.order__handle')[1].trigger('keydown', { key: 'ArrowUp' });
        expect(names(wrapper).slice(0, 2)).toEqual(['Sudoku', 'Stars']);
        wrapper.unmount();
    });
    it('moves a game with its up/down buttons, announces it and keeps the focus on the row', async () => {
        const wrapper = mount(GameOrderList, { attachTo: document.body });
        const row = (id) => wrapper.find(`.order__list [data-game="${id}"]`);
        expect(row('sudoku').find('.order__step--up').attributes('disabled')).toBeDefined();
        expect(row('sudoku').find('.order__step--down').attributes('aria-label')).toBe('Move Sudoku down');
        await row('sudoku').find('.order__step--down').trigger('click');
        await flushPromises();
        expect(names(wrapper).slice(0, 2)).toEqual(['Stars', 'Sudoku']);
        expect(wrapper.text()).toContain('Sudoku moved to position 2.');
        expect(document.activeElement).toBe(row('sudoku').find('.order__step--down').element);
        // Back to the top: the up button is disabled there, so the focus moves to "down".
        await row('sudoku').find('.order__step--up').trigger('click');
        await flushPromises();
        expect(names(wrapper)[0]).toBe('Sudoku');
        expect(document.activeElement).toBe(row('sudoku').find('.order__step--down').element);
        wrapper.unmount();
    });
    it('reorders by dragging the handle', async () => {
        const wrapper = mount(GameOrderList, { attachTo: document.body });
        const list = wrapper.find('.order__list').element;
        list.getBoundingClientRect = () => ({ top: 0, height: 60 * names(wrapper).length });
        for (const row of wrapper.findAll('.order__row')) {
            const index = Number(names(wrapper).indexOf(row.find('.order__name').text()));
            row.element.getBoundingClientRect = () => ({ top: index * 60, height: 60 });
        }
        const handle = wrapper.findAll('.order__handle')[0];
        await handle.trigger('pointerdown', { pointerId: 1, clientY: 30, button: 0 });
        window.dispatchEvent(new PointerEvent('pointermove', { pointerId: 1, clientY: 160 })); // near slot 2
        window.dispatchEvent(new PointerEvent('pointerup', { pointerId: 1, clientY: 160 }));
        await flushPromises();
        expect(names(wrapper)).toEqual(['Stars', 'Links', 'Sudoku', 'Nonogram', 'Arrows', 'Shapes', 'Merge', 'Blocks', 'Snake', 'Bubbles', 'Cave Flyer', 'Tilt Maze', 'Mines', 'Pipes', 'Water Sort', 'Code Breaker', 'Solitaire', 'Spider', 'FreeCell', 'TriPeaks']);
        wrapper.unmount();
    });
    it('hides games via the switch but never the last enabled one', async () => {
        const wrapper = mount(GameOrderList);
        const toggle = (id) => wrapper.find(`[data-game="${id}"] input[role="switch"]`);
        for (const id of gameLayout.value.order.slice(1))
            await toggle(id).setValue(false);
        expect(visibleGames.value.map((game) => game.id)).toEqual(['sudoku']);
        expect(toggle('sudoku').attributes('disabled')).toBeDefined();
        await toggle('links').setValue(true);
        expect(visibleGames.value.map((game) => game.id)).toEqual(['sudoku', 'links']);
    });
    it('moves hidden games into a collapsible list below the sortable one', async () => {
        gameLayout.value = normalizeLayout({ disabled: ['crowns', 'mines'] });
        const wrapper = mount(GameOrderList);
        const sortable = wrapper.find('.order__list:not(.order__list--hidden)');
        expect(sortable.findAll('.order__name').map((el) => el.text())).not.toContain('Stars');
        expect(sortable.findAll('.order__handle')).toHaveLength(18);
        const hidden = wrapper.find('details.order__hidden');
        expect(hidden.attributes('open')).toBeUndefined();
        expect(hidden.find('summary').text()).toContain('Hidden games (2)');
        expect(hidden.findAll('.order__name').map((el) => el.text())).toEqual(['Stars', 'Mines']);
        // Showing a game again puts it back at its old place.
        await hidden.find('[data-game="crowns"] input[role="switch"]').setValue(true);
        expect(names(wrapper).slice(0, 3)).toEqual(['Sudoku', 'Stars', 'Links']);
        expect(wrapper.find('details.order__hidden').text()).toContain('Hidden games (1)');
    });
});
