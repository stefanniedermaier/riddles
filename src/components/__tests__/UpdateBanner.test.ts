import { mount } from '@vue/test-utils'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

const pwa = vi.hoisted(() => ({ activate: vi.fn<(reload?: boolean) => Promise<void>>(async () => {}) }))
vi.mock('virtual:pwa-register', () => ({ registerSW: () => pwa.activate }))

import { resetUpdateState, updateAvailable } from '@/core/update'
import UpdateBanner from '../UpdateBanner.vue'

describe('UpdateBanner', () => {
  beforeEach(() => {
    resetUpdateState()
    pwa.activate.mockClear()
  })

  it('shows a waiting update and reloads into it', async () => {
    const wrapper = mount(UpdateBanner)
    expect(wrapper.find('.update-banner').exists()).toBe(false)
    updateAvailable.value = true
    await nextTick()
    await wrapper.findAll('.update-banner button')[0]!.trigger('click')
    expect(pwa.activate).toHaveBeenCalledWith(true)
  })

  it('can be closed when it covers a game, without updating', async () => {
    const wrapper = mount(UpdateBanner)
    updateAvailable.value = true
    await nextTick()
    await wrapper.find('.update-banner .icon-btn').trigger('click')
    expect(wrapper.find('.update-banner').exists()).toBe(false)
    expect(pwa.activate).not.toHaveBeenCalled()
    expect(updateAvailable.value).toBe(true)
  })
})
