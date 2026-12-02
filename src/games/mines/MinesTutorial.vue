<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppButton from '@/components/AppButton.vue'
import GameBackdrop from '@/components/GameBackdrop.vue'
import SegmentedControl from '@/components/SegmentedControl.vue'
import TutorialCoach from '@/components/TutorialCoach.vue'
import { t } from '@/core/i18n'
import { returnTo } from '@/core/navigation'
import {
  afterMove,
  currentStep,
  markTutorialDone,
  nextStep,
  offerMove,
  startTutorial,
  type TutorialState,
} from '@/core/tutorial'
import { puzzleInfo } from './logic/board'
import { chord, flagAllMines, isSolved, minesLeft, reveal, toggleFlag, type MoveResult } from './logic/rules'
import { MINES_TUTORIAL, tutorialStart, type TutorialGame, type TutorialMove } from './logic/tutorial'
import { FLAGGED, REVEALED, type CellState } from './logic/types'
import MinesBoard from './MinesBoard.vue'
import { minesSettings } from './settings'

/**
 * The Mines tutorial (plan 28): the real board, input and rules on a hand-made board, guided
 * step by step by the coach. Saves nothing – no game, no statistics, no time. A tap on a mine
 * is refused with a nudge instead of ending the game.
 */
const router = useRouter()

type Tool = 'reveal' | 'flag'

const tool = ref<Tool>('reveal')
const toolOptions = computed(() => [
  { value: 'reveal' as const, label: t('mines.play.reveal') },
  { value: 'flag' as const, label: t('mines.play.flag') },
])

const game = ref<TutorialGame>(tutorialStart())
const tutorial = ref<TutorialState>(startTutorial())

const step = computed(() => currentStep(MINES_TUTORIAL, tutorial.value))
const target = computed(() => step.value?.target ?? null)
const mark = computed(() => (target.value?.kind === 'cells' ? target.value.cells : null))
const spot = (id: string) => target.value?.kind === 'control' && target.value.id === id
const counts = computed(() => puzzleInfo(game.value.puzzle).counts)
const left = computed(() => minesLeft(game.value.puzzle, game.value.cells))
const solved = computed(() => isSolved(game.value.puzzle, game.value.cells))

/** What the player's input does on this board – the same as in the real game. */
function resolve(cell: number, action: Tool): { move: TutorialMove; result: CellState[] | MoveResult } | null {
  const { puzzle, cells } = game.value
  if (cells[cell] === REVEALED) {
    const result = chord(puzzle, cells, cell)
    return result.kind === 'none' ? null : { move: { kind: 'chord', cell }, result }
  }
  if (action === 'reveal') {
    const result = reveal(puzzle, cells, cell)
    return result.kind === 'none' ? null : { move: { kind: 'reveal', cell }, result }
  }
  const next = toggleFlag(cells, cell)
  if (!next) return null
  return { move: { kind: next[cell] === FLAGGED ? 'flag' : 'unflag', cell }, result: next }
}

function act(cell: number, action: Tool): void {
  const resolved = resolve(cell, action)
  // A tap that changes nothing (an open cell, a number without enough flags) does nothing.
  if (!resolved) return
  const { move, result } = resolved
  const current = game.value
  const offer = offerMove(MINES_TUTORIAL, tutorial.value, move, current)
  const hit = !Array.isArray(result) && result.kind === 'hit'
  tutorial.value = offer.accept || !hit ? offer.state : { ...offer.state, nudge: 'mines.tutorial.mine' }
  if (!offer.accept || hit) return
  const cells = Array.isArray(result) ? result : result.kind === 'ok' ? result.cells : current.cells
  const next: TutorialGame = { ...current, cells }
  tutorial.value = afterMove(MINES_TUTORIAL, tutorial.value, move, current, next)
  // Solved: every mine gets its flag, as in the real game.
  game.value = isSolved(next.puzzle, next.cells) ? { ...next, cells: flagAllMines(next.puzzle, next.cells) } : next
  if (tutorial.value.done) markTutorialDone('mines')
}

