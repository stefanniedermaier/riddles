<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, type ShallowRef } from 'vue'

import AppButton from '@/components/AppButton.vue'
import ArcadeBar from '@/components/ArcadeBar.vue'
import ArcadeHud from '@/components/ArcadeHud.vue'
import ArcadeMain from '@/components/ArcadeMain.vue'
import PauseMenu from '@/components/PauseMenu.vue'
import ResultDialog from '@/components/ResultDialog.vue'
import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { randomSeed } from '@/core/rng'
import { motionEnabled } from '@/core/theme'
import { useArcadeSession } from '@/core/useArcadeSession'
import type { PlayRouteProps } from '../routes'
import BlockPiece from './BlockPiece.vue'
import BlocksBoard from './BlocksBoard.vue'
import type { ClearingBlock } from './boardTypes'
import {
  CLEAR_BOARD_BONUS,
  SIZE,
  cellsOf,
  newRun,
  place,
  type BlocksRun,
  type PlaceResult,
} from './logic/engine'
import { runSlot } from './store'
import BlocksRules from './BlocksRules.vue'
import { useBlocksPlacement } from './useBlocksPlacement'

const props = defineProps<PlayRouteProps>()

interface GameOverResult {
  score: number
  best: number
  lines: number
  moves: number
  newBest: boolean
}

// ---------------------------------------------------------------------------
// Session: a new run (`?new=1`) or the saved one; saved after every piece.

const session = useArcadeSession<BlocksRun, GameOverResult>({
  gameId: 'blocks',
  variant: 'classic',
  slot: runSlot,
  newGame: props.newGame,
  create: () => newRun(randomSeed()),
  snapshot: (): BlocksRun | null => (run.value && !run.value.over ? run.value : null),
  hasMoves: (current) => current.moves > 0,
  abandon: () => session.finish(run.value!.score),
  restart,
  onKeydown: onWindowKeydown,
})
const { menuOpen, showRules, confirmNew, result } = session

const run: ShallowRef<BlocksRun | null> = shallowRef(session.initial)

const best = session.best(() => run.value?.score ?? 0)

// ---------------------------------------------------------------------------
// Dialogs

const finished = ref(false)
const locked = computed(
  () => !run.value || finished.value || menuOpen.value || showRules.value || confirmNew.value,
)

// ---------------------------------------------------------------------------
// Board geometry

const boardRef = ref<InstanceType<typeof BlocksBoard> | null>(null)
const boardEl = computed(() => boardRef.value?.root ?? null)
/** Size of one board cell in px (updated on resize and when a drag starts). */
const cellPx = ref(40)

function measure(): void {
  const rect = boardEl.value?.getBoundingClientRect()
  if (rect && rect.width > 0) cellPx.value = rect.width / SIZE
}

/** Block size in the tray: pieces up to 5 cells long fit into one slot. */
const trayCell = computed(() => Math.min(22, Math.max(12, cellPx.value * 0.5)))

// ---------------------------------------------------------------------------
// Selection, drag and preview (useBlocksPlacement.ts)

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
} = useBlocksPlacement({ run, boardEl, cellPx, measure, locked, commit: (slot, anchor) => commit(slot, anchor) })

// ---------------------------------------------------------------------------
// Placing, animations and announcements

const clearing = ref<ClearingBlock[]>([])
const clearKey = ref(0)
const placedCells = ref<Set<number> | null>(null)
const scoreKey = ref(0)
const banner = ref<{ key: number; points: string; text: string } | null>(null)
let bannerKey = 0
const announcement = ref('')

function describe(outcome: PlaceResult): string {
  const lines = outcome.clearedRows.length + outcome.clearedCols.length
  if (outcome.boardCleared) return t('blocks.play.boardCleared', { bonus: CLEAR_BOARD_BONUS })
  if (outcome.combo >= 2) return t('blocks.play.combo', { n: outcome.combo })
  if (lines >= 2) return t('blocks.play.lines', { n: lines })
  return ''
}

