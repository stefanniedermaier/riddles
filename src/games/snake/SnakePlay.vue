<script setup lang="ts">
import { computed, ref, shallowRef, watch, type ShallowRef } from 'vue'

import AppButton from '@/components/AppButton.vue'
import ArcadeBar from '@/components/ArcadeBar.vue'
import ArcadeHud from '@/components/ArcadeHud.vue'
import ArcadeMain from '@/components/ArcadeMain.vue'
import DirectionPad from '@/components/DirectionPad.vue'
import PauseMenu from '@/components/PauseMenu.vue'
import ResultDialog from '@/components/ResultDialog.vue'
import { dialogOpen } from '@/core/dialogs'
import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { directionFromKey } from '@/core/input'
import { randomSeed } from '@/core/rng'
import { motionEnabled } from '@/core/theme'
import { useArcadeSession } from '@/core/useArcadeSession'
import type { PlayRouteProps } from '../routes'
import type { Variant } from './index'
import { newRun, obstaclesOf, step, stepInterval, type SnakeRun } from './logic/engine'
import { OPPOSITE, type Direction } from './logic/types'
import SnakeBoard from './SnakeBoard.vue'
import SnakeRules from './SnakeRules.vue'
import { snakeSettings } from './settings'
import { chosenSpeed } from './speeds'
import { recordBestSpeed, runSlot } from './store'
import { useSnakeLoop } from './useSnakeLoop'

const props = defineProps<PlayRouteProps & { variant: Variant }>()

/** The death blink runs this long before the result dialog opens (with motion). */
const DEATH_MS = 900

interface GameOverResult {
  score: number
  best: number
  length: number
  won: boolean
  newBest: boolean
}

// ---------------------------------------------------------------------------
// Session: a new run (`?new=1`) or the saved one of this mode; saved once it has taken a
// step – on every fruit, every pause and when leaving (not on every step).

const slot = runSlot(props.variant)
const session = useArcadeSession<SnakeRun, GameOverResult>({
  gameId: 'snake',
  variant: props.variant,
  slot,
  newGame: props.newGame,
  params: { variant: props.variant },
  create: () => newRun(props.variant, chosenSpeed.value, randomSeed()),
  snapshot: (): SnakeRun | null => (run.value && !run.value.over ? run.value : null),
  hasMoves: (current) => current.steps > 0,
  abandon: () => recordRun(run.value!),
  restart,
  pause,
  onKeydown,
})
const { menuOpen, showRules, confirmNew, result } = session

const run: ShallowRef<SnakeRun | null> = shallowRef(session.initial)
/** Tail cell given up by the last step (the board lets the tail glide out of it). */
const leftTail = ref<number | null>(null)

const calm = computed(() => run.value?.speed === 'calm')
const stones = computed(() => (run.value ? obstaclesOf(run.value) : []))

const dying = ref(false)

const bestScore = session.best(() => run.value?.score ?? 0)

const title = t('common.arcade.title', { game: t('snake.name'), variant: t(`snake.variants.${props.variant}`) })

// ---------------------------------------------------------------------------
// Steps

const board = ref<InstanceType<typeof SnakeBoard> | null>(null)

function advance(turn: Direction | undefined): boolean {
  const current = run.value
  if (!current || current.over) return false
  session.countStart(current)
  const outcome = step(current, turn)
  run.value = outcome.run
  leftTail.value = outcome.leftTail
  if (outcome.run.over) {
    finishRun(outcome.run)
    return false
  }
  if (outcome.ate) session.persist()
  return true
}

const loop = useSnakeLoop({
  interval: () => (run.value ? stepInterval(run.value) : 1000),
  direction: () => run.value?.direction ?? 'right',
  step: advance,
  // The glide between two cells goes straight to the board: nothing re-renders per frame.
  onFrame: (progress) => board.value?.setProgress(progress),
})

/** Waiting for the first input – at the start and after every pause. */
const waiting = ref(true)

function play(): void {
  if (!run.value || run.value.over || blocked.value || calm.value) return
  waiting.value = false
  loop.start()
}

function pause(): void {
  if (!loop.running.value) return
  loop.pause()
  waiting.value = true
  session.persist()
}

const blocked = computed(
  () => !run.value || run.value.over || dialogOpen.value || result.value !== null || dying.value,
)

// Any dialog pauses the game (menu, rules, an update prompt …).
watch(dialogOpen, (open) => {
  if (open) pause()
})

/** Records score and best speed of a run that had steps. */
function recordRun(current: SnakeRun): boolean {
  const { newBest, improved } = session.finish(current.score)
  // The speed belongs to the best score: kept with the first score and every better one.
  if (improved) recordBestSpeed(props.variant, current.speed)
  return newBest
}

function finishRun(current: SnakeRun): void {
  loop.pause()
  slot.clear()
  const newBest = recordRun(current)
  const show = () => {
    dying.value = false
    result.value = {
      score: current.score,
      best: bestScore.value,
      length: current.body.length,
      won: current.won,
      newBest,
    }
  }
  if (motionEnabled.value && !current.won) {
    dying.value = true
    session.later(show, DEATH_MS)
  } else {
    show()
  }
}

// ---------------------------------------------------------------------------
// Input

/** Screen readers: where the fruit is, after every step of the calm speed (polite). */
const summary = ref('')

function describe(current: SnakeRun): string {
  if (current.food < 0) return t('snake.play.summary', { length: current.body.length, where: t('snake.play.noFood') })
  const size = current.size
  const head = current.body[0]!
  const dx = (current.food % size) - (head % size)
  const dy = Math.floor(current.food / size) - Math.floor(head / size)
  const parts = [
    dx !== 0 ? t(`snake.play.towards.${dx > 0 ? 'right' : 'left'}`, { n: Math.abs(dx) }) : null,
    dy !== 0 ? t(`snake.play.towards.${dy > 0 ? 'down' : 'up'}`, { n: Math.abs(dy) }) : null,
  ].filter(Boolean)
  return t('snake.play.summary', { length: current.body.length, where: parts.join(', ') })
}

