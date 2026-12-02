<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppButton from '@/components/AppButton.vue'
import AppIcon from '@/components/AppIcon.vue'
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
import type { LineRef } from './logic/lines'
import { applyStroke, beginStroke, isSolved, lineSatisfied, moveStroke, strokeCells, type Stroke } from './logic/rules'
import {
  CROSS_STEP,
  FINISH_STEP,
  NONOGRAM_TUTORIAL,
  tutorialStart,
  type TutorialGame,
  type TutorialMove,
} from './logic/tutorial'
import type { CellMark, Tool } from './logic/types'
import NonogramBoard from './NonogramBoard.vue'
import { nonogramSettings } from './settings'

/**
 * The Nonogram tutorial (plan 28): the real board, tools and rules on a hand-made picture,
 * guided step by step by the coach. A stroke is offered when it starts (the wrong tool is
 * refused at once) and when it ends; a refused stroke is taken back. Saves nothing – no game,
 * no statistics, no time.
 */
const router = useRouter()

const game = ref<TutorialGame>(tutorialStart())
const tutorial = ref<TutorialState>(startTutorial())
const tool = ref<Tool>('fill')
const toolOptions = computed(() => [
  { value: 'fill' as const, label: t('nonogram.play.fill') },
  { value: 'cross' as const, label: t('nonogram.play.cross') },
])
const stroke = shallowRef<Stroke | null>(null)
const focusCell = ref<number | null>(null)

const puzzle = computed(() => game.value.puzzle)
const step = computed(() => currentStep(NONOGRAM_TUTORIAL, tutorial.value))
const target = computed(() => step.value?.target ?? null)
const markCells = computed(() => (target.value?.kind === 'cells' ? target.value.cells : null))
/** The line whose clue the step is about: the row or column all its cells lie in. */
const markLine = computed<LineRef | null>(() => {
  const cells = markCells.value
  if (!cells?.length) return null
  const { width } = puzzle.value
  const row = Math.floor(cells[0]! / width)
  if (cells.every((cell) => Math.floor(cell / width) === row)) return { kind: 'row', index: row }
  const col = cells[0]! % width
  return cells.every((cell) => cell % width === col) ? { kind: 'col', index: col } : null
})
const spot = (id: string) => target.value?.kind === 'control' && target.value.id === id
/** The tool switch is marked while the step needs the other tool. */
const spotTool = computed(
  () => (step.value?.text === CROSS_STEP && tool.value === 'fill') || (step.value?.text === FINISH_STEP && tool.value === 'cross'),
)

const shownCells = computed<CellMark[]>(() =>
  stroke.value ? applyStroke(game.value.cells, stroke.value, puzzle.value.width) : game.value.cells,
)
const rowsDone = computed(() => puzzle.value.rowClues.map((_, index) => lineSatisfied(puzzle.value, shownCells.value, { kind: 'row', index })))
const colsDone = computed(() => puzzle.value.colClues.map((_, index) => lineSatisfied(puzzle.value, shownCells.value, { kind: 'col', index })))

