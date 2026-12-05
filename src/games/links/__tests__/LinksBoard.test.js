import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import LinksBoard from '../LinksBoard.vue';
import { SMALL } from '../logic/__tests__/helpers';
function mountBoard() {
    const wrapper = mount(LinksBoard, {
        props: {
            size: 3,
            endpoints: SMALL.endpoints,
            paths: [[0, 1], [], []],
            connected: [false, false, false],
        },
    });
    const el = wrapper.find('.links-board').element;
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 306, height: 306, right: 306, bottom: 306, x: 0, y: 0 });
    Object.defineProperty(el, 'clientLeft', { value: 3 });
    Object.defineProperty(el, 'clientTop', { value: 3 });
    Object.defineProperty(el, 'clientWidth', { value: 300 });
    Object.defineProperty(el, 'clientHeight', { value: 300 });
    return wrapper;
}
const at = (x, y) => ({ clientX: x, clientY: y, pointerId: 1 });
describe('LinksBoard', () => {
    it('renders cells, dots and lines', () => {
        const wrapper = mountBoard();
        expect(wrapper.findAll('.cell')).toHaveLength(9);
        expect(wrapper.findAll('.dot')).toHaveLength(6);
        expect(wrapper.findAll('.line')).toHaveLength(1);
        expect(wrapper.find('.cell[data-cell="1"]').attributes('style')).toContain('color-mix');
    });
    it('emits start/move/end using the content box (border excluded)', async () => {
        const wrapper = mountBoard();
        const board = wrapper.find('.links-board');
        await board.trigger('pointerdown', at(50, 50)); // cell 0
        await board.trigger('pointermove', at(104, 50)); // x = 101 → column 1
        await board.trigger('pointermove', at(110, 50)); // same cell – no event
        await board.trigger('pointermove', at(104, 160)); // cell 4
        await board.trigger('pointerup', at(104, 160));
        expect(wrapper.emitted('start')).toEqual([[0]]);
        expect(wrapper.emitted('move')).toEqual([[1], [4]]);
        expect(wrapper.emitted('end')).toHaveLength(1);
    });
    it('draws with the keyboard: Enter starts, arrows extend, Enter ends', async () => {
        const wrapper = mountBoard();
        const board = wrapper.find('.links-board');
        expect(board.attributes('tabindex')).toBe('0');
        expect(wrapper.find('.cell[data-cell="0"]').attributes('aria-label')).toBe('Row 1, column 1, dot A');
        await board.trigger('keydown', { key: 'ArrowRight' }); // cursor without drawing: no event
        expect(wrapper.emitted('move')).toBeUndefined();
        await board.trigger('keydown', { key: 'ArrowLeft' });
        await board.trigger('keydown', { key: 'Enter' });
        await board.trigger('keydown', { key: 'ArrowDown' });
        await board.trigger('keydown', { key: 'ArrowRight' });
        await board.trigger('keydown', { key: ' ' });
        expect(wrapper.emitted('start')).toEqual([[0]]);
        expect(wrapper.emitted('move')).toEqual([[3], [4]]);
        expect(wrapper.emitted('end')).toHaveLength(1);
    });
    it('prefers browser hit testing when available', async () => {
        const wrapper = mountBoard();
        const target = wrapper.find('[data-cell="8"]').element;
        const original = document.elementFromPoint;
        document.elementFromPoint = () => target;
        try {
            await wrapper.find('.links-board').trigger('pointerdown', at(5, 5));
            expect(wrapper.emitted('start')).toEqual([[8]]);
        }
        finally {
            document.elementFromPoint = original;
        }
    });
    it('shows letters on dots when enabled', async () => {
        const wrapper = mountBoard();
        expect(wrapper.find('.dot__label').exists()).toBe(false);
        await wrapper.setProps({ showLabels: true });
        expect(wrapper.findAll('.dot__label').map((l) => l.text())).toContain('B');
    });
    it('draws by taps: a tap on a dot starts, taps extend, the last cell again ends', async () => {
        const wrapper = mountBoard();
        const board = wrapper.find('.links-board');
        const tap = async (x, y) => {
            await board.trigger('pointerdown', at(x, y));
            await board.trigger('pointerup', at(x, y));
        };
        await tap(50, 160); // cell 3: dot B
        expect(wrapper.emitted('start')).toEqual([[3]]);
        expect(wrapper.emitted('end')).toBeUndefined();
        expect(wrapper.find('[data-cell="3"]').attributes('aria-selected')).toBe('true');
        await tap(270, 160); // cell 5 (the gap is filled by the game)
        await tap(270, 270); // cell 8
        expect(wrapper.emitted('move')).toEqual([[5], [8]]);
        expect(wrapper.emitted('end')).toBeUndefined();
        await tap(270, 270); // the last cell again
        expect(wrapper.emitted('end')).toHaveLength(1);
        expect(wrapper.emitted('move')).toHaveLength(2);
    });
    it('ends a tapped line once it reaches its matching dot; an empty cell starts nothing', async () => {
        const wrapper = mountBoard();
        const board = wrapper.find('.links-board');
        await board.trigger('pointerdown', at(160, 160)); // cell 4: empty
        await board.trigger('pointerup', at(160, 160));
        expect(wrapper.emitted('end')).toHaveLength(1); // a plain start + end, no tap mode
        await board.trigger('pointerdown', at(50, 270)); // cell 6: dot C
        await board.trigger('pointerup', at(50, 270));
        await board.trigger('pointerdown', at(160, 270)); // cell 7: dot C's partner
        await board.trigger('pointerup', at(160, 270));
        expect(wrapper.emitted('end')).toHaveLength(1);
        await wrapper.setProps({ connected: [false, false, true] });
        expect(wrapper.emitted('end')).toHaveLength(2);
    });
    it('points screen readers to the cursor cell inside rows', async () => {
        const wrapper = mountBoard();
        const board = wrapper.find('.links-board');
        expect(wrapper.findAll('[role="row"]')).toHaveLength(3);
        await board.trigger('keydown', { key: 'ArrowDown' });
        const active = board.attributes('aria-activedescendant');
        expect(wrapper.find(`[id="${active}"]`).attributes('data-cell')).toBe('3');
    });
});