const other = (action: Tool): Tool => (action === 'reveal' ? 'flag' : 'reveal')

function onNext(): void {
  tutorial.value = nextStep(MINES_TUTORIAL, tutorial.value)
  if (tutorial.value.done) markTutorialDone('mines')
}

function skip(): void {
  markTutorialDone('mines')
  void returnTo(router, { name: 'mines' })
}
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('mines.name') })" back-to="/mines" />

  <main class="puzzle-play">
    <GameBackdrop game="mines" />
    <div class="hud tabular">
      <div class="hud__item">
        <span class="hud__label">{{ t('common.difficulty') }}</span>
        <span class="hud__value hud__value--level">{{ t('common.tutorial.title') }}</span>
      </div>
      <div class="hud__item" :aria-label="t('mines.play.minesLeftValue', { count: left })">
        <span class="hud__label">{{ t('mines.play.minesLeft') }}</span>
        <span class="hud__value">{{ left }}</span>
      </div>
    </div>

    <div class="board-wrap" :style="{ '--ratio': game.puzzle.width / game.puzzle.height }">
      <MinesBoard
        :width="game.puzzle.width"
        :height="game.puzzle.height"
        :cells="game.cells"
        :counts="counts"
        :mark="mark"
        :long-press="minesSettings.longPress"
        :disabled="step?.kind !== 'act'"
        :solved="solved"
        @tap="act($event, tool)"
        @alt="act($event, other(tool))"
        @flag="act($event, 'flag')"
      />
    </div>

    <div class="toolbar">
      <SegmentedControl v-model="tool" :options="toolOptions" :label="t('mines.play.tool')">
        <template #icon="{ value }">
          <span v-if="value === 'reveal'" class="tool__swatch" aria-hidden="true" />
          <svg v-else class="tool__flag" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 3.5v17M4.5 20.5h7" />
            <path class="tool__cloth" d="M8 4.2l10 4.3-10 4.3z" />
          </svg>
        </template>
      </SegmentedControl>
      <AppButton
        v-if="spot('hint')"
        icon="hint"
        class="toolbar__icon toolbar__spot"
        :label="t('common.hint')"
        tabindex="-1"
        aria-hidden="true"
      />
    </div>

    <TutorialCoach
      :step="tutorial.index + 1"
      :total="MINES_TUTORIAL.steps.length"
      :text="step ? t(step.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="step?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t('difficulty.easy') })"
      @next="onNext"
      @skip="skip"
      @play="router.replace({ name: 'mines-play', query: { new: 'easy' } })"
      @menu="returnTo(router, { name: 'mines' })"
    />
  </main>
</template>

<style scoped>
.puzzle-play {
  gap: var(--space-2);
}

.hud__value--level {
  font-size: var(--text-md);
  color: var(--game-mines);
}

.board-wrap {
  /* Room for the coach under the board; a margin so the mark around edge cells shows in full. */
  width: min(100%, 400px, calc((100dvh - 420px - env(safe-area-inset-top) - env(safe-area-inset-bottom)) * var(--ratio)));
  min-width: min(100%, 220px);
  padding: 2px;
}

.toolbar {
  flex: none;
}

/* A button the coach points at: the shared mark colour, steady (plan 28 §11.1). */
.toolbar__spot {
  outline: 3px solid var(--color-mark);
  outline-offset: 3px;
  pointer-events: none;
}

.tool__swatch {
  width: 14px;
  height: 14px;
  border: 1px solid var(--color-border);
  border-radius: 3px;
  background: var(--color-surface);
}

.tool__flag {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentcolor;
  stroke-width: 2;
  stroke-linecap: round;
}

.tool__cloth {
  fill: var(--color-error);
  stroke: var(--color-error);
  stroke-width: 1.2;
  stroke-linejoin: round;
}
</style>