/** F / X pick the tool, as in a real game. */
function onKeydown(event: KeyboardEvent): void {
  if (event.ctrlKey || event.metaKey || event.altKey) return
  const key = event.key.toLowerCase()
  if (key === 'f') tool.value = 'fill'
  else if (key === 'x') tool.value = 'cross'
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

function onStart(cell: number): void {
  if (step.value?.kind !== 'act') return
  focusCell.value = cell
  const next = beginStroke(game.value.cells, cell, tool.value)
  const offer = offerMove(NONOGRAM_TUTORIAL, tutorial.value, { cells: [cell], mark: next.to }, game.value)
  tutorial.value = offer.state
  stroke.value = offer.accept ? next : null
}

function onMove(cell: number): void {
  if (!stroke.value) return
  focusCell.value = cell
  stroke.value = moveStroke(stroke.value, cell, puzzle.value.width)
}

function onEnd(): void {
  const current = stroke.value
  stroke.value = null
  if (!current) return
  const before = game.value
  const cells = applyStroke(before.cells, current, puzzle.value.width)
  const move: TutorialMove = {
    cells: strokeCells(current, puzzle.value.width).filter((cell) => cells[cell] !== before.cells[cell]),
    mark: current.to,
  }
  if (move.cells.length === 0) return
  const offer = offerMove(NONOGRAM_TUTORIAL, tutorial.value, move, before)
  tutorial.value = offer.state
  // A refused stroke is taken back: the marks are as before it.
  if (!offer.accept) return
  const next: TutorialGame = { ...before, cells }
  game.value = next
  tutorial.value = afterMove(NONOGRAM_TUTORIAL, tutorial.value, move, before, next)
  if (tutorial.value.done) markTutorialDone('nonogram')
}

function onNext(): void {
  tutorial.value = nextStep(NONOGRAM_TUTORIAL, tutorial.value)
  if (tutorial.value.done) markTutorialDone('nonogram')
}

function skip(): void {
  markTutorialDone('nonogram')
  void returnTo(router, { name: 'nonogram' })
}
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('nonogram.name') })" back-to="/nonogram" />

  <main class="puzzle-play">
    <GameBackdrop game="nonogram" />

    <div class="board-area">
      <NonogramBoard
        :width="puzzle.width"
        :height="puzzle.height"
        :row-clues="puzzle.rowClues"
        :col-clues="puzzle.colClues"
        :cells="shownCells"
        :rows-done="rowsDone"
        :cols-done="colsDone"
        :mark-cells="markCells"
        :mark-line="markLine"
        :focus-cell="nonogramSettings.highlightLines ? focusCell : null"
        :disabled="step?.kind !== 'act'"
        :solved="isSolved(puzzle, game.cells)"
        @start="onStart"
        @move="onMove"
        @end="onEnd"
      />
    </div>

    <div class="toolbar">
      <SegmentedControl
        v-model="tool"
        :class="{ 'tool--spot': spotTool }"
        :options="toolOptions"
        :label="t('nonogram.play.tool')"
      >
        <template #icon="{ value }">
          <span v-if="value === 'fill'" class="tool__swatch" aria-hidden="true" />
          <AppIcon v-else name="close" :size="16" />
        </template>
      </SegmentedControl>
    </div>

    <TutorialCoach
      :step="tutorial.index + 1"
      :total="NONOGRAM_TUTORIAL.steps.length"
      :text="step ? t(step.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="step?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t('difficulty.easy') })"
      @next="onNext"
      @skip="skip"
      @play="router.replace({ name: 'nonogram-play', query: { new: 'easy' } })"
      @menu="returnTo(router, { name: 'nonogram' })"
    />
    <div v-if="spot('tools')" class="toolbar toolbar--spot" aria-hidden="true">
      <AppButton class="toolbar__icon" icon="undo" tabindex="-1" :label="t('nonogram.play.undo')" />
      <AppButton icon="inspect" tabindex="-1">{{ t('common.check') }}</AppButton>
      <AppButton icon="hint" tabindex="-1">{{ t('common.hint') }}</AppButton>
    </div>
  </main>
</template>

<style scoped>
.puzzle-play {
  gap: var(--space-3);
}

.board-area {
  width: 100%;
  height: min(340px, calc(100dvh - 420px - env(safe-area-inset-top) - env(safe-area-inset-bottom)));
  min-height: 220px;
}

.tool__swatch {
  width: 14px;
  height: 14px;
  border-radius: 3px;
  background: var(--game-nonogram);
}

/* What the coach points at: the shared mark colour, steady (plan 28 §11.1). */
.tool--spot {
  outline: 3px solid var(--color-mark);
  outline-offset: 3px;
}

.toolbar--spot > * {
  outline: 3px solid var(--color-mark);
  outline-offset: 3px;
  pointer-events: none;
}
</style>
