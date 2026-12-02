<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppButton from '@/components/AppButton.vue'
import GameBackdrop from '@/components/GameBackdrop.vue'
import TutorialCoach from '@/components/TutorialCoach.vue'
import { t } from '@/core/i18n'
import { returnTo } from '@/core/navigation'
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
import { colors, isSolved } from './logic/rules'
import { PIPES_TUTORIAL, tutorialStart, type TutorialGame, type TutorialMove } from './logic/tutorial'
import { sourcesOf } from './logic/types'
import PipesBoard from './PipesBoard.vue'

/**
 * The Pipes tutorial (plan 28): the real board, input and rules on a hand-made network, guided
 * step by step by the coach. Saves nothing – no game, no statistics, no time.
 */
const router = useRouter()

const game = ref<TutorialGame>(tutorialStart())
const tutorial = ref<TutorialState>(startTutorial())

const step = computed(() => currentStep(PIPES_TUTORIAL, tutorial.value))
const target = computed(() => step.value?.target ?? null)
const mark = computed(() => (target.value?.kind === 'cells' ? target.value.cells : null))
const spot = (id: string) => target.value?.kind === 'control' && target.value.id === id

const water = computed(() => colors(game.value.puzzle, game.value.turns))
const sources = computed(() => sourcesOf(game.value.puzzle))
const lockedSet = computed(() => new Set(game.value.locked))
const waterPercent = computed(() => Math.round((water.value.filter((c) => c >= 0).length / water.value.length) * 100))
const solved = computed(() => isSolved(game.value.puzzle, game.value.turns))
/** Undo works where the real game offers it: in free play, with turns to take back. */
const canUndo = computed(() => step.value?.kind === 'act' && !step.value.target && game.value.undo.length > 0)

/** The board after a move – the same changes as in the real game. */
function apply(current: TutorialGame, move: TutorialMove): TutorialGame {
  if (move.kind === 'undo') {
    const cell = current.undo[current.undo.length - 1]!
    return {
      ...current,
      turns: current.turns.map((turn, c) => (c === cell ? (turn + 3) % 4 : turn)),
      locked: current.locked.filter((c) => c !== cell),
      undo: current.undo.slice(0, -1),
    }
  }
  if (move.kind === 'rotate') {
    return {
      ...current,
      turns: current.turns.map((turn, c) => (c === move.cell ? (turn + 1) % 4 : turn)),
      undo: [...current.undo, move.cell],
    }
  }
  const locked = move.kind === 'lock' ? [...current.locked, move.cell] : current.locked.filter((c) => c !== move.cell)
  return { ...current, locked }
}

function play(move: TutorialMove): void {
  const current = game.value
  const offer = offerMove(PIPES_TUTORIAL, tutorial.value, move, current)
  tutorial.value = offer.state
  if (!offer.accept) return
  const next = apply(current, move)
  game.value = next
  tutorial.value = afterMove(PIPES_TUTORIAL, tutorial.value, move, current, next)
  if (tutorial.value.done) markTutorialDone('pipes')
}

function onRotate(cell: number): void {
  // As in the real game: a locked tile does not turn.
  if (lockedSet.value.has(cell)) {
    showToast(t('pipes.play.locked'))
    return
  }
  play({ kind: 'rotate', cell })
}

function onLock(cell: number): void {
  play({ kind: lockedSet.value.has(cell) ? 'unlock' : 'lock', cell })
}

function undo(): void {
  if (canUndo.value) play({ kind: 'undo' })
}

function onNext(): void {
  tutorial.value = nextStep(PIPES_TUTORIAL, tutorial.value)
  if (tutorial.value.done) markTutorialDone('pipes')
}

function skip(): void {
  markTutorialDone('pipes')
  void returnTo(router, { name: 'pipes' })
}
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('pipes.name') })" back-to="/pipes" />

  <main class="puzzle-play">
    <GameBackdrop game="pipes" />
    <div class="hud tabular">
      <div class="hud__item">
        <span class="hud__label">{{ t('common.difficulty') }}</span>
        <span class="hud__value hud__value--level">{{ t('common.tutorial.title') }}</span>
      </div>
      <div class="hud__item" :class="{ 'hud__item--spot': spot('water') }">
        <span class="hud__label">{{ t('pipes.play.connected') }}</span>
        <span class="hud__value">{{ waterPercent }} %</span>
      </div>
    </div>

    <div class="board-wrap">
      <PipesBoard
        :width="game.puzzle.width"
        :height="game.puzzle.height"
        :sources="sources"
        :solution="game.puzzle.solution"
        :turns="game.turns"
        :locked="lockedSet"
        :water="water"
        :mark="mark"
        :disabled="step?.kind !== 'act'"
        :solved="solved"
        @rotate="onRotate"
        @lock="onLock"
      />
    </div>

    <div class="toolbar">
      <AppButton icon="undo" :disabled="!canUndo" @click="undo">{{ t('pipes.play.undo') }}</AppButton>
      <AppButton v-if="spot('hint')" icon="hint" class="toolbar__spot" tabindex="-1" aria-hidden="true">
        {{ t('common.hint') }}
      </AppButton>
    </div>

    <TutorialCoach
      :step="tutorial.index + 1"
      :total="PIPES_TUTORIAL.steps.length"
      :text="step ? t(step.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="step?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t('difficulty.easy') })"
      @next="onNext"
      @skip="skip"
      @play="router.replace({ name: 'pipes-play', query: { new: 'easy' } })"
      @menu="returnTo(router, { name: 'pipes' })"
    />
  </main>
</template>

<style scoped>
.puzzle-play {
  gap: var(--space-2);
}

.hud__value--level {
  font-size: var(--text-md);
  color: var(--game-pipes);
}

/* A HUD item or button the coach points at: the shared mark colour, steady (plan 28 §11.1). */
.hud__item--spot {
  outline: 3px solid var(--color-mark);
  outline-offset: 4px;
}

.board-wrap {
  /* Room for the coach under the board; a margin so the mark around edge tiles shows in full. */
  width: min(100%, 380px, calc(100dvh - 420px - env(safe-area-inset-top) - env(safe-area-inset-bottom)));
  min-width: min(100%, 220px);
  padding: 4px;
}

.toolbar {
  flex: none;
}

/* Only shown, for the last step (the tutorial gives no hints). */
.toolbar__spot {
  outline: 3px solid var(--color-mark);
  outline-offset: 3px;
  pointer-events: none;
}
</style>
