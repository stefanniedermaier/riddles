<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppIcon from '@/components/AppIcon.vue'
import ArcadeHud from '@/components/ArcadeHud.vue'
import ArcadeMain from '@/components/ArcadeMain.vue'
import TutorialCoach from '@/components/TutorialCoach.vue'
import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { returnTo } from '@/core/navigation'
import { motionEnabled } from '@/core/theme'
import { afterMove, currentStep, markTutorialDone, nextStep, offerMove, startTutorial, type TutorialState } from '@/core/tutorial'
import BlockPiece from './BlockPiece.vue'
import BlocksBoard from './BlocksBoard.vue'
import type { ClearingBlock } from './boardTypes'
import { SIZE, cellsOf, type BlocksRun } from './logic/engine'
import { BLOCKS_TUTORIAL, tutorialPlace, tutorialStart } from './logic/tutorial'
import { loadRun } from './store'
import { useBlocksPlacement } from './useBlocksPlacement'

/**
 * The Blocks tutorial (plan 28): the real board, tray, drag and tap-to-place on a hand-made
 * board with fixed trays. A placement the step does not ask for is not made (the coach says
 * why); while only *Next* is possible, a pause sign lies on the board. Saves nothing (no run,
 * no score, no statistics).
 */
const router = useRouter()

const run = shallowRef<BlocksRun | null>(tutorialStart())
const tutorial = ref<TutorialState>(startTutorial())
const step = computed(() => currentStep(BLOCKS_TUTORIAL, tutorial.value))
const announcement = ref('')

/** Nothing to do until *Next* (or the end): the board is frozen. */
const frozen = computed(() => step.value?.kind !== 'act')

const boardRef = ref<InstanceType<typeof BlocksBoard> | null>(null)
const boardEl = computed(() => boardRef.value?.root ?? null)
const cellPx = ref(40)

function measure(): void {
  const rect = boardEl.value?.getBoundingClientRect()
  if (rect && rect.width > 0) cellPx.value = rect.width / SIZE
}

const trayCell = computed(() => Math.min(22, Math.max(12, cellPx.value * 0.5)))

const {
  selected,
  cursor,
  drag,
  dragBox,
  ghost,
  completing,
  fits,
  onTrayPointerDown,
  onTrayPointerMove,
  onTrayPointerUp,
  onTrayPointerCancel,
  onBoardTap,
} = useBlocksPlacement({ run, boardEl, cellPx, measure, locked: frozen, commit })

const marks = computed(() => (step.value?.target?.kind === 'cells' ? step.value.target.cells : []))
const markedSlot = computed(() => (step.value?.target?.kind === 'item' ? step.value.target.id : null))

// ---------------------------------------------------------------------------
// Placing (through the tutorial) and the clearing animation

const clearing = ref<ClearingBlock[]>([])
const clearKey = ref(0)
const placedCells = ref<Set<number> | null>(null)
const timers = new Set<ReturnType<typeof setTimeout>>()

function later(fn: () => void, ms: number): void {
  const id = setTimeout(() => {
    timers.delete(id)
    fn()
  }, ms)
  timers.add(id)
}

function commit(slot: number, anchor: number): void {
  const current = run.value
  if (!current || frozen.value) return
  const move = { slot, anchor }
  const offer = offerMove(BLOCKS_TUTORIAL, tutorial.value, move, current)
  tutorial.value = offer.state
  if (!offer.accept) {
    announcement.value = tutorial.value.nudge ? t(tutorial.value.nudge) : ''
    return
  }
  const outcome = tutorialPlace(current, move)
  if (!outcome) return
  selected.value = null
  if (outcome.run.over) {
    // No piece would fit any more: this piece goes back, to be tried elsewhere.
    tutorial.value = { ...tutorial.value, nudge: 'blocks.tutorial.stuck', praised: false }
    return
  }
  run.value = outcome.run
  placedCells.value = new Set(outcome.placed.filter((cell) => outcome.run.board[cell] !== 0))
  if (outcome.clearedCells.length > 0 && motionEnabled.value) {
    clearing.value = outcome.clearedCells.map(({ cell, color }, i) => ({ cell, color, delay: i * 28 }))
    clearKey.value++
    later(() => (clearing.value = []), 900)
  }
  announcement.value = `+${outcome.gained}`
  tutorial.value = afterMove(BLOCKS_TUTORIAL, tutorial.value, move, current, outcome.run)
  if (tutorial.value.done) markTutorialDone('blocks')
}

// ---------------------------------------------------------------------------
// Keyboard: 1–3 select a piece, arrows move the cursor, Enter places (as in the game).

function onKeydown(event: KeyboardEvent): void {
  const current = run.value
  if (!current || frozen.value || event.ctrlKey || event.metaKey || event.altKey) return
  if (/^[1-3]$/.test(event.key)) {
    const slot = Number(event.key) - 1
    if (current.tray[slot]) selected.value = slot
    cursor.value ??= 0
    event.preventDefault()
    return
  }
  const deltas: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }
  const delta = deltas[event.key]
  if (delta) {
    const cell = cursor.value ?? 0
    const row = Math.min(SIZE - 1, Math.max(0, Math.floor(cell / SIZE) + delta[0]))
    const col = Math.min(SIZE - 1, Math.max(0, (cell % SIZE) + delta[1]))
    cursor.value = row * SIZE + col
    event.preventDefault()
  } else if ((event.key === 'Enter' || event.key === ' ') && selected.value !== null && cursor.value !== null) {
    commit(selected.value, cursor.value)
    event.preventDefault()
  } else if (event.key === 'Escape') {
    selected.value = null
  }
}