function commit(slot: number, anchor: number): void {
  const current = run.value
  if (!current || locked.value) return
  const outcome = place(current, slot, anchor)
  if (!outcome) return
  session.countStart(current)
  run.value = outcome.run
  selected.value = null
  session.persist()

  const motion = motionEnabled.value
  placedCells.value = new Set(outcome.placed.filter((cell) => outcome.run.board[cell] !== 0))
  scoreKey.value++

  if (outcome.clearedCells.length > 0) {
    const centre = outcome.placed.reduce(
      (acc, cell) => ({ r: acc.r + Math.floor(cell / SIZE), c: acc.c + (cell % SIZE) }),
      { r: 0, c: 0 },
    )
    const r0 = centre.r / outcome.placed.length
    const c0 = centre.c / outcome.placed.length
    clearing.value = motion
      ? outcome.clearedCells.map(({ cell, color }) => ({
          cell,
          color,
          delay: Math.round((Math.abs(Math.floor(cell / SIZE) - r0) + Math.abs((cell % SIZE) - c0)) * 28),
        }))
      : []
    clearKey.value++
    session.later(() => (clearing.value = []), 900)
  }

  const text = describe(outcome)
  if (outcome.clearedCells.length > 0 || text) {
    banner.value = { key: ++bannerKey, points: `+${formatNumber(outcome.gained)}`, text }
    const key = bannerKey
    session.later(() => {
      if (banner.value?.key === key) banner.value = null
    }, 1100)
  }
  announcement.value = [`+${outcome.gained}`, text].filter(Boolean).join(' · ')

  if (outcome.run.over) {
    finished.value = true
    announcement.value = t('blocks.play.noSpace')
    session.later(finishRun, motion ? 900 : 0)
  }
}

function finishRun(): void {
  const current = run.value
  if (!current) return
  runSlot.clear()
  const { newBest, best } = session.finish(current.score)
  result.value = { score: current.score, best, lines: current.lines, moves: current.moves, newBest }
}

const resultRows = computed(() => {
  const r = result.value
  if (!r) return []
  return [
    { label: t('common.score'), value: formatNumber(r.score), highlight: r.newBest },
    { label: t('common.best'), value: formatNumber(r.best) },
    { label: t('blocks.result.lines'), value: formatNumber(r.lines) },
    { label: t('blocks.result.moves'), value: formatNumber(r.moves) },
  ]
})

// ---------------------------------------------------------------------------
// New run

function restart(next: BlocksRun): void {
  finished.value = false
  selected.value = null
  clearing.value = []
  banner.value = null
  run.value = next
}

const hud = computed(() =>
  run.value
    ? [
        { label: t('common.score'), value: formatNumber(run.value.score), bump: scoreKey.value },
        { label: t('blocks.play.best'), value: formatNumber(best.value) },
      ]
    : [],
)

// ---------------------------------------------------------------------------
// Keyboard: 1–3 select a piece, arrows move the cursor, Enter places.

function onKeydown(event: KeyboardEvent): void {
  if (locked.value || event.ctrlKey || event.metaKey || event.altKey) return
  const current = run.value!
  if (/^[1-3]$/.test(event.key)) {
    const slot = Number(event.key) - 1
    if (current.tray[slot]) selected.value = slot
    cursor.value ??= 0
    event.preventDefault()
    return
  }
  const deltas: Record<string, [number, number]> = {
    ArrowUp: [-1, 0],
    ArrowDown: [1, 0],
    ArrowLeft: [0, -1],
    ArrowRight: [0, 1],
  }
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
  // Digits work everywhere on the page; the board handles the rest while focused.
  if (/^[1-3]$/.test(event.key) && document.activeElement !== boardEl.value) onKeydown(event)
}

// ---------------------------------------------------------------------------
// Lifecycle

let resizeObserver: ResizeObserver | null = null

onMounted(() => {
  measure()
  if (typeof ResizeObserver !== 'undefined' && boardEl.value) {
    resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(boardEl.value)
  }
})

onBeforeUnmount(() => {
  resizeObserver?.disconnect()
})
</script>

