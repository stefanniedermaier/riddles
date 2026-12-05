import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { defineComponent, h, ref } from 'vue';
import { useParticleLayer } from '../particles';
describe('useParticleLayer', () => {
    it('exists while mounted and follows window resizes until unmounted', () => {
        let layer;
        const canvas = ref(null);
        const getContext = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
        const add = vi.spyOn(window, 'addEventListener');
        const remove = vi.spyOn(window, 'removeEventListener');
        const wrapper = mount(defineComponent({
            setup() {
                layer = useParticleLayer(canvas);
                return () => h('canvas', { ref: canvas });
            },
        }));
        expect(layer.ready()).toBe(true);
        expect(add).toHaveBeenCalledWith('resize', expect.any(Function));
        // Without a 2D context nothing is drawn, and nothing breaks.
        layer.fit();
        layer.spawn([{ shape: 'spark', x: 1, y: 1, color: '#fff' }]);
        wrapper.unmount();
        expect(layer.ready()).toBe(false);
        expect(remove).toHaveBeenCalledWith('resize', expect.any(Function));
        getContext.mockRestore();
        add.mockRestore();
        remove.mockRestore();
    });
});
