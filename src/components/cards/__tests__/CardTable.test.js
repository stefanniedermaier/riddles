import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { faceDown, makeDeck } from '@/core/cards/cards';
import { settings } from '@/core/settings';
import CardTable from '../CardTable.vue';
const deck = makeDeck(1);
// Column 0: face-down card + 9♠; column 1: 10♥; column 2: empty.
const piles = [
    { id: 't0', x: 0, y: 0, slots: [faceDown(5), 8], fan: 'down', label: 'Column 1' },
    { id: 't1', x: 1, y: 0, slots: [22], fan: 'down', label: 'Column 2' },
    { id: 't2', x: 2, y: 0, slots: [], fan: 'down', placeholder: 'K', label: 'Column 3: empty' },
];
function mountTable() {
    settings.value.locale = 'en';
    const wrapper = mount(CardTable, {
        props: { piles, deck, columns: 3, canPick: (pile, index) => pile === 't0' ? index === 1 : pile === 't1' },
        attachTo: document.body,
    });
    const el = wrapper.find('.card-table').element;
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 300, height: 500, right: 300, bottom: 500, x: 0, y: 0 });
    el.setPointerCapture = () => { };
    return wrapper;
}
describe('CardTable', () => {
    it('renders cards with labels; face-down cards stay hidden from screen readers', () => {
        const wrapper = mountTable();
        expect(wrapper.findAll('.card')).toHaveLength(3);
        expect(wrapper.find('[data-pile="t0"][data-index="1"]').attributes('aria-label')).toBe('Column 1: 9 of spades');
        expect(wrapper.find('[data-pile="t0"][data-index="0"]').attributes('aria-hidden')).toBe('true');
        expect(wrapper.find('.slot[data-pile="t2"]').attributes('aria-label')).toBe('Column 3: empty');
        wrapper.unmount();
    });
    it('emits a tap for press and release, and a drop after dragging onto another pile', async () => {
        const wrapper = mountTable();
        const card = wrapper.find('[data-pile="t0"][data-index="1"]');
        const table = wrapper.find('.card-table');
        await card.trigger('pointerdown', { pointerId: 1, clientX: 40, clientY: 60, button: 0 });
        await table.trigger('pointerup', { pointerId: 1, clientX: 40, clientY: 60 });
        expect(wrapper.emitted('tap')).toEqual([['t0', 1]]);
        // Card width ≈ (300 − 10) / 3 ≈ 96.7 px: column 2 starts at ≈ 101 px.
        await card.trigger('pointerdown', { pointerId: 2, clientX: 40, clientY: 60, button: 0 });
        await table.trigger('pointermove', { pointerId: 2, clientX: 150, clientY: 70 });
        expect(wrapper.find('[data-pile="t0"][data-index="1"]').classes()).toContain('card--dragged');
        await table.trigger('pointerup', { pointerId: 2, clientX: 150, clientY: 70 });
        expect(wrapper.emitted('drop')).toEqual([['t0', 1, 't1']]);
        wrapper.unmount();
    });
    it('marks every card a hinted move picks up, and the top card of the target', async () => {
        const wrapper = mountTable();
        await wrapper.setProps({ hint: ['t0', 't1'], hintMoved: { pile: 't0', n: 2 } });
        const hinted = (pile, index) => wrapper.find(`[data-pile="${pile}"][data-index="${index}"]`).classes().includes('card--hint');
        expect([hinted('t0', 0), hinted('t0', 1), hinted('t1', 0)]).toEqual([true, true, true]);
        await wrapper.setProps({ hintMoved: { pile: 't0', n: 1 } });
        expect([hinted('t0', 0), hinted('t0', 1)]).toEqual([false, true]);
        wrapper.unmount();
    });
    it('drops on the column under the pointer, not on the foundation right above it', async () => {
        settings.value.locale = 'en';
        // A foundation (row 0) right above a column with a king (row 1), as in Solitaire; the
        // queen comes from the column on the left.
        const stacked = [
            { id: 'f2', x: 1, y: 0, slots: [30], fan: 'none', label: 'Foundation' },
            { id: 't0', x: 0, y: 1, slots: [24], fan: 'down', label: 'Column 1' },
            { id: 't1', x: 1, y: 1, slots: [25], fan: 'down', label: 'Column 2' },
        ];
        const wrapper = mount(CardTable, {
            props: { piles: stacked, deck, columns: 2, canPick: () => true },
            attachTo: document.body,
        });
        const el = wrapper.find('.card-table').element;
        el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 360, height: 560, right: 360, bottom: 560, x: 0, y: 0 });
        el.setPointerCapture = () => { };
        const box = (pile) => {
            const style = wrapper.find(`.card[data-pile="${pile}"]`).element.style;
            const [x, y] = style.transform.match(/-?[\d.]+/g).map(Number);
            return { x: x, y: y, w: parseFloat(style.width), h: parseFloat(style.height) };
        };
        const from = box('t0');
        const king = box('t1');
        const table = wrapper.find('.card-table');
        await wrapper.find('[data-pile="t0"]').trigger('pointerdown', { pointerId: 1, clientX: from.x + 10, clientY: from.y + 10, button: 0 });
        // Let go over the upper part of the king: inside the foundation's catch zone too.
        const target = { clientX: king.x + king.w / 2, clientY: king.y + king.h * 0.15 };
        await table.trigger('pointermove', { pointerId: 1, ...target });
        await table.trigger('pointerup', { pointerId: 1, ...target });
        expect(wrapper.emitted('drop')).toEqual([['t0', 0, 't1']]);
        wrapper.unmount();
    });
    it('does not drag cards that cannot be picked up', async () => {
        const wrapper = mountTable();
        const table = wrapper.find('.card-table');
        await wrapper.find('[data-pile="t0"][data-index="0"]').trigger('pointerdown', { pointerId: 1, clientX: 40, clientY: 10, button: 0 });
        await table.trigger('pointermove', { pointerId: 1, clientX: 150, clientY: 70 });
        await table.trigger('pointerup', { pointerId: 1, clientX: 150, clientY: 70 });
        expect(wrapper.emitted('drop')).toBeUndefined();
        wrapper.unmount();
    });
    it('moves a single tab stop with the arrow keys and taps with Enter', async () => {
        const wrapper = mountTable();
        expect(wrapper.findAll('[tabindex="0"]')).toHaveLength(1);
        await wrapper.find('.card-table').trigger('keydown', { key: 'ArrowRight' });
        expect(wrapper.find('[tabindex="0"]').attributes('data-pile')).toBe('t1');
        await wrapper.find('.card-table').trigger('keydown', { key: 'Enter' });
        expect(wrapper.emitted('tap')).toEqual([['t1', 0]]);
        wrapper.unmount();
    });
    it('starts the keyboard on the first pickable face-up card; hidden cards are never focusable', () => {
        settings.value.locale = 'en';
        // TriPeaks-like: the first piles hold covered (face-down) cards only.
        const peaks = [
            { id: 'p0', x: 0, y: 0, slots: [faceDown(1), faceDown(2)], fan: 'none', label: 'Peak 1' },
            { id: 'p1', x: 1, y: 0, slots: [faceDown(3), 9], fan: 'none', label: 'Peak 2' },
            { id: 'w', x: 2, y: 0, slots: [30], fan: 'none', label: 'Waste' },
        ];
        const wrapper = mount(CardTable, {
            props: { piles: peaks, deck, columns: 3, canPick: (pile) => pile === 'p1' },
            attachTo: document.body,
        });
        const tabbable = wrapper.findAll('[tabindex="0"]');
        expect(tabbable).toHaveLength(1);
        expect(tabbable[0].attributes('data-pile')).toBe('p1');
        expect(tabbable[0].attributes('data-index')).toBe('1');
        const hidden = wrapper.findAll('button[aria-hidden="true"]');
        expect(hidden.length).toBeGreaterThan(0);
        expect(hidden.map((card) => card.attributes('tabindex'))).toEqual(hidden.map(() => '-1'));
        wrapper.unmount();
    });
    it('shows at least 24 px of every covered face-up card in a fanned column (small cards)', () => {
        settings.value.locale = 'en';
        // FreeCell on a phone: eight columns, so the cards are only about 40 px wide.
        const columns = Array.from({ length: 8 }, (_, c) => ({
            id: `t${c}`, x: c, y: 0, slots: c === 0 ? [1, 2, 3, 4, 5] : [], fan: 'down', label: `Column ${c + 1}`,
        }));
        const wrapper = mount(CardTable, { props: { piles: columns, deck, columns: 8, canPick: () => true } });
        const ys = wrapper
            .findAll('.card[data-pile="t0"]')
            // jsdom shortens `translate(0px, 0px)` to `translate(0px)`.
            .map((card) => Number(/translate\([^,)]+(?:, ([\d.]+)px)?\)/.exec(card.attributes('style') ?? '')?.[1] ?? 0));
        for (let i = 1; i < ys.length; i++)
            expect(ys[i] - ys[i - 1]).toBeGreaterThanOrEqual(24);
        wrapper.unmount();
    });
});
