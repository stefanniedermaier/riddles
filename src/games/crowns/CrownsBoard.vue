<script setup lang="ts">
import { ref, useId } from 'vue'

import { gridCursorTarget } from '@/core/grid'
import { t } from '@/core/i18n'
import { resolvedTheme } from '@/core/theme'
import { useGridStroke } from '@/core/useGridPointer'
import StarGlyph from './StarGlyph.vue'
import { CROWN, EMPTY, MARK, type CellState } from './logic/types'
import { regionColor } from './palette'
import type { BoardHighlight } from './boardTypes'

const props = defineProps<{
  size: number
  regions: readonly number[]
  cells: readonly CellState[]
  conflicts?: readonly boolean[] | null
  /** Cells revealed as wrong by "Check" (crowns off the solution, marks on it). */
  wrong?: ReadonlySet<number> | null
  blocked?: readonly boolean[] | null
  highlight?: BoardHighlight | null
  /** Cells the tutorial points at: one outline around them in the shared mark colour. */
  mark?: readonly number[] | null
  disabled?: boolean
  solved?: boolean
}>()

const emit = defineEmits<{
  /** Single tap: cycle empty → ✕ → crown → empty. */
  tap: [cell: number]
  /** Drag painting of one cell. */
  paint: [cell: number, value: CellState]
  /** A drag stroke ended (save now). */
  strokeEnd: []
}>()

const board = ref<HTMLElement | null>(null)

// --- Appearance --------------------------------------------------------------

const THICK = '1.5px'
const THIN = '0.5px'

function cellStyle(cell: number): Record<string, string> {
  const n = props.size
  const r = Math.floor(cell / n)
  const c = cell % n
  const region = props.regions[cell]
  const side = (other: number, inside: boolean) =>
    !inside ? '0' : props.regions[other] === region ? THIN : THICK
  const sideColor = (other: number, inside: boolean) =>
    inside && props.regions[other] !== region ? 'var(--crowns-line-strong)' : 'var(--crowns-line)'
  return {
    backgroundColor: regionColor(resolvedTheme.value, region ?? 0),
    borderTopWidth: side(cell - n, r > 0),
    borderBottomWidth: side(cell + n, r < n - 1),
    borderLeftWidth: side(cell - 1, c > 0),
    borderRightWidth: side(cell + 1, c < n - 1),
    borderTopColor: sideColor(cell - n, r > 0),
    borderBottomColor: sideColor(cell + n, r < n - 1),
    borderLeftColor: sideColor(cell - 1, c > 0),
    borderRightColor: sideColor(cell + 1, c < n - 1),
  }
}

/** The sides of a marked cell that face unmarked cells or the board's edge (1 = drawn). */
function markSides(cell: number): Record<string, string> {
  const marked = props.mark
  if (!marked?.includes(cell)) return {}
  const n = props.size
  const r = Math.floor(cell / n)
  const c = cell % n
  const side = (inside: boolean, other: number) => (inside && marked.includes(other) ? '0' : '1')
  // In a corner of the board the mark follows its rounded corner (radius minus border).
  const corner = (rowEdge: number, colEdge: number) => (r === rowEdge && c === colEdge ? '8px' : '0')
  return {
    '--mark-radius': `${corner(0, 0)} ${corner(0, n - 1)} ${corner(n - 1, n - 1)} ${corner(n - 1, 0)}`,
    '--mark-top': side(r > 0, cell - n),
    '--mark-right': side(c < n - 1, cell + 1),
    '--mark-bottom': side(r < n - 1, cell + n),
    '--mark-left': side(c > 0, cell - 1),
  }
}

/** The cells of row `row` (0-based). */
const cellsOfRow = (row: number): number[] => Array.from({ length: props.size }, (_, col) => row * props.size + col)

function cellLabel(cell: number): string {
  const n = props.size
  const state = props.cells[cell]
  const symbol = state === CROWN ? '♛' : state === MARK ? '✕' : ''
  return `${t('crowns.unit.row', { n: Math.floor(cell / n) + 1 })}, ${t('crowns.unit.col', {
    n: (cell % n) + 1,
  })} ${symbol}`.trim()
}

// --- Pointer input: tap or drag-to-mark ----------------------------------------

/** Value painted while dragging, `null` when the stroke started on a crown. */
let paintValue: CellState | null = null
let painted = new Set<number>()

function paintCell(cell: number): void {
  if (paintValue === null || painted.has(cell)) return
  painted.add(cell)
  const current = props.cells[cell]
  if (paintValue === MARK && current === EMPTY) emit('paint', cell, MARK)
  else if (paintValue === EMPTY && current === MARK) emit('paint', cell, EMPTY)
}

