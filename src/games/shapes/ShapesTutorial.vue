<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppIcon from '@/components/AppIcon.vue'
import TutorialCoach from '@/components/TutorialCoach.vue'
import { t } from '@/core/i18n'
import { returnTo } from '@/core/navigation'
import { createRng } from '@/core/rng'
import { motionEnabled } from '@/core/theme'
import { showToast } from '@/core/toast'
import {
  afterMove,
  currentStep,
  markTutorialDone,
  nextStep,
  offerMove,
  startTutorial,
  type TutorialState,
} from '@/core/tutorial'
import { useBoardAnimator } from './animator'
import BoardParticles from './BoardParticles.vue'
import GardenBackdrop from './GardenBackdrop.vue'
import { findAnyMove } from './logic/board'
import type { ShapesRun } from './logic/modes'
import { resolveMove } from './logic/resolve'
import { SHAPES_TUTORIAL, tutorialMove, tutorialStart } from './logic/tutorial'
import { IDLE_HINT_MS, shapesSettings } from './settings'
import ShapesBoard from './ShapesBoard.vue'
import ShapesHud from './ShapesHud.vue'

/**
 * The Shapes tutorial (plan 28): the real board and swaps on a hand-made 6 × 6 board. Three
 * guided matches (three, four → rocket, the rocket going off), then a few free ones; the
 * idle hint helps there as in the game. Between the steps the board is frozen under a pause
 * sign. Saves nothing – no run, no score, no statistics.
 */
const router = useRouter()
const run = shallowRef<ShapesRun>(tutorialStart())
const tutorial = ref<TutorialState>(startTutorial())
const step = computed(() => currentStep(SHAPES_TUTORIAL, tutorial.value))
const animator = useBoardAnimator(motionEnabled)
animator.show(run.value.board, undefined, run.value.geo)

const selected = ref<number | null>(null)
const hint = ref<[number, number] | null>(null)
const frozen = computed(() => step.value?.kind !== 'act')
const locked = computed(() => frozen.value || animator.animating.value)
const marks = computed(() => (step.value?.target?.kind === 'cells' ? step.value.target.cells : []))

// The game's idle hint, in the free practice step.
let hintTimer: ReturnType<typeof setTimeout> | undefined
function clearHint(): void {
  clearTimeout(hintTimer)
  hint.value = null
}
function scheduleHint(): void {
  clearHint()
  if (!shapesSettings.value.idleHint || step.value?.kind !== 'act' || step.value.target) return
  hintTimer = setTimeout(() => {
    if (locked.value) return
    const move = findAnyMove(run.value.board, undefined, run.value.geo)
    hint.value = move ? [move.a, move.b] : null
  }, IDLE_HINT_MS)
}

async function onSwap(a: number, b: number): Promise<void> {
  if (locked.value) return
  clearHint()
  selected.value = null
  const before = run.value
  const offer = offerMove(SHAPES_TUTORIAL, tutorial.value, { a, b }, before)
  tutorial.value = offer.state
  if (!offer.accept) {
    // A swap without a match bounces back, as in the game (nothing changes).
    const ctx = { rng: createRng(0), geo: before.geo, kinds: before.kinds, nextId: before.nextId }
    const tried = resolveMove(before.board, a, b, ctx)
    if (!tried.valid) await animator.play(tried.phases, before.board)
    scheduleHint()
    return
  }
  const outcome = tutorialMove(before, a, b)
  run.value = outcome.run
  await animator.play(outcome.result.phases, outcome.result.board, {
    onShuffle: () => showToast(t('shapes.board.shuffled')),
  })
  tutorial.value = afterMove(SHAPES_TUTORIAL, tutorial.value, { a, b }, before, outcome.run)
  if (tutorial.value.done) markTutorialDone('shapes')
  scheduleHint()
}

function onNext(): void {
  tutorial.value = nextStep(SHAPES_TUTORIAL, tutorial.value)
  if (tutorial.value.done) markTutorialDone('shapes')
  scheduleHint()
}