<template>
  <ArcadeBar
    v-model:rules-open="showRules"
    :title="t('blocks.name')"
    :back-to="{ name: 'blocks' }"
    :tutorial="{ name: 'blocks-tutorial' }"
    :can-pause="run !== null"
    :pause-disabled="finished"
    @pause="menuOpen = true"
  >
    <BlocksRules />
  </ArcadeBar>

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
        @tap="onBoardTap"
        @keydown="onKeydown"
      />
      <div v-if="banner" :key="banner.key" class="banner" aria-hidden="true">
        <strong class="banner__points tabular">{{ banner.points }}</strong>
        <span v-if="banner.text" class="banner__text">{{ banner.text }}</span>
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
          }"
          :aria-label="t('blocks.play.piece', { n: slot + 1, cells: cellsOf(piece).length })"
          :aria-pressed="selected === slot"
          :disabled="finished"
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

    <p class="hint muted">{{ t('blocks.play.keyboardHint') }}</p>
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

  <PauseMenu
    v-model:open="menuOpen"
    v-model:confirm="confirmNew"
    :confirm-message="t('blocks.pause.confirmNew')"
    @new="session.requestNew"
    @confirmed="session.startNew"
    @quit="session.toMenu"
  />

  <ResultDialog
    :on-menu="session.toMenu"
    :menu-label="t('blocks.result.menu')"
    :on-home="session.toHome"
    :open="result !== null"
    :title="t('blocks.result.gameOver')"
    :share="result ? { game: 'blocks', variant: 'classic', result: formatNumber(result.score), kind: 'score', newBest: result.newBest } : undefined"
    :celebrate="result?.newBest ?? false"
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
  position: relative;
  /* Width-bound on phones, height-bound on short screens (leaves room for the tray). */
  width: min(100%, 480px, calc(100dvh - 330px - env(safe-area-inset-top) - env(safe-area-inset-bottom)));
  min-width: min(100%, 260px);
}

.banner {
  position: absolute;
  top: 50%;
  left: 50%;
  z-index: 3;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  pointer-events: none;
  transform: translate(-50%, -50%);
  animation: banner 1.1s var(--ease-out) forwards;
}

.banner__points {
  font-size: 2.4rem;
  font-weight: 900;
  color: var(--game-blocks);
  /* White outline: readable on empty cells and on blocks alike. */
  text-shadow:
    2px 0 0 #fff,
    -2px 0 0 #fff,
    0 2px 0 #fff,
    0 -2px 0 #fff,
    0 4px 12px rgb(0 0 0 / 35%);
}

.banner__text {
  padding: 2px 12px;
  border-radius: var(--radius-full);
  background: var(--game-blocks);
  color: var(--on-game);
  font-size: var(--text-md);
  font-weight: 800;
  box-shadow: 0 3px 10px rgb(0 0 0 / 30%);
}

.tray {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-2);
  width: min(100%, 480px);
  margin: 0;
  padding: 0;
  list-style: none;
}

.tray__slot {
  display: flex;
  align-items: center;
  justify-content: center;
  aspect-ratio: 1;
  min-height: 0;
  border-radius: 0;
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
  /* Two-finger zoom stays possible (low vision); one finger never scrolls the page. */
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

.tray__piece--dragging {
  opacity: 0.2;
}

.tray__piece--blocked {
  opacity: 0.35;
  filter: grayscale(0.7);
}

.floating {
  /* Moved with a transform (no layout per pointer move). */
  position: fixed;
  top: 0;
  left: 0;
  z-index: var(--z-drag);
  will-change: transform;
  pointer-events: none;
  filter: drop-shadow(0 8px 10px rgb(0 0 0 / 30%));
}

.hint {
  font-size: var(--text-xs);
  text-align: center;
}

@media (pointer: coarse) {
  .hint {
    display: none;
  }
}

@keyframes banner {
  0% {
    opacity: 0;
    transform: translate(-50%, -30%) scale(0.6);
  }
  18% {
    opacity: 1;
    transform: translate(-50%, -50%) scale(1.1);
  }
  70% {
    opacity: 1;
    transform: translate(-50%, -60%) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(-50%, -90%) scale(0.95);
  }
}

:root[data-motion='reduced'] .banner {
  animation: none;
}
</style>
