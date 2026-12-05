import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import { createMemoryHistory, createRouter } from 'vue-router';
import { recordDaily, setDailyClock, setDailyOnHome } from '@/core/daily';
import { settings } from '@/core/settings';
import { gameLayout, normalizeLayout } from '@/games/layout';
import HomeView from '../HomeView.vue';
import { gameRoutes, games } from '@/games/registry';
describe('HomeView', () => {
    it('shows one card per game', async () => {
        settings.value.locale = 'en';
        const router = createRouter({
            history: createMemoryHistory(),
            routes: [{ path: '/', component: HomeView }, ...gameRoutes],
        });
        await router.push('/');
        const wrapper = mount(HomeView, { global: { plugins: [router] } });
        const cards = wrapper.findAll('.game-card');
        expect(cards).toHaveLength(games.length);
        expect(wrapper.text()).toContain('Sudoku');
        expect(wrapper.text()).toContain('Stars');
        expect(wrapper.text()).toContain('Links');
        expect(wrapper.text()).toContain('Shapes');
        // Real paths; Stars lives at /stars (its id is still `crowns`).
        expect(wrapper.find('a[href="/sudoku"]').exists()).toBe(true);
        expect(wrapper.find('a[href="/stars"]').exists()).toBe(true);
    });
    it('follows the order and visibility from the settings', async () => {
        settings.value.locale = 'en';
        gameLayout.value = normalizeLayout({ order: ['shapes', 'links'], disabled: ['crowns'] });
        const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/', component: HomeView }, ...gameRoutes] });
        await router.push('/');
        const wrapper = mount(HomeView, { global: { plugins: [router] } });
        const titles = wrapper.findAll('.game-card__name').map((el) => el.text());
        expect(titles).toEqual(['Shapes', 'Links', 'Sudoku', 'Nonogram', 'Arrows', 'Merge', 'Blocks', 'Snake', 'Bubbles', 'Cave Flyer', 'Tilt Maze', 'Mines', 'Pipes', 'Water Sort', 'Code Breaker', 'Solitaire', 'Spider', 'FreeCell', 'TriPeaks']);
        gameLayout.value = normalizeLayout(null);
    });
    it("lists today's open dailies by streak, without the ones switched off", async () => {
        settings.value.locale = 'en';
        localStorage.clear();
        setDailyClock(() => new Date(2026, 10, 30, 12));
        const time = { value: 1000, kind: 'time', version: 1 };
        for (const date of ['2026-11-28', '2026-11-29'])
            recordDaily('pipes', date, time);
        recordDaily('mines', '2026-11-29', time);
        // Solved today: not listed.
        recordDaily('links', '2026-11-30', time);
        setDailyOnHome('sudoku', false);
        const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/', component: HomeView }, ...gameRoutes] });
        await router.push('/');
        const wrapper = mount(HomeView, { global: { plugins: [router] } });
        const names = wrapper.findAll('.today__item > span:not(.today__streak)').map((el) => el.text());
        expect(names.slice(0, 3)).toEqual(['Pipes', 'Mines', 'Stars']);
        expect(names).not.toContain('Sudoku');
        expect(names).not.toContain('Links');
        expect(wrapper.find('.today__streak').text()).toContain('2 d');
        setDailyOnHome('sudoku', true);
        setDailyClock();
    });
});
