<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppIcon from '@/components/AppIcon.vue'
import ArcadeHud from '@/components/ArcadeHud.vue'
import ArcadeMain from '@/components/ArcadeMain.vue'
import DirectionPad from '@/components/DirectionPad.vue'
import TutorialCoach from '@/components/TutorialCoach.vue'
import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { directionFromKey } from '@/core/input'
import { returnTo } from '@/core/navigation'
import { motionEnabled } from '@/core/theme'
import { afterMove, currentStep, markTutorialDone, nextStep, offerMove, startTutorial, type TutorialState } from '@/core/tutorial'
import type { DisplayTile } from './boardTypes'
import { VARIANTS } from './index'
import { highestTile, type Direction, type MergeRun } from './logic/engine'
import { MERGE_TUTORIAL, PRACTICE_GOAL, tilesOf, tutorialSlide, tutorialStart } from './logic/tutorial'
import MergeBoard from './MergeBoard.vue'
import { loadRun } from './store'

/**
 * The Merge tutorial (plan 28): the real board, swipes, buttons and keys on a hand-made 4×4
 * start, with new tiles on fixed cells. A move the step does not ask for is not played (the
 * coach says why); while only *Next* is possible, a pause sign lies on the board. A full
 * board in the practice goes back to the last bigger tile. Saves nothing (no run, no score,
 * no records, no statistics).
 */
const router = useRouter()
const SLIDE_MS = 120

const run = shallowRef<MergeRun>(tutorialStart())
const display = shallowRef<DisplayTile[]>(run.value.tiles.map((tile) => ({ ...tile, state: 'normal' })))
const tutorial = ref<TutorialState>(startTutorial())
const step = computed(() => currentStep(MERGE_TUTORIAL, tutorial.value))
const summary = ref('')
/** Where a full board in the practice goes back to: its start, then each new biggest tile. */
let checkpoint: MergeRun = run.value

const marks = computed(() => {
  const target = step.value?.target
  if (target?.kind === 'cells') return target.cells
  if (target?.kind === 'item') return tilesOf(run.value, target.id)
  return []
})

/** Nothing to do until *Next* (or the end). */
const frozen = computed(() => step.value?.kind === 'explain')

let animating = false
let alive = true
onBeforeUnmount(() => (alive = false))
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function show(current: MergeRun): void {
  display.value = current.tiles.map((tile) => ({ ...tile, state: 'normal' }))
}

async function move(direction: Direction): Promise<void> {
  if (animating || step.value?.kind !== 'act') return
  const current = run.value
  const offer = offerMove(MERGE_TUTORIAL, tutorial.value, direction, current)
  tutorial.value = offer.state
  if (!offer.accept) return
  const outcome = tutorialSlide(current, direction)
  if (!outcome.moved) return
  animating = true
  run.value = outcome.run
  summary.value = describe(outcome.run)
  if (motionEnabled.value) {
    display.value = display.value.map((tile) => ({ ...tile, cell: outcome.destinations.get(tile.id) ?? tile.cell, state: 'normal' }))
    await wait(SLIDE_MS)
    if (!alive) return
  }
  display.value = outcome.run.tiles.map((tile) => ({
    ...tile,
    state: outcome.mergedIds.has(tile.id) ? 'merged' : tile.id === outcome.spawned?.id ? 'new' : 'normal',
  }))
  animating = false

  const before = tutorial.value.index
  tutorial.value = afterMove(MERGE_TUTORIAL, tutorial.value, direction, current, outcome.run)
  if (tutorial.value.index !== before) {
    checkpoint = outcome.run
    if (tutorial.value.done) markTutorialDone('merge')
  } else if (outcome.run.over) {
    // No move left: back to the last bigger tile of this step, with a word why.
    run.value = checkpoint
    show(checkpoint)
    tutorial.value = { ...tutorial.value, nudge: 'merge.tutorial.stuck', praised: false }
  } else if (highestTile(outcome.run.tiles) > highestTile(checkpoint.tiles)) {
    checkpoint = outcome.run
  }
}

function describe(current: MergeRun): string {
  const grid = Array.from({ length: current.size ** 2 }, () => 0)
  for (const tile of current.tiles) grid[tile.cell] = tile.value
  const rows = Array.from({ length: current.size }, (_, r) =>
    t('merge.play.row', {
      n: r + 1,
      cells: grid
        .slice(r * current.size, (r + 1) * current.size)
        .map((value) => (value > 0 ? formatNumber(value) : t('merge.play.empty')))
        .join(', '),
    }),
  )
  return t('merge.play.summary', { rows: rows.join(' '), score: formatNumber(current.score) })
}

function onKeydown(event: KeyboardEvent): void {
  const direction = directionFromKey(event.key)
  if (!direction) return
  event.preventDefault()
  void move(direction)
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

function onNext(): void {
  tutorial.value = nextStep(MERGE_TUTORIAL, tutorial.value)
  checkpoint = run.value
  if (tutorial.value.done) markTutorialDone('merge')
}

function skip(): void {
  markTutorialDone('merge')
  void returnTo(router, { name: 'merge' })
}

/** *Play*: the lobby's first mode, as the lobby opens it (its saved game is resumed, never replaced). */
function play(): void {
  const variant = VARIANTS[0]
  void router.replace({ name: 'merge-play', params: { variant }, query: loadRun(variant) ? {} : { new: '1' } })
}

const hud = computed(() => [
  { label: t('common.score'), value: formatNumber(run.value.score) },
  { label: t('merge.result.highestTile'), value: formatNumber(highestTile(run.value.tiles)) },
  { label: t('merge.play.target'), value: formatNumber(PRACTICE_GOAL), accent: true },
])
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('merge.name') })" :back-to="{ name: 'merge' }" />

  <ArcadeMain backdrop="merge">
    <ArcadeHud game="merge" :stats="hud" />
    <div class="board-wrap">
      <MergeBoard :size="run.size" :tiles="display" :marks="marks" @move="move" />
      <div v-if="frozen" class="frozen" role="img" :aria-label="t('common.paused')">
        <AppIcon name="pause" :size="64" />
      </div>
    </div>
    <TutorialCoach
      :step="tutorial.index + 1"
      :total="MERGE_TUTORIAL.steps.length"
      :text="step ? t(step.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="step?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t(`merge.variants.${VARIANTS[0]}`) })"
      @next="onNext"
      @skip="skip"
      @play="play"
      @menu="returnTo(router, { name: 'merge' })"
    />
    <DirectionPad game="merge" @turn="move" />
    <p class="visually-hidden" aria-live="polite">{{ summary }}</p>
  </ArcadeMain>
</template>

<style scoped>
.board-wrap {
  position: relative;
  /* Room below for the coach (the direction buttons follow it). */
  width: min(100%, 440px, calc(100dvh - 400px - env(safe-area-inset-top) - env(safe-area-inset-bottom)));
  min-width: min(100%, 240px);
}

/* Frozen between the steps: a large pause sign in the middle, see-through over the tiles. */
.frozen {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
}

.frozen :deep(svg) {
  box-sizing: content-box;
  width: 22%;
  height: auto;
  padding: 6%;
  border-radius: 50%;
  background: rgb(0 0 0 / 35%);
  color: rgb(255 255 255 / 90%);
}

:deep(.coach) {
  max-width: 520px;
}
</style>
