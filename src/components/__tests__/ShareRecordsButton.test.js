import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { settings } from '@/core/settings';
import { recordFinish, resetStats } from '@/core/stats';
import ShareRecordsButton from '../ShareRecordsButton.vue';
const share = vi.fn();
beforeEach(() => {
    resetStats();
    settings.value.locale = 'en';
    share.mockReset().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
});
afterEach(() => {
    Reflect.deleteProperty(navigator, 'share');
});
describe('ShareRecordsButton', () => {
    it('shows nothing before the first record', async () => {
        const wrapper = mount(ShareRecordsButton, { props: { game: 'links' } });
        await flushPromises();
        expect(wrapper.find('button').exists()).toBe(false);
    });
    it('shares the records with a link to the game (as text where no image can be shared)', async () => {
        recordFinish('links', 'easy', { timeMs: 61_000 });
        const wrapper = mount(ShareRecordsButton, { props: { game: 'links' } });
        await vi.waitFor(async () => {
            await flushPromises();
            expect(wrapper.find('button').exists()).toBe(true);
        });
        expect(wrapper.find('button').attributes('aria-label')).toBe('Share your Links records');
        await wrapper.find('button').trigger('click');
        await flushPromises();
        expect(share).toHaveBeenCalledOnce();
        const data = share.mock.calls[0][0];
        expect(data.url).toMatch(/\/links\/$/);
        expect(data.text).toContain('My personal records in Links:');
        expect(data.text).toContain('1:01');
        expect(data.text).toContain('Can you beat them?');
    });
    it('labels the button in the statistics with its action (not the privacy text)', async () => {
        recordFinish('links', 'easy', { timeMs: 61_000 });
        for (const [locale, label] of [['en', 'Share personal records'], ['de', 'Persönliche Rekorde teilen']]) {
            settings.value.locale = locale;
            const wrapper = mount(ShareRecordsButton, { props: { game: 'links', look: 'text' } });
            await vi.waitFor(async () => {
                await flushPromises();
                expect(wrapper.find('button').text()).toBe(label);
            });
            wrapper.unmount();
        }
    });
});
