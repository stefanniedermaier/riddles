import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import { cellFromPoint, LONG_PRESS_MS, useGridPress, useGridStroke, } from '../useGridPointer';
/** A 300×200 px board element without border: 3 columns × 2 rows of 100 px. */
function boardElement() {
    const el = document.createElement('div');
    el.getBoundingClientRect = () => ({ left: 0, top: 0, width: 300, height: 200, right: 300, bottom: 200, x: 0, y: 0 });
    Object.defineProperty(el, 'clientWidth', { value: 300 });
    Object.defineProperty(el, 'clientHeight', { value: 200 });
    return el;
}
const at = (cell, pointerId = 1, extra = {}) => ({ clientX: (cell % 3) * 100 + 50, clientY: Math.floor(cell / 3) * 100 + 50, pointerId, ...extra });
/** Runs a composable inside a mounted component and returns its result. */
function withSetup(setup) {
    let result;
    const wrapper = mount(defineComponent({
        setup() {
            result = setup();
            return () => h('div');
        },
    }));
    return { result, unmount: () => wrapper.unmount() };
}
const target = { board: ref(boardElement()), columns: () => 3, rows: () => 2 };
describe('cellFromPoint', () => {
    it('maps a point to a cell geometrically, -1 outside', () => {
        const el = boardElement();
        expect(cellFromPoint(el, { clientX: 250, clientY: 150 }, 3, 2)).toBe(5);
        expect(cellFromPoint(el, { clientX: 310, clientY: 150 }, 3, 2)).toBe(-1);
        expect(cellFromPoint(null, { clientX: 10, clientY: 10 }, 3, 2)).toBe(-1);
    });
    it('ignores a point on the padding around the cells', () => {
        const el = boardElement();
        el.style.padding = '20px';
        document.body.append(el);
        // 260×160 px of cells inside a 20 px margin.
        expect(cellFromPoint(el, { clientX: 10, clientY: 100 }, 3, 2)).toBe(-1);
        expect(cellFromPoint(el, { clientX: 150, clientY: 190 }, 3, 2)).toBe(-1);
        expect(cellFromPoint(el, { clientX: 25, clientY: 25 }, 3, 2)).toBe(0);
        expect(cellFromPoint(el, { clientX: 275, clientY: 175 }, 3, 2)).toBe(5);
        el.remove();
    });
    it('prefers the element under the pointer', () => {
        const el = boardElement();
        const cell = document.createElement('span');
        cell.dataset.cell = '4';
        el.append(cell);
        const original = document.elementFromPoint;
        document.elementFromPoint = () => cell;
        try {
            expect(cellFromPoint(el, { clientX: 10, clientY: 10 }, 3, 2)).toBe(4);
        }
        finally {
            document.elementFromPoint = original;
        }
    });
});
describe('useGridPress', () => {
    afterEach(() => vi.useRealTimers());
    function press(extra = {}) {
        const calls = { tap: [], alt: [], press: [] };
        const { result, unmount } = withSetup(() => useGridPress({
            ...target,
            onPress: (cell) => calls.press.push(cell),
            onTap: (cell) => calls.tap.push(cell),
            onAlt: (cell) => calls.alt.push(cell),
            longPress: () => true,
            ...extra,
        }));
        return { ...result, calls, unmount };
    }
    it('taps on press and release on the same cell; moving away cancels', () => {
        const p = press();
        p.onPointerDown(at(1));
        p.onPointerUp(at(1));
        p.onPointerDown(at(2));
        p.onPointerMove(at(5));
        p.onPointerUp(at(2));
        expect(p.calls.tap).toEqual([1]);
        expect(p.calls.press).toEqual([1, 2]);
        p.unmount();
    });
    it('a long press triggers the other action instead of the tap', () => {
        vi.useFakeTimers();
        const p = press();
        p.onPointerDown(at(4));
        expect(p.pressing.value).toBe(4);
        vi.advanceTimersByTime(LONG_PRESS_MS);
        expect(p.pressing.value).toBe(-1);
        p.onPointerUp(at(4));
        expect(p.calls.alt).toEqual([4]);
        expect(p.calls.tap).toEqual([]);
        p.unmount();
    });
    it('right click is the other action; a second finger cancels', () => {
        vi.useFakeTimers();
        const p = press();
        p.onPointerDown(at(3, 1, { pointerType: 'mouse', button: 2 }));
        expect(p.calls.alt).toEqual([3]);
        p.onPointerDown(at(0, 2, { isPrimary: true }));
        p.onPointerDown(at(1, 3, { isPrimary: false }));
        vi.advanceTimersByTime(LONG_PRESS_MS);
        p.onPointerUp(at(0, 2));
        expect(p.calls.alt).toEqual([3]);
        expect(p.calls.tap).toEqual([]);
        p.unmount();
    });
    it('accepts a release on a cell of the same target', () => {
        const p = press({ sameTarget: (start, cell) => Math.floor(start / 3) === Math.floor(cell / 3) });
        p.onPointerDown(at(0));
        p.onPointerMove(at(2));
        p.onPointerUp(at(2));
        expect(p.calls.tap).toEqual([0]);
        p.unmount();
    });
    it('ignores input while disabled', () => {
        const p = press({ disabled: () => true });
        p.onPointerDown(at(0));
        p.onPointerUp(at(0));
        expect(p.calls.tap).toEqual([]);
        p.unmount();
    });
});
describe('useGridStroke', () => {
    function stroke(extra = {}) {
        const log = [];
        const { result, unmount } = withSetup(() => useGridStroke({
            ...target,
            onStart: (cell) => void log.push(`start ${cell}`),
            onMove: (cell) => log.push(`move ${cell}`),
            onEnd: ({ start, moved, cancelled }) => log.push(`end ${start} ${moved} ${cancelled}`),
            ...extra,
        }));
        return { ...result, log, unmount };
    }
    it('reports start, every new cell and the end', () => {
        const s = stroke();
        s.onPointerDown(at(0));
        s.onPointerMove(at(0));
        s.onPointerMove(at(1));
        s.onPointerMove(at(4));
        s.onPointerUp(at(4));
        s.onPointerDown(at(2));
        s.onPointerUp(at(2));
        expect(s.log).toEqual(['start 0', 'move 1', 'move 4', 'end 0 true false', 'start 2', 'end 2 false false']);
        s.unmount();
    });
    it('a second finger or a cancel ends the stroke as cancelled', () => {
        const s = stroke();
        s.onPointerDown(at(0, 1, { isPrimary: true }));
        s.onPointerDown(at(1, 2, { isPrimary: false }));
        s.onPointerMove(at(2, 1));
        s.onPointerDown(at(3, 5, { isPrimary: true }));
        s.onPointerCancel(at(3, 5));
        expect(s.log).toEqual(['start 0', 'end 0 false true', 'start 3', 'end 3 false true']);
        s.unmount();
    });
    it('onStart returning false ignores the gesture', () => {
        const s = stroke({ onStart: () => false });
        s.onPointerDown(at(0));
        s.onPointerMove(at(1));
        s.onPointerUp(at(1));
        expect(s.log).toEqual([]);
        s.unmount();
    });
});
