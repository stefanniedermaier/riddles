import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { SHAPE_TEMPLATES, templateGeometry } from '../logic/shapes';
import { SIZE } from '../logic/types';
import ShapesBoard from '../ShapesBoard.vue';
const pieces = Array.from({ length: SIZE * SIZE }, (_, cell) => ({
    id: cell,
    kind: cell % 6,
    special: cell === 28 ? 'burst' : 'none',
    row: Math.floor(cell / SIZE),
    col: cell % SIZE,
    clearing: false,
    firing: false,
    durationMs: 0,
    ease: 'move',
    land: 0,
    landDelayMs: 0,
    appear: false,
}));
describe('ShapesBoard keyboard', () => {
    it('moves a cursor, reads the piece and swaps with Enter on two neighbours', async () => {
        const wrapper = mount(ShapesBoard, {
            props: {
                pieces,
                effects: [],
                selected: null,
                hint: null,
                locked: false,
                onSelect: (cell) => wrapper.setProps({ selected: cell }),
            },
        });
        const board = wrapper.find('.board');
        expect(board.attributes('tabindex')).toBe('0');
        // The cursor starts at row 4, column 4 (cell 27).
        await board.trigger('keydown', { key: 'ArrowRight' });
        expect(wrapper.find('[aria-live]').text()).toBe('Row 4, column 5: flowers, dynamite');
        await board.trigger('keydown', { key: 'Enter' });
        expect(wrapper.props('selected')).toBe(28);
        await board.trigger('keydown', { key: 'ArrowDown' });
        await board.trigger('keydown', { key: ' ' });
        expect(wrapper.emitted('swap')).toEqual([[28, 36]]);
    });
});
describe('ShapesBoard touch', () => {
    function setup() {
        const wrapper = mount(ShapesBoard, {
            props: { pieces, effects: [], selected: null, hint: null, locked: false },
        });
        const board = wrapper.find('.board');
        board.element.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 400, right: 400, bottom: 400, x: 0, y: 0 });
        const pointer = (type, pointerId, x, y, isPrimary = pointerId === 1) => board.trigger(type, { pointerId, clientX: x, clientY: y, isPrimary });
        return { wrapper, pointer };
    }
    it('swipes one piece to its neighbour', async () => {
        const { wrapper, pointer } = setup();
        await pointer('pointerdown', 1, 175, 175); // cell 27
        await pointer('pointermove', 1, 205, 178);
        expect(wrapper.emitted('swap')).toEqual([[27, 28]]);
    });
    it('a second finger (pinch to zoom) cancels the gesture: no swap, no tap', async () => {
        const { wrapper, pointer } = setup();
        await pointer('pointerdown', 1, 175, 175);
        await pointer('pointerdown', 2, 325, 325);
        await pointer('pointermove', 1, 140, 140);
        await pointer('pointermove', 2, 360, 360);
        await pointer('pointerup', 1, 140, 140);
        await pointer('pointerup', 2, 360, 360);
        expect(wrapper.emitted('swap')).toBeUndefined();
        expect(wrapper.emitted('select')).toBeUndefined();
        // The next touch works again, even if a finger was lifted outside the board.
        await pointer('pointerdown', 1, 175, 175);
        await pointer('pointerdown', 2, 325, 325);
        await pointer('pointerup', 1, 175, 175); // finger 2 is lifted elsewhere
        await pointer('pointerdown', 3, 75, 75, true); // cell 9
        await pointer('pointermove', 3, 75, 110);
        expect(wrapper.emitted('swap')).toEqual([[9, 17]]);
    });
});
describe('ShapesBoard on a shaped board', () => {
    // Ring: 8 × 8 with a 4 × 4 hole in rows 2–5, columns 2–5.
    const ring = templateGeometry(SHAPE_TEMPLATES.find((t) => t.id === 'ring'));
    const ringPieces = pieces.filter((p) => ring.mask[p.row * 8 + p.col] === 1);
    function setup() {
        const wrapper = mount(ShapesBoard, {
            props: { pieces: ringPieces, effects: [], selected: null, hint: null, locked: false, geo: ring },
        });
        const board = wrapper.find('.board');
        board.element.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 400, right: 400, bottom: 400, x: 0, y: 0 });
        const pointer = (type, x, y) => board.trigger(type, { pointerId: 1, clientX: x, clientY: y, isPrimary: true });
        return { wrapper, board, pointer };
    }
    it('draws only the playable cells and names the size', () => {
        const { wrapper, board } = setup();
        expect(wrapper.findAll('.tile')).toHaveLength(48);
        expect(board.attributes('aria-label')).toContain('8 by 8 cells');
    });
    it('ignores taps on void cells and never swipes into one', async () => {
        const { wrapper, pointer } = setup();
        await pointer('pointerdown', 175, 175); // cell 27: void
        await pointer('pointerup', 175, 175);
        expect(wrapper.emitted('select')).toBeUndefined();
        await pointer('pointerdown', 75, 125); // cell 17 (row 2, col 1)
        await pointer('pointermove', 110, 125); // towards the void at (2,2)
        expect(wrapper.emitted('swap')).toBeUndefined();
    });
    it('the keyboard cursor jumps over the hole', async () => {
        const { wrapper, board } = setup();
        // The cursor starts on the playable cell closest to the middle: row 2, column 4.
        await board.trigger('keydown', { key: 'ArrowRight' });
        expect(wrapper.find('[aria-live]').text()).toMatch(/^Row 2, column 5:/);
        // Down from row 2 skips the four void rows of the hole.
        await board.trigger('keydown', { key: 'ArrowDown' });
        expect(wrapper.find('[aria-live]').text()).toMatch(/^Row 7, column 5:/);
    });
});