function skip(): void {
  markTutorialDone('shapes')
  void returnTo(router, { name: 'shapes' })
}

onBeforeUnmount(() => {
  animator.stop()
  clearHint()
})
</script>

<template>
  <GardenBackdrop />
  <AppBar
    class="shapes-play-bar"
    :title="t('common.tutorial.pageTitle', { game: t('shapes.name') })"
    :back-to="{ name: 'shapes' }"
  />

  <main class="page play">
    <ShapesHud mode="zen" :score="run.score" />
    <div class="board-wrap" :style="{ '--w': run.geo.width, '--h': run.geo.height }">
      <ShapesBoard
        :geo="run.geo"
        :pieces="animator.pieces.value"
        :effects="animator.effects.value"
        :selected="selected"
        :hint="hint"
        :marks="marks"
        :locked="locked"
        @swap="onSwap"
        @select="selected = $event"
        @interact="scheduleHint"
      />
      <BoardParticles
        :geo="run.geo"
        :effects="animator.effects.value"
        :field="null"
        :animating="animator.animating.value"
      />
      <div v-if="frozen && !tutorial.done" class="frozen" role="img" :aria-label="t('common.paused')">
        <AppIcon name="pause" :size="64" />
      </div>
    </div>
    <TutorialCoach
      :step="tutorial.index + 1"
      :total="SHAPES_TUTORIAL.steps.length"
      :text="step ? t(step.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="step?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t('shapes.modes.zen') })"
      @next="onNext"
      @skip="skip"
      @play="router.replace({ name: 'shapes-play', params: { mode: 'zen' }, query: { new: '1' } })"
      @menu="returnTo(router, { name: 'shapes' })"
    />
  </main>
</template>

<style scoped>
.play {
  position: relative;
  z-index: 1;
  overflow-x: clip;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding-top: var(--space-2);
}

.play > :deep(.hud) {
  width: 100%;
}

.board-wrap {
  --w: 6;
  --h: 6;

  /* Room for the coach card below the board. */
  width: min(100%, 440px, calc(100dvh - 400px - env(safe-area-inset-top) - env(safe-area-inset-bottom)));
  position: relative;
  min-width: min(100%, 240px);
  margin: 0 auto;
  padding: 7px;
  border-radius: 23px;
  background:
    linear-gradient(180deg, rgb(255 255 255 / 22%), transparent 40%),
    repeating-linear-gradient(92deg, #b97a43 0 9px, #a96c38 9px 15px, #c4864d 15px 26px);
  box-shadow:
    0 0 0 2.5px #5a3515,
    inset 0 2px 0 rgb(255 230 190 / 60%),
    inset 0 -3px 0 rgb(60 30 0 / 35%),
    0 12px 26px rgb(30 20 0 / 40%);
}

:root[data-theme='dark'] .board-wrap {
  background:
    linear-gradient(180deg, rgb(255 255 255 / 10%), transparent 40%),
    repeating-linear-gradient(92deg, #6b4a32 0 9px, #5e402b 9px 15px, #74513a 15px 26px);
  box-shadow:
    0 0 0 2.5px #24160c,
    inset 0 2px 0 rgb(255 220 180 / 25%),
    inset 0 -3px 0 rgb(0 0 0 / 40%),
    0 12px 26px rgb(0 0 0 / 55%);
}

/* Frozen between the steps: a large pause sign in the middle, see-through over the pieces. */
.frozen {
  position: absolute;
  inset: 0;
  z-index: 6;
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

/* The app bar floats over the garden sky. */
:global(.app-bar.shapes-play-bar) {
  background: linear-gradient(180deg, rgb(255 255 255 / 45%), rgb(255 255 255 / 0%));
}

:global(:root[data-theme='dark'] .app-bar.shapes-play-bar) {
  background: linear-gradient(180deg, rgb(10 12 30 / 55%), rgb(10 12 30 / 0%));
}
</style>
