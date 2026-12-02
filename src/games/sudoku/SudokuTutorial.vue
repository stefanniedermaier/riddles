<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppIcon from '@/components/AppIcon.vue'
import GameBackdrop from '@/components/GameBackdrop.vue'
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
import { MINI } from './logic/board'
import {
  applyMove,
  NOTES_STEP,
  SUDOKU_TUTORIAL,
  tutorialStart,
  type TutorialGame,
  type TutorialMove,
} from './logic/tutorial'
import NumberPad from './NumberPad.vue'
import { sudokuSettings } from './settings'
import SudokuBoard from './SudokuBoard.vue'

/**
 * The Sudoku tutorial (plan 28): the real board, number pad and notes on a hand-made 6×6 mini
 * grid, guided step by step by the coach. Saves nothing – no game, no statistics, no time.
 */
const router = useRouter()

const game = ref<TutorialGame>(tutorialStart())
const tutorial = ref<TutorialState>(startTutorial())
const selected = ref<number | null>(null)
const notesMode = ref(false)

const step = computed(() => currentStep(SUDOKU_TUTORIAL, tutorial.value))
const target = computed(() => step.value?.target ?? null)
const markCells = computed(() => (target.value?.kind === 'cells' ? target.value.cells : []))
const spot = (id: string) => target.value?.kind === 'control' && target.value.id === id
/** The Notes button is marked while it is in the wrong state for the step (on to note, off to fill in). */
const spotNotes = computed(
  () => step.value?.kind === 'act' && notesMode.value !== (tutorial.value.index === NOTES_STEP),
)

const digitCounts = computed(() => {
  const counts = new Array<number>(10).fill(0)
  for (const digit of game.value.values) counts[digit]!++
  return counts
})

function finish(): void {
  if (tutorial.value.done) {
    selected.value = null
    markTutorialDone('sudoku')
  }
}

function play(move: TutorialMove): void {
  const current = game.value
  if (current.puzzle.givens[move.cell] !== 0) return
  const offer = offerMove(SUDOKU_TUTORIAL, tutorial.value, move, current)
  tutorial.value = offer.state
  if (!offer.accept) return
  const next = applyMove(current, move, sudokuSettings.value.autoCleanNotes)
  game.value = next
  tutorial.value = afterMove(SUDOKU_TUTORIAL, tutorial.value, move, current, next)
  finish()
}

function select(cell: number): void {
  if (!tutorial.value.done) selected.value = cell
}

function input(digit: number): void {
  if (selected.value === null || digit < 1 || digit > MINI.size) return
  play({ cell: selected.value, digit, notes: notesMode.value })
}

function erase(): void {
  if (selected.value !== null) play({ cell: selected.value, digit: 0, notes: false })
}

function moveSelection(dRow: number, dCol: number): void {
  const n = MINI.size
  const current = selected.value ?? Math.floor(MINI.cellCount / 2)
  const row = (Math.floor(current / n) + dRow + n) % n
  const col = ((current % n) + dCol + n) % n
  select(row * n + col)
}

function onNext(): void {
  tutorial.value = nextStep(SUDOKU_TUTORIAL, tutorial.value)
  finish()
}

function skip(): void {
  markTutorialDone('sudoku')
  void returnTo(router, { name: 'sudoku' })
}

// The same keys as in a real game.
function onKeydown(event: KeyboardEvent): void {
  if (tutorial.value.done || event.metaKey || event.ctrlKey || event.altKey) return
  const key = event.key
  let handled = true
  if (/^[1-9]$/.test(key)) input(Number(key))
  else if (key === 'Backspace' || key === 'Delete' || key === '0') erase()
  else if (key === 'ArrowUp') moveSelection(-1, 0)
  else if (key === 'ArrowDown') moveSelection(1, 0)
  else if (key === 'ArrowLeft') moveSelection(0, -1)
  else if (key === 'ArrowRight') moveSelection(0, 1)
  else if (key === 'n' || key === 'N') notesMode.value = !notesMode.value
  else handled = false
  if (handled) event.preventDefault()
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('sudoku.name') })" :back-to="{ name: 'sudoku' }" />

  <main class="page play">
    <GameBackdrop game="sudoku" />
    <div class="board-wrap">
      <SudokuBoard
        :givens="game.puzzle.givens"
        :values="game.values"
        :notes="game.notes"
        :selected="selected"
        :highlight-peers="sudokuSettings.highlightPeers"
        :highlight-same-digits="sudokuSettings.highlightSameDigits"
        :mark-cells="markCells"
        @select="select"
      />
    </div>

    <div class="controls">
      <TutorialCoach
        :step="tutorial.index + 1"
        :total="SUDOKU_TUTORIAL.steps.length"
        :text="step ? t(step.text) : null"
        :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
        :praised="tutorial.praised"
        :can-next="step?.kind === 'explain'"
        :play-label="t('common.tutorial.play', { variant: `${t('sudoku.modes.miniShort')} · ${t('difficulty.easy')}` })"
        @next="onNext"
        @skip="skip"
        @play="router.replace({ name: 'sudoku-play', query: { mode: 'mini', new: 'easy' } })"
        @menu="returnTo(router, { name: 'sudoku' })"
      />

      <template v-if="!tutorial.done">
        <div class="tools">
          <button
            type="button"
            class="tool"
            :class="{ 'tool--active': notesMode, 'tool--spot': spotNotes }"
            :aria-pressed="notesMode"
            @click="notesMode = !notesMode"
          >
            <AppIcon name="pencil" :size="22" />
            <span>{{ t('sudoku.play.notes') }}</span>
          </button>
          <button type="button" class="tool" @click="erase">
            <AppIcon name="eraser" :size="22" />
            <span>{{ t('sudoku.play.erase') }}</span>
          </button>
          <!-- Shown, not usable: the last step points at them for real games. -->
          <template v-if="spot('help')">
            <span class="tool tool--spot" aria-hidden="true">
              <AppIcon name="inspect" :size="22" />
              <span>{{ t('common.checkShort') }}</span>
            </span>
            <span class="tool tool--spot" aria-hidden="true">
              <AppIcon name="hint" :size="22" />
              <span>{{ t('sudoku.play.hint') }}</span>
            </span>
          </template>
        </div>
        <NumberPad :counts="digitCounts" :notes-mode="notesMode" :size="MINI.size" @input="input" />
      </template>
    </div>
  </main>
</template>

<style scoped>
.play {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  padding-top: var(--space-2);
}

/* Board, coach, tools and pad fit on a 360×640 screen. */
.board-wrap {
  width: min(100%, 420px, calc(100dvh - 430px - env(safe-area-inset-top) - env(safe-area-inset-bottom)));
  min-width: min(100%, 220px);
}

.controls {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  width: 100%;
  max-width: 520px;
}

.tools {
  display: flex;
  gap: var(--space-2);
  justify-content: center;
}

.tool {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  flex: 1 1 0;
  min-width: 0;
  max-width: 80px;
  min-height: var(--tap-min);
  padding: var(--space-1) 2px;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--color-text-muted);
  font-size: var(--text-xs);
  font-weight: 600;
  cursor: pointer;
}

.tool:active {
  background: var(--color-surface-2);
}

.tool--active {
  background: color-mix(in srgb, var(--game-sudoku) 16%, transparent);
  color: var(--game-sudoku);
}

/* A button the coach points at: the shared mark colour, steady (plan 28 §11.1). */
.tool--spot {
  outline: 3px solid var(--color-mark);
  outline-offset: -3px;
}

span.tool--spot {
  cursor: default;
}
</style>
