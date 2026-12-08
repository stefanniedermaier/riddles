import { flushPromises, mount } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'

import { settings } from '@/core/settings'
import { getVariantStats, resetStats } from '@/core/stats'
import { playProps } from '@/games/routes'
import CratesPlay from '../CratesPlay.vue'
import { saveSlotOf } from '../index'
import { parseRoom } from '../logic/room'
import type { CratesPuzzle } from '../logic/types'
import { poolOf } from '../pool'

const Empty = { template: '<div />' }

function makeRouter() {
  return createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', name: 'home', component: Empty },
      { path: '/crates', name: 'crates', component: Empty },
      { path: '/crates/play', name: 'crates-play', component: CratesPlay },
      { path: '/crates/tutorial', name: 'crates-tutorial', component: Empty },
    ],
  })
}

/** A tiny room: one crate two pushes from its platform. */
const PUZZLE: CratesPuzzle = {
  ...parseRoom(`
#######
#@ $ .#
#   ###
#######
`),
  seed: 7,
  difficulty: 'easy',
  solution: 'rRR',
  rating: 2,
}

/** A *Way out* room: the crate blocks the gallery to the exit on the right. */
const EXIT_PUZZLE: CratesPuzzle = {
  ...parseRoom(`
#######
#   ###
#@ $  E
#   ###
#######
`),
  seed: 8,
  difficulty: 'easy',
  solution: 'urrDrrr',
  rating: 3,
}

const saveSlot = saveSlotOf('platforms')

const key = (k: string) => window.dispatchEvent(new KeyboardEvent('keydown', { key: k }))

async function mountPlay() {
  vi.spyOn(poolOf('platforms'), 'take').mockResolvedValue(PUZZLE)
  const router = makeRouter()
  await router.push('/crates/play?new=easy')
  const wrapper = mount(CratesPlay, { props: playProps(router.currentRoute.value), global: { plugins: [router] }, attachTo: document.body })
  await vi.waitFor(() => expect(wrapper.find('.crates-board__svg').exists()).toBe(true))
  return wrapper
}

const button = (wrapper: Awaited<ReturnType<typeof mountPlay>>, name: string) =>
  wrapper.findAll('.toolbar button').find((b) => b.text() === name || b.attributes('aria-label') === name)!

describe('CratesPlay', () => {
  beforeEach(() => {
    localStorage.clear()
    resetStats()
    settings.value.locale = 'en'
    settings.value.motion = 'reduced'
  })
  afterEach(() => {
    document.body.innerHTML = ''
    settings.value.motion = 'system'
    vi.restoreAllMocks()
  })

  it('walks and pushes with the keyboard, saves after the first move and wins', async () => {
    const wrapper = await mountPlay()
    expect(saveSlot.load()).toBeNull()
    expect(getVariantStats('crates', 'easy').started).toBe(0)
    key('ArrowRight')
    await flushPromises()
    expect(saveSlot.load()?.moves).toBe('r')
    expect(getVariantStats('crates', 'easy').started).toBe(1)
    key('ArrowUp') // rock: blocked, nothing changes
    await flushPromises()
    expect(saveSlot.load()?.moves).toBe('r')
    expect(document.body.textContent).toContain('Blocked.')
    key('ArrowRight')
    await flushPromises()
    expect(wrapper.text()).toContain('Crate pushed to D1.')
    key('ArrowRight')
    await vi.waitFor(() => expect(document.body.textContent).toContain('Solved!'))
    expect(saveSlot.load()).toBeNull()
    expect(getVariantStats('crates', 'easy').finished).toBe(1)
    wrapper.unmount()
  })

  it('undoes a step and a push, and a hint walks and pushes', async () => {
    const wrapper = await mountPlay()
    key('ArrowRight')
    key('ArrowRight')
    await flushPromises()
    expect(saveSlot.load()?.moves).toBe('rR')
    await button(wrapper, 'Undo push').trigger('click')
    expect(saveSlot.load()?.moves).toBe('r')
    key('ArrowDown')
    key('ArrowUp')
    await flushPromises()
    expect(saveSlot.load()?.moves).toBe('rdu')
    // Ctrl+Z takes back one move – not two.
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true }))
    await flushPromises()
    expect(saveSlot.load()).toMatchObject({ moves: 'rd', undos: 2 })
    await button(wrapper, 'Undo').trigger('click')
    await button(wrapper, 'Undo').trigger('click')
    expect(saveSlot.load()).toMatchObject({ moves: '', undos: 4 })
    await button(wrapper, 'Hint').trigger('click')
    await flushPromises()
    expect(wrapper.text()).toContain('Push the crate at C1 right.')
    await button(wrapper, 'Apply').trigger('click')
    await flushPromises()
    expect(saveSlot.load()).toMatchObject({ moves: 'rR', hintsUsed: 1 })
    wrapper.unmount()
  })

  it('plays a Way out room: the way opens, the miner walks out, the stats count apart', async () => {
    vi.spyOn(poolOf('exit'), 'take').mockResolvedValue(EXIT_PUZZLE)
    const router = makeRouter()
    await router.push('/crates/play?new=easy&mode=exit')
    const props = { ...playProps(router.currentRoute.value), requestedMode: 'exit' }
    const wrapper = mount(CratesPlay, { props, global: { plugins: [router] }, attachTo: document.body })
    await vi.waitFor(() => expect(wrapper.find('.exit').exists()).toBe(true))
    expect(wrapper.text()).not.toContain('Home')
    expect(wrapper.text()).toContain('Way out')
    for (const k of ['ArrowUp', 'ArrowRight', 'ArrowRight']) key(k)
    await flushPromises()
    expect(saveSlotOf('exit').load()?.moves).toBe('urr')
    expect(saveSlot.load()).toBeNull()
    key('ArrowDown')
    await flushPromises()
    expect(wrapper.text()).toContain('the way out is open')
    for (const k of ['ArrowRight', 'ArrowRight', 'ArrowRight']) key(k)
    await vi.waitFor(() => expect(document.body.textContent).toContain('Solved!'))
    expect(document.body.textContent).toContain('Out in the daylight')
    expect(saveSlotOf('exit').load()).toBeNull()
    expect(getVariantStats('crates', 'exit-easy').finished).toBe(1)
    expect(getVariantStats('crates', 'easy').started).toBe(0)
    wrapper.unmount()
  })

  it('resumes a saved game where it was left', async () => {
    saveSlot.save({ puzzle: PUZZLE, moves: 'rR', elapsedMs: 5000, hintsUsed: 0, undos: 0 })
    const router = makeRouter()
    await router.push('/crates/play')
    const wrapper = mount(CratesPlay, { props: playProps(router.currentRoute.value), global: { plugins: [router] }, attachTo: document.body })
    await vi.waitFor(() => expect(wrapper.find('.crates-board__svg').exists()).toBe(true))
    expect(wrapper.text()).toContain('Moves2')
    wrapper.unmount()
  })

  it('starts the room over when the saved moves do not fit it', async () => {
    saveSlot.save({ puzzle: PUZZLE, moves: 'L', elapsedMs: 3000, hintsUsed: 0, undos: 0 })
    const router = makeRouter()
    await router.push('/crates/play')
    const wrapper = mount(CratesPlay, { props: playProps(router.currentRoute.value), global: { plugins: [router] }, attachTo: document.body })
    await vi.waitFor(() => expect(wrapper.find('.crates-board__svg').exists()).toBe(true))
    expect(wrapper.text()).toContain('Moves0')
    key('ArrowRight')
    await flushPromises()
    expect(saveSlot.load()?.moves).toBe('r')
    wrapper.unmount()
  })
})