function onTurn(direction: Direction): void {
  if (blocked.value || !run.value) return
  if (calm.value) {
    // One step per input; the same direction again moves straight on.
    if (direction === OPPOSITE[run.value.direction]) return
    waiting.value = false
    if (advance(direction) && run.value) summary.value = describe(run.value)
    return
  }
  loop.turn(direction)
  if (!loop.running.value) play()
}

function onTap(): void {
  if (blocked.value || !run.value) return
  if (calm.value) onTurn(run.value.direction)
  else if (!loop.running.value) play()
}

function onKeydown(event: KeyboardEvent): void {
  const direction = directionFromKey(event.key)
  if (direction) {
    event.preventDefault()
    onTurn(direction)
    return
  }
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
  if (key === ' ' || key === 'p' || key === 'Escape') {
    // Space on a focused button presses that button instead.
    if (key === ' ' && event.target instanceof Element && event.target.closest('button')) return
    event.preventDefault()
    if (loop.running.value) pause()
    else if (key !== 'Escape') onTap()
  }
}

// ---------------------------------------------------------------------------
// New run

function restart(next: SnakeRun): void {
  loop.pause()
  loop.clear()
  dying.value = false
  waiting.value = true
  leftTail.value = null
  summary.value = ''
  run.value = next
}

const resultRows = computed(() => {
  const r = result.value
  if (!r || !run.value) return []
  return [
    { label: t('common.score'), value: formatNumber(r.score), highlight: r.newBest },
    { label: t('common.best'), value: formatNumber(r.best) },
    { label: t('snake.result.length'), value: formatNumber(r.length) },
    { label: t('snake.result.speed'), value: t(`snake.speeds.${run.value.speed}`) },
  ]
})

const hud = computed(() =>
  run.value
    ? [
        { label: t('common.score'), value: formatNumber(run.value.score) },
        { label: t('snake.play.length'), value: formatNumber(run.value.body.length) },
        { label: t('snake.play.best'), value: formatNumber(bestScore.value), accent: true },
      ]
    : [],
)
</script>

<template>
  <ArcadeBar
    v-model:rules-open="showRules"
    :title="title"
    :back-to="{ name: 'snake' }"
    :tutorial="{ name: 'snake-tutorial' }"
    :can-pause="run !== null"
    :pause-disabled="result !== null"
    @pause="menuOpen = true"
  >
    <SnakeRules />
  </ArcadeBar>

  <ArcadeMain v-if="run" backdrop="snake" :class="{ 'play--pad': snakeSettings.pad }">
    <ArcadeHud game="snake" :stats="hud" />

    <div class="board-wrap">
      <SnakeBoard
        ref="board"
        :size="run.size"
        :body="run.body"
        :left-tail="leftTail"
        :direction="run.direction"
        :food="run.food"
        :stones="stones"
        :wrap="variant === 'open'"
        :dead="dying"
        @turn="onTurn"
        @tap="onTap"
        @multitouch="pause"
      />
      <p v-if="waiting && !calm && !run.over" class="board-note">
        <span>{{ run.steps === 0 ? t('snake.play.start') : t('snake.play.resume') }}</span>
      </p>
    </div>

    <DirectionPad v-if="snakeSettings.pad" game="snake" @turn="onTurn" />
    <p class="hint muted">{{ calm ? t('snake.play.calmHint') : t('snake.play.hint') }}</p>
    <p class="visually-hidden" aria-live="polite">{{ summary }}</p>
  </ArcadeMain>

  <PauseMenu
    v-model:open="menuOpen"
    v-model:confirm="confirmNew"
    :confirm-message="t('snake.pause.confirmNew')"
    @new="session.requestNew"
    @confirmed="session.startNew"
    @quit="session.toMenu"
  />

  <ResultDialog
    :on-menu="session.toMenu"
    :menu-label="t('snake.result.menu')"
    :on-home="session.toHome"
    :open="result !== null"
    :title="result?.won ? t('snake.result.won') : t('snake.result.gameOver')"
    :share="result ? { game: 'snake', variant, result: formatNumber(result.score), kind: 'score', newBest: result.newBest } : undefined"
    :celebrate="(result?.newBest || result?.won) ?? false"
    :rows="resultRows"
    :badge="result?.newBest ? t('common.newBest') : undefined"
  >
    <template #actions>
      <AppButton variant="primary" block @click="session.startNew">{{ t('common.arcade.playAgain') }}</AppButton>
    </template>
  </ResultDialog>
</template>

<style scoped>
.board-wrap {
  --reserved: 250px;

  position: relative;
  /* Width-bound on phones, height-bound on short screens. */
  width: min(
    100%,
    520px,
    calc(100dvh - var(--reserved) - env(safe-area-inset-top) - env(safe-area-inset-bottom))
  );
  min-width: min(100%, 240px);
}

/* Room for the direction buttons below the board. */
.play--pad .board-wrap {
  --reserved: 380px;
}

/* Start / paused note in the lower part of the board (the snake starts in the middle); taps go
 * through to the board. */
.board-note {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: end center;
  margin: 0;
  padding: var(--space-4) var(--space-4) 12%;
  pointer-events: none;
}

.board-note span {
  max-width: 18em;
  padding: var(--space-2) var(--space-3);
  background: color-mix(in srgb, var(--color-surface) 92%, transparent);
  box-shadow: var(--shadow-md);
  font-weight: 700;
  text-align: center;
}

.hint {
  font-size: var(--text-sm);
  text-align: center;
}
</style>