let strokeStart = -1
let strokeMoved = false

const pointer = useGridStroke({
  board,
  columns: () => props.size,
  rows: () => props.size,
  disabled: () => props.disabled,
  onStart: (cell) => {
    const state = props.cells[cell]
    paintValue = state === EMPTY ? MARK : state === MARK ? EMPTY : null
    painted = new Set()
    strokeStart = cell
    strokeMoved = false
    focusCell.value = cell
  },
  onMove: (cell) => {
    if (!strokeMoved) {
      strokeMoved = true
      paintCell(strokeStart)
    }
    paintCell(cell)
  },
  onEnd: ({ start, moved, cancelled }) => {
    if (moved) emit('strokeEnd')
    else if (!cancelled) emit('tap', start)
  },
})

// --- Keyboard input -------------------------------------------------------------

/** Prefix for cell ids (the focused grid points screen readers to the cursor cell). */
const idPrefix = useId()
const focusCell = ref(0)

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  if ((event.key === 'Enter' || event.key === ' ') && !event.ctrlKey && !event.metaKey && !event.altKey) {
    emit('tap', focusCell.value)
    event.preventDefault()
    return
  }
  const next = gridCursorTarget(event, focusCell.value, props.size)
  if (next === null) return
  event.preventDefault()
  focusCell.value = next
}
</script>

<template>
  <div
    ref="board"
    class="crowns-board no-select"
    :class="{ 'crowns-board--solved': solved, 'crowns-board--disabled': disabled }"
    :style="{ '--n': size }"
    role="grid"
    :aria-label="t('crowns.name')"
    :aria-activedescendant="`${idPrefix}-${focusCell}`"
    tabindex="0"
    @pointerdown="pointer.onPointerDown"
    @pointermove="pointer.onPointerMove"
    @pointerup="pointer.onPointerUp"
    @pointercancel="pointer.onPointerCancel"
    @lostpointercapture="pointer.onPointerCancel"
    @keydown="onKeydown"
    @contextmenu.prevent
  >
    <div v-for="row in size" :key="row" class="row" role="row">
      <div
        v-for="cell in cellsOfRow(row - 1)"
        :id="`${idPrefix}-${cell}`"
        :key="cell"
        class="cell"
        role="gridcell"
        :data-cell="cell"
        :aria-label="cellLabel(cell)"
        :class="{
          'cell--tint': highlight?.tint.has(cell),
          'cell--focus': highlight?.focus.has(cell),
          'cell--cursor': focusCell === cell,
          'cell--wrong': wrong?.has(cell),
          'cell--mark': mark?.includes(cell),
        }"
        :style="{ ...cellStyle(cell), ...markSides(cell) }"
      >
        <span
          v-if="cells[cell] === CROWN"
          class="cell__crown"
          :class="{ 'cell__crown--conflict': conflicts?.[cell] }"
          :style="{ '--i': cell }"
        >
          <StarGlyph :conflict="Boolean(conflicts?.[cell]) || wrong?.has(cell)" />
        </span>
        <svg v-else-if="cells[cell] === MARK" class="cell__mark" viewBox="0 0 10 10" aria-hidden="true">
          <path d="M2 2l6 6M8 2l-6 6" />
        </svg>
        <span v-else-if="blocked?.[cell]" class="cell__dot" aria-hidden="true" />

        <template v-if="highlight?.ghost.has(cell) && cells[cell] === EMPTY">
          <span v-if="highlight.ghost.get(cell) === 'crown'" class="cell__crown cell__ghost">
            <StarGlyph ghost />
          </span>
          <svg v-else class="cell__mark cell__ghost" viewBox="0 0 10 10" aria-hidden="true">
            <path d="M2 2l6 6M8 2l-6 6" />
          </svg>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped>
