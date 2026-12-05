import { flushPromises, mount } from '@vue/test-utils';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { settings } from '@/core/settings';
import { recordStart, resetStats } from '@/core/stats';
import ArrowsLobby from '../ArrowsLobby.vue';
import { arrowsPool } from '../pool';
const Empty = { template: '<div />' };
async function mountLobby() {
    vi.spyOn(arrowsPool, 'warm').mockImplementation(() => { });
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [
            { path: '/', component: Empty },
            { path: '/arrows', name: 'arrows', component: ArrowsLobby },
            { path: '/arrows/play', name: 'arrows-play', component: Empty },
            { path: '/arrows/tutorial', name: 'arrows-tutorial', component: Empty },
        ],
    });
    await router.push('/arrows');
    const wrapper = mount(ArrowsLobby, { global: { plugins: [router] }, attachTo: document.body });
    return { wrapper, router };
}
describe('ArrowsLobby', () => {
    beforeEach(() => {
        localStorage.clear();
        resetStats();
        settings.value.locale = 'en';
    });
    it('shows the rules first for new players and the sizes per difficulty', async () => {
        const { wrapper } = await mountLobby();
        expect(wrapper.find('.rules-card').exists()).toBe(true);
        // Collapsed by default.
        expect(wrapper.find('.rules-card').attributes('open')).toBeUndefined();
        expect(wrapper.find('.rules--bottom').exists()).toBe(false);
        expect(wrapper.findAll('.choice__detail').map((el) => el.text())).toEqual(['6×6', '8×8', '10×10', '12×12']);
    });
    it('moves the rules below the list after playing and starts a difficulty', async () => {
        recordStart('arrows', 'easy');
        const { wrapper, router } = await mountLobby();
        expect(wrapper.find('.rules--bottom').exists()).toBe(true);
        await wrapper.findAll('.choice')[2].trigger('click');
        await flushPromises();
        expect(router.currentRoute.value.query.new).toBe('hard');
    });
    it('offers the tutorial once before a new player\'s first game, and always in How to play', async () => {
        const first = await mountLobby();
        expect(first.wrapper.find('.rules-card__tutorial').text()).toBe('Play the tutorial');
        await first.wrapper.findAll('.choice')[0].trigger('click');
        await flushPromises();
        // The offer instead of the game; Skip starts the game and counts as done.
        expect(first.router.currentRoute.value.name).toBe('arrows');
        const skip = [...document.querySelectorAll('button')].find((button) => button.textContent?.trim() === 'Skip');
        skip.click();
        await flushPromises();
        expect(first.router.currentRoute.value.query.new).toBe('easy');
        first.wrapper.unmount();
        // No second offer; the tutorial stays in How to play.
        const second = await mountLobby();
        await second.wrapper.find('.rules-card__tutorial').trigger('click');
        await flushPromises();
        expect(second.router.currentRoute.value.name).toBe('arrows-tutorial');
        second.wrapper.unmount();
        const third = await mountLobby();
        await third.wrapper.findAll('.choice')[1].trigger('click');
        await flushPromises();
        expect(third.router.currentRoute.value.query.new).toBe('medium');
        third.wrapper.unmount();
    });
});