function onWindowKeydown(event: KeyboardEvent): void {
  if (/^[1-3]$/.test(event.key) && document.activeElement !== boardEl.value) onKeydown(event)
}

let resizeObserver: ResizeObserver | null = null
onMounted(() => {
  measure()
  window.addEventListener('keydown', onWindowKeydown)
  if (typeof ResizeObserver !== 'undefined' && boardEl.value) {
    resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(boardEl.value)
  }
})
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onWindowKeydown)
  resizeObserver?.disconnect()
  timers.forEach(clearTimeout)
})

// ---------------------------------------------------------------------------
// Coach

function onNext(): void {
  tutorial.value = nextStep(BLOCKS_TUTORIAL, tutorial.value)
  if (tutorial.value.done) markTutorialDone('blocks')
}

function skip(): void {
  markTutorialDone('blocks')
  void returnTo(router, { name: 'blocks' })
}

/** *Play*: as the lobby opens the game (a saved game is resumed, never replaced). */
function play(): void {
  void router.replace({ name: 'blocks-play', query: loadRun() ? {} : { new: '1' } })
}

const hud = computed(() => [
  { label: t('common.score'), value: formatNumber(run.value?.score ?? 0) },
  { label: t('blocks.result.lines'), value: formatNumber(run.value?.lines ?? 0) },
])
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('blocks.name') })" :back-to="{ name: 'blocks' }" />

  <ArcadeMain v-if="run" backdrop="blocks">
    <ArcadeHud game="blocks" :stats="hud" max-width="480px" />

    <div class="board-wrap">
      <BlocksBoard
        ref="boardRef"
        :board="run.board"
        :ghost="ghost"
        :completing="completing"
        :clearing="clearing"
        :clear-key="clearKey"
        :placed="placedCells"
        :cursor="cursor"
        :marks="marks"
        @tap="onBoardTap"
        @keydown="onKeydown"
      />
      <div v-if="frozen" class="frozen" role="img" :aria-label="t('common.paused')">
        <AppIcon name="pause" :size="64" />
      </div>
    </div>

    <ul class="tray" :aria-label="t('blocks.play.tray')">
      <li v-for="(piece, slot) in run.tray" :key="slot" class="tray__slot">
        <button
          v-if="piece"
          type="button"
          class="tray__piece"
          :class="{
            'tray__piece--selected': selected === slot,
            'tray__piece--dragging': drag?.slot === slot && drag.moved,
            'tray__piece--blocked': !fits[slot],
            'tray__piece--mark': markedSlot === slot,
          }"
          :aria-label="t('blocks.play.piece', { n: slot + 1, cells: cellsOf(piece).length })"
          :aria-pressed="selected === slot"
          @pointerdown="onTrayPointerDown(slot, $event)"
          @pointermove="onTrayPointerMove"
          @pointerup="onTrayPointerUp"
          @pointercancel="onTrayPointerCancel"
          @lostpointercapture="onTrayPointerCancel"
          @keydown.enter.prevent="selected = slot"
        >
          <BlockPiece :piece="piece" :cell="trayCell" />
        </button>
        <span v-else class="tray__empty"><span class="visually-hidden">{{ t('blocks.play.piecePlaced', { n: slot + 1 }) }}</span></span>
      </li>
    </ul>

    <TutorialCoach
      :step="tutorial.index + 1"
      :total="BLOCKS_TUTORIAL.steps.length"
      :text="step ? t(step.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="step?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t('blocks.variants.classic') })"
      @next="onNext"
      @skip="skip"
      @play="play"
      @menu="returnTo(router, { name: 'blocks' })"
    />
    <p class="visually-hidden" aria-live="polite">{{ announcement }}</p>
  </ArcadeMain>

  <div
    v-if="dragBox && drag?.moved"
    class="floating"
    :style="{ transform: `translate3d(${dragBox.left}px, ${dragBox.top}px, 0)` }"
    aria-hidden="true"
  >
    <BlockPiece :piece="dragBox.piece" :cell="cellPx" />
  </div>
</template>

<style scoped>
.board-wrap {
  position: relative;
  /* Room below for the tray and the coach. */
  width: min(100%, 440px, calc(100dvh - 470px - env(safe-area-inset-top) - env(safe-area-inset-bottom)));
  min-width: min(100%, 240px);
}

/* Frozen between the steps: a large pause sign in the middle, see-through over the blocks. */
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

.tray {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-2);
  width: min(100%, 360px);
  margin: 0;
  padding: 0;
  list-style: none;
}

.tray__slot {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1.3;
  min-height: 0;
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
}

.tray__piece {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  padding: 0;
  border: 2px solid transparent;
  border-radius: var(--radius-md);
  background: transparent;
  cursor: grab;
  touch-action: pinch-zoom;
  transition:
    transform var(--dur-fast) var(--ease-out),
    opacity var(--dur-fast);
}

.tray__piece--selected {
  border-color: var(--color-accent);
  background: color-mix(in srgb, var(--color-accent) 10%, transparent);
  transform: scale(1.05);
}

/* The piece the coach points at: the shared mark colour, steady (plan 28 §11.1). */
.tray__piece--mark {
  outline: 3px solid var(--color-mark);
  outline-offset: -3px;
}

.tray__piece--dragging {
  opacity: 0.2;
}

.tray__piece--blocked {
  opacity: 0.35;
  filter: grayscale(0.7);
}

.floating {
  position: fixed;
  top: 0;
  left: 0;
  z-index: var(--z-drag);
  will-change: transform;
  pointer-events: none;
  filter: drop-shadow(0 8px 10px rgb(0 0 0 / 30%));
}

:deep(.coach) {
  max-width: 480px;
}
</style>