.crowns-board {
  --crowns-line: color-mix(in srgb, var(--color-border-strong) 22%, transparent);
  --crowns-line-strong: var(--color-border-strong);

  display: grid;
  /* minmax(0, 1fr): all rows and columns stay equal, whatever a cell contains. */
  grid-template-columns: repeat(var(--n), minmax(0, 1fr));
  grid-template-rows: repeat(var(--n), minmax(0, 1fr));
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  border: 4px solid color-mix(in srgb, var(--color-border-strong) 85%, #000);
  border-radius: var(--radius-md);
  box-shadow:
    0 0 0 3px color-mix(in srgb, var(--game-crowns) 55%, transparent),
    0 10px 24px rgb(0 0 0 / 22%);
  /* Two-finger zoom stays possible (low vision); one finger never scrolls the page. */
  touch-action: pinch-zoom;
  outline: none;
  cursor: pointer;
}

.crowns-board--disabled {
  cursor: default;
}

.row {
  display: contents;
}

.cell {
  position: relative;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border-style: solid;
  color: var(--color-text);
}

/* Symbols are taken out of the layout flow so they can never change the cell size. */
.cell__crown,
.cell__mark,
.cell__dot {
  position: absolute;
  inset: 0;
  margin: auto;
  pointer-events: none;
}

.cell--tint {
  box-shadow: inset 0 0 0 999px color-mix(in srgb, var(--color-accent) 28%, transparent);
}

.cell--focus {
  z-index: 1;
  outline: 3px solid var(--color-accent);
  outline-offset: -3px;
}

/*
 * A tutorial mark (plan 28 §11.1): the shared mark colour, steady, drawn inside the cells so the
 * board's edge never cuts it off. A dark edge on its inner side sets it apart from the region
 * colours of similar brightness (amber on yellow or orange).
 */
.cell--mark::before,
.cell--mark::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  border-style: solid;
  border-radius: var(--mark-radius);
  pointer-events: none;
}

.cell--mark::before {
  border-color: rgb(0 0 0 / 60%);
  border-width: calc(var(--mark-top) * 6px) calc(var(--mark-right) * 6px) calc(var(--mark-bottom) * 6px)
    calc(var(--mark-left) * 6px);
}

.cell--mark::after {
  border-color: var(--color-mark);
  border-width: calc(var(--mark-top) * 4px) calc(var(--mark-right) * 4px) calc(var(--mark-bottom) * 4px)
    calc(var(--mark-left) * 4px);
}

.crowns-board:focus-visible .cell--cursor {
  z-index: 2;
  outline: 3px dashed var(--color-text);
  outline-offset: -4px;
}

.cell__crown {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  color: var(--color-text);
  animation: crown-pop 0.45s cubic-bezier(0.3, 1.6, 0.5, 1);
}

/* A golden ring bursts out when a star is placed. */
.cell__crown:not(.cell__ghost)::after {
  content: '';
  position: absolute;
  inset: 12%;
  border: 2px solid #ffd23f;
  border-radius: 50%;
  opacity: 0;
  animation: crown-ring 0.5s ease-out;
}

.cell__crown--conflict,
.cell--wrong .cell__crown,
.cell--wrong .cell__mark {
  color: var(--color-error);
}

.cell--wrong .cell__mark {
  opacity: 1;
  stroke-width: 2.2;
}

.cell--wrong {
  box-shadow: inset 0 0 0 999px color-mix(in srgb, var(--color-error) 18%, transparent);
}

.cell__mark {
  width: 34%;
  height: 34%;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.6;
  stroke-linecap: round;
  opacity: 0.6;
}

.cell__dot {
  width: 14%;
  height: 14%;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.35;
}

.cell__ghost {
  color: var(--color-accent);
  opacity: 0.75;
  animation: ghost-pulse 1.4s ease-in-out infinite;
}

.cell__mark.cell__ghost {
  stroke: var(--color-accent);
  opacity: 0.9;
}

.crowns-board--solved .cell__crown {
  animation: crown-celebrate 0.7s cubic-bezier(0.3, 1.5, 0.5, 1) both;
  animation-delay: calc(var(--i) * 8ms);
  filter: drop-shadow(0 0 6px rgb(255 210 60 / 90%));
}

.crowns-board--solved .cell {
  animation: solved-shine 0.9s ease-out both;
  animation-delay: calc(var(--i, 0) * 8ms);
}

:root[data-motion='reduced'] .cell__ghost,
:root[data-motion='reduced'] .cell__crown,
:root[data-motion='reduced'] .cell__crown::after,
:root[data-motion='reduced'] .crowns-board--solved .cell {
  animation: none;
}

@keyframes crown-pop {
  from {
    transform: scale(0.2) rotate(-40deg);
    opacity: 0;
  }
}

@keyframes crown-ring {
  0% {
    transform: scale(0.4);
    opacity: 1;
  }
  100% {
    transform: scale(1.5);
    opacity: 0;
  }
}

@keyframes solved-shine {
  40% {
    filter: brightness(1.25) saturate(1.2);
  }
}

@keyframes crown-celebrate {
  35% {
    transform: scale(1.45) rotate(-14deg);
  }
  65% {
    transform: scale(0.95) rotate(6deg);
  }
}

@keyframes ghost-pulse {
  50% {
    opacity: 0.3;
  }
}
</style>
