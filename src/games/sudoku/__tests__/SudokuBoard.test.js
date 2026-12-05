import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { settings } from '@/core/settings';
import NumberPad from '../NumberPad.vue';
import SudokuBoard from '../SudokuBoard.vue';
const empty = new Array(36).fill(0);
function mountBoard(selected = null) {
    settings.value.locale = 'en';
    return mount(SudokuBoard, {
        attachTo: document.body,
        props: { givens: empty, values: empty, notes: empty, selected, highlightPeers: true, highlightSameDigits: true },
    });
}
describe('SudokuBoard', () => {
    it('selects a cell on click (screen readers, Space and Enter activate it this way)', async () => {
        const wrapper = mountBoard();
        await wrapper.find('[data-cell="7"]').trigger('click');
        expect(wrapper.emitted('select')).toEqual([[7]]);
        wrapper.unmount();
    });
    it('has one tab stop: the selected cell, else the first', async () => {
        const wrapper = mountBoard();
        const tabStops = () => wrapper.findAll('[tabindex="0"]').map((cell) => cell.attributes('data-cell'));
        expect(tabStops()).toEqual(['0']);
        await wrapper.setProps({ selected: 9 });
        expect(tabStops()).toEqual(['9']);
        expect(wrapper.findAll('[tabindex="-1"]')).toHaveLength(35);
        wrapper.unmount();
    });
    it('moves the focus with the selection while the focus is in the board', async () => {
        const wrapper = mountBoard(0);
        wrapper.find('[data-cell="0"]').element.focus();
        await wrapper.setProps({ selected: 1 });
        await wrapper.vm.$nextTick();
        expect(document.activeElement).toBe(wrapper.find('[data-cell="1"]').element);
        document.activeElement.blur();
        await wrapper.setProps({ selected: 2 });
        await wrapper.vm.$nextTick();
        expect(document.activeElement).toBe(document.body);
        wrapper.unmount();
    });
});
describe('NumberPad', () => {
    it('names each key starting with its visible digit', () => {
        settings.value.locale = 'en';
        const wrapper = mount(NumberPad, { props: { counts: [0, 2, 0, 0, 0, 0, 0, 0, 0, 0], notesMode: false } });
        expect(wrapper.find('.pad__key').attributes('aria-label')).toBe('1, 7 left');
    });
});
