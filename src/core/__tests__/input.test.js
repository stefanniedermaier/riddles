import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';
import { directionFromKey, isTypingTarget, swipeDirection, useSwipe } from '../input';
describe('directionFromKey', () => {
    it('maps arrows and WASD (either case), nothing else', () => {
        expect(directionFromKey('ArrowUp')).toBe('up');
        expect(directionFromKey('ArrowLeft')).toBe('left');
        expect(directionFromKey('d')).toBe('right');
        expect(directionFromKey('S')).toBe('down');
        expect(directionFromKey('x')).toBeNull();
        expect(directionFromKey('Enter')).toBeNull();
    });
});
describe('isTypingTarget', () => {
    it('is true for form fields only', () => {
        expect(isTypingTarget(document.createElement('input'))).toBe(true);
        expect(isTypingTarget(document.createElement('textarea'))).toBe(true);
        expect(isTypingTarget(document.createElement('button'))).toBe(false);
        expect(isTypingTarget(null)).toBe(false);
    });
});
describe('swipeDirection', () => {
    it('takes the dominant axis above the threshold', () => {
        expect(swipeDirection(30, 5, 20)).toBe('right');
        expect(swipeDirection(-3, -40, 20)).toBe('up');
        expect(swipeDirection(10, 5, 20)).toBeNull();
        expect(swipeDirection(30, 28, 20, 1.4)).toBeNull();
    });
});
describe('useSwipe', () => {
    function board(dominance) {
        const swipes = [];
        let taps = 0;
        let multi = 0;
        const wrapper = mount(defineComponent({
            setup() {
                const { onPointerDown } = useSwipe({
                    threshold: 20,
                    dominance,
                    onSwipe: (d) => swipes.push(d),
                    onTap: () => taps++,
                    onMultitouch: () => multi++,
                });
                return () => h('div', { onPointerdown: onPointerDown });
            },
        }), { attachTo: document.body });
        const down = (x, y, id = 1, isPrimary = true) => wrapper.element.dispatchEvent(new PointerEvent('pointerdown', { pointerId: id, isPrimary, clientX: x, clientY: y, bubbles: true }));
        const on = (type, x, y, id = 1) => window.dispatchEvent(new PointerEvent(type, { pointerId: id, clientX: x, clientY: y }));
        return { wrapper, swipes, down, on, taps: () => taps, multi: () => multi };
    }
    it('judges a swipe on release, a short touch is a tap', () => {
        const b = board();
        b.down(100, 100);
        b.on('pointermove', 100, 60); // ignored without dominance
        b.on('pointerup', 160, 105);
        b.down(100, 100);
        b.on('pointerup', 103, 102);
        expect(b.swipes).toEqual(['right']);
        expect(b.taps()).toBe(1);
        b.wrapper.unmount();
    });
    it('turns while moving with a dominance ratio; a second finger cancels', () => {
        const b = board(1.4);
        b.down(100, 100);
        b.on('pointermove', 100, 60);
        b.on('pointermove', 60, 60);
        b.on('pointerup', 60, 60);
        expect(b.swipes).toEqual(['up', 'left']);
        b.down(100, 100);
        b.down(200, 200, 2, false);
        b.on('pointerup', 100, 20);
        expect(b.multi()).toBe(1);
        expect(b.swipes).toHaveLength(2);
        b.wrapper.unmount();
    });
});
