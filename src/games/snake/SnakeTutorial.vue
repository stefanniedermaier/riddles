<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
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
import { currentStep, markTutorialDone, nextStep, reportEvent, startTutorial, type TutorialState } from '@/core/tutorial'
import { returnTo } from '@/core/navigation'
import { step, type SnakeRun } from './logic/engine'
import { SNAKE_TUTORIAL, TUTORIAL_INTERVAL, tutorialFood, tutorialStart, type SnakeEvent } from './logic/tutorial'
import type { Direction } from './logic/types'
import SnakeBoard from './SnakeBoard.vue'
import { snakeSettings } from './settings'
import { useSnakeLoop } from './useSnakeLoop'

/**
 * The Snake tutorial (plan 28): a slow snake on a small board, frozen between the steps. A
 * step that waits for an event (turns, fruit) runs the game; a crash goes back to the start
 * of the step or to its last fruit – no game over, so there is time to practise. While the
 * game is frozen for an explanation, a pause sign lies on the board. Saves nothing (no run,
 * no score, no statistics).
 */
const router = useRouter()
const run = shallowRef<SnakeRun>(tutorialStart())
const leftTail = ref<number | null>(null)
const tutorial = ref<TutorialState>(startTutorial())
const current = computed(() => currentStep(SNAKE_TUTORIAL, tutorial.value))
const board = ref<InstanceType<typeof SnakeBoard> | null>(null)
/** The run as a step began or its last fruit was eaten: a crash goes back to it. */
let checkpoint: SnakeRun = run.value
/** Turns given in the current step (the turn step asks for a few). */
let turns = 0
/** The turn just given (not applied before the next step): the fruit is placed ahead of it. */
let heading: Direction | null = null

function report(event: SnakeEvent): void {
  const before = tutorial.value.index
  tutorial.value = reportEvent(SNAKE_TUTORIAL, tutorial.value, event)
  if (tutorial.value.index !== before) loop.pause()
}

function advance(turn: Direction | undefined): boolean {
  const outcome = step(run.value, turn)
  if (outcome.died) {
    // Back to the start of this step, with a word why.
    loop.pause()
    loop.clear()
    run.value = checkpoint
    turns = 0
    leftTail.value = null
    tutorial.value = { ...tutorial.value, nudge: 'snake.tutorial.crashed', praised: false }
    return false
  }
  run.value = outcome.run
  heading = null
  leftTail.value = outcome.leftTail
  if (outcome.ate) {
    checkpoint = outcome.run
    report({ kind: 'eat', eaten: outcome.run.eaten })
  }
  return loop.running.value
}

const loop = useSnakeLoop({
  interval: () => TUTORIAL_INTERVAL,
  direction: () => run.value.direction,
  step: advance,
  onFrame: (progress) => board.value?.setProgress(progress),
})

// A new step: freeze, and place the first fruit where the step needs it (a fruit already
// on the board stays where it is).
watch(
  () => tutorial.value.index,
  () => {
    const next = current.value
    if (next?.target?.kind === 'control' && next.target.id === 'food' && run.value.food < 0) {
      run.value = { ...run.value, food: tutorialFood({ ...run.value, direction: heading ?? run.value.direction }) }
    }
    checkpoint = run.value
    turns = 0
    if (tutorial.value.done) markTutorialDone('snake')
  },
)

function onTurn(direction: Direction): void {
  if (current.value?.kind !== 'event') return
  if (loop.turn(direction)) {
    heading = direction
    turns++
    report({ kind: 'turn', direction, turns })
  }
  if (current.value?.kind === 'event' && !loop.running.value) loop.start()
}

function onTap(): void {
  if (current.value?.kind === 'event' && !loop.running.value) loop.start()
}

function onKeydown(event: KeyboardEvent): void {
  const direction = directionFromKey(event.key)
  if (!direction) return
  event.preventDefault()
  onTurn(direction)
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  loop.pause()
})

function onNext(): void {
  tutorial.value = nextStep(SNAKE_TUTORIAL, tutorial.value)
}

function skip(): void {
  markTutorialDone('snake')
  void returnTo(router, { name: 'snake' })
}

/** Nothing to do until *Next* (or the end): the game is frozen. */
const frozen = computed(() => current.value?.kind !== 'event')

const hud = computed(() => [
  { label: t('common.score'), value: formatNumber(run.value.score) },
  { label: t('snake.play.length'), value: formatNumber(run.value.body.length) },
])
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('snake.name') })" :back-to="{ name: 'snake' }" />

  <ArcadeMain backdrop="snake" :class="{ 'play--pad': snakeSettings.pad }">
    <ArcadeHud game="snake" :stats="hud" />
    <div class="board-wrap" :class="{ 'board-wrap--food': current?.target?.kind === 'control' }">
      <SnakeBoard
        ref="board"
        :size="run.size"
        :body="run.body"
        :left-tail="leftTail"
        :direction="run.direction"
        :food="run.food"
        :stones="[]"
        :wrap="false"
        :dead="false"
        @turn="onTurn"
        @tap="onTap"
        @multitouch="loop.pause"
      />
      <div v-if="frozen" class="frozen" role="img" :aria-label="t('common.paused')">
        <AppIcon name="pause" :size="64" />
      </div>
    </div>
    <DirectionPad v-if="snakeSettings.pad" game="snake" @turn="onTurn" />
    <TutorialCoach
      :step="tutorial.index + 1"
      :total="SNAKE_TUTORIAL.steps.length"
      :text="current ? t(current.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="current?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t('snake.variants.classic') })"
      @next="onNext"
      @skip="skip"
      @play="router.replace({ name: 'snake-play', params: { variant: 'classic' }, query: { new: '1' } })"
      @menu="returnTo(router, { name: 'snake' })"
    />
  </ArcadeMain>
</template>

<style scoped>
.board-wrap {
  --reserved: 380px;

  position: relative;
  width: min(100%, 440px, calc(100dvh - var(--reserved) - env(safe-area-inset-top) - env(safe-area-inset-bottom)));
  min-width: min(100%, 220px);
}

.play--pad .board-wrap {
  --reserved: 500px;
}

/* Frozen between the steps: a large pause sign in the middle, see-through over the snake. */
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

/* The coach points at the fruit: a pulsing ring (a static one with reduced motion). */
.board-wrap--food :deep(.food__fruit) {
  stroke: #fff;
  stroke-width: 0.07;
}

:root:not([data-motion='reduced']) .board-wrap--food :deep(.food__fruit) {
  animation: coach-food 0.9s ease-in-out infinite;
}

@keyframes coach-food {
  50% {
    stroke-width: 0.16;
  }
}

:deep(.coach) {
  max-width: 520px;
}
</style>
