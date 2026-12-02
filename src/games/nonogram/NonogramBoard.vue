<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'

import { gridCursorTarget } from '@/core/grid'
import { t } from '@/core/i18n'
import { useGridStroke } from '@/core/useGridPointer'
import type { LineRef } from './logic/lines'
import { CROSSED, FILLED, type CellMark } from './logic/types'

/** Smallest cell size in CSS px (WCAG 2.5.8 target size). */
const MIN_CELL_PX = 24

const props = defineProps<{
  width: number
  height: number
  rowClues: readonly (readonly number[])[]
  colClues: readonly (readonly number[])[]
  cells: readonly CellMark[]
  /** Cells shown as mistakes. */
  wrong?: ReadonlySet<number> | null
  /** Rows / columns whose clue is satisfied (shown muted). */
  rowsDone: readonly boolean[]
  colsDone: readonly boolean[]
  /** Hint highlight: a line and the cells it concerns. */
  hintLine?: LineRef | null
  hintCells?: ReadonlySet<number> | null
  /**
   * Tutorial (plan 28): the cells a step is about – one outline around them in the mark
   * colour (their bounding box: a line or a part of it) – and the line whose clue is marked.
   */
  markCells?: readonly number[] | null
  markLine?: LineRef | null
  /** Row/column tint around this cell. */
  focusCell?: number | null
  disabled?: boolean
  solved?: boolean
}>()

const emit = defineEmits<{
  start: [cell: number]
  move: [cell: number]
  end: []
}>()

const wrap = ref<HTMLElement | null>(null)
const board = ref<HTMLElement | null>(null)

// --- Sizing: fit grid + clues into the available area --------------------------------------

const area = ref({ width: 336, height: 420 })

const maxRowClueChars = computed(() =>
  Math.max(1, ...props.rowClues.map((clue) => (clue.length ? clue.join(' ').length : 1))),
)
const maxColClueCount = computed(() => Math.max(1, ...props.colClues.map((clue) => Math.max(1, clue.length))))

/** Cell size, clue font size and clue extents in px. */
const layout = computed(() => {
  let cell = 32
  let font = 12
  let rowClueW = 0
  let colClueH = 0
  for (let i = 0; i < 3; i++) {
    font = Math.max(9, Math.min(15, cell * 0.58))
    rowClueW = Math.ceil(maxRowClueChars.value * font * 0.62 + 8)
    colClueH = Math.ceil(maxColClueCount.value * font * 1.12 + 6)
    cell = Math.floor(
      Math.min(
        (area.value.width - rowClueW - 6) / props.width,
        (area.value.height - colClueH - 6) / props.height,
        56,
      ),
    )
    // Cells stay tappable (WCAG 2.5.8); a board too big for the screen scrolls instead.
    cell = Math.max(cell, MIN_CELL_PX)
  }
  return { cell, font, rowClueW, colClueH }
})

let observer: ResizeObserver | null = null

function measure(): void {
  const el = wrap.value
  if (!el) return
  const width = el.clientWidth
  const height = el.clientHeight
  if (width > 0 && height > 0) area.value = { width, height }
}

onMounted(() => {
  measure()
  if (typeof ResizeObserver !== 'undefined' && wrap.value) {
    observer = new ResizeObserver(measure)
    observer.observe(wrap.value)
  }
})

onBeforeUnmount(() => observer?.disconnect())

// --- Appearance ---------------------------------------------------------------------------

const focusRow = computed(() =>
  props.focusCell === null || props.focusCell === undefined ? -1 : Math.floor(props.focusCell / props.width),
)
const focusCol = computed(() =>
  props.focusCell === null || props.focusCell === undefined ? -1 : props.focusCell % props.width,
)

function cellClasses(cell: number): Record<string, boolean> {
  const r = Math.floor(cell / props.width)
  const c = cell % props.width
  const mark = props.cells[cell]
  return {
    'cell--filled': mark === FILLED,
    'cell--crossed': mark === CROSSED,
    'cell--wrong': props.wrong?.has(cell) ?? false,
    'cell--hint': props.hintCells?.has(cell) ?? false,
    'cell--focus-line': r === focusRow.value || c === focusCol.value,
    'cell--guide-right': (c + 1) % 5 === 0 && c < props.width - 1,
    'cell--guide-bottom': (r + 1) % 5 === 0 && r < props.height - 1,
    'cell--cursor': cursor.value === cell,
  }
}

const markRow = computed(() => (props.markLine?.kind === 'row' ? props.markLine.index : -1))
const markCol = computed(() => (props.markLine?.kind === 'col' ? props.markLine.index : -1))

/** The tutorial's outline: the bounding box of `markCells`, in % of the grid (inside the cells, never clipped). */
const markBox = computed(() => {
  const cells = props.markCells
  if (!cells?.length) return null
  const rows = cells.map((cell) => Math.floor(cell / props.width))
  const cols = cells.map((cell) => cell % props.width)
  const top = Math.min(...rows)
  const left = Math.min(...cols)
  return {
    top: `${(top / props.height) * 100}%`,
    left: `${(left / props.width) * 100}%`,
    height: `${((Math.max(...rows) - top + 1) / props.height) * 100}%`,
    width: `${((Math.max(...cols) - left + 1) / props.width) * 100}%`,
  }
})

const hintRow = computed(() => (props.hintLine?.kind === 'row' ? props.hintLine.index : -1))
const hintCol = computed(() => (props.hintLine?.kind === 'col' ? props.hintLine.index : -1))

// --- Pointer input ------------------------------------------------------------------------

const pointer = useGridStroke({
  board,
  columns: () => props.width,
  rows: () => props.height,
  disabled: () => props.disabled,
  onStart: (cell) => {
    cursor.value = cell
    emit('start', cell)
  },
  onMove: (cell) => emit('move', cell),
  onEnd: () => emit('end'),
})

// --- Keyboard -----------------------------------------------------------------------------

/** Prefix for cell ids (the focused grid points screen readers to the cursor cell). */
const idPrefix = useId()
const cursor = ref<number | null>(null)

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  const current = cursor.value ?? 0
  if ((event.key === 'Enter' || event.key === ' ') && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault()
    cursor.value = current
    emit('start', current)
    emit('end')
    return
  }
  const next = gridCursorTarget(event, current, props.width, props.height)
  if (next === null) return
  event.preventDefault()
  cursor.value = next
}

const clueText = (clue: readonly number[] | undefined): string =>
  clue?.length ? clue.join(' ') : t('nonogram.play.clueEmpty')

/** Screen reader text of a cell: position, mark, mistake and the clues of its lines. */
function cellLabel(cell: number): string {
  const row = Math.floor(cell / props.width)
  const col = cell % props.width
  const mark = props.cells[cell]
  const parts = [
    t('nonogram.play.cell', { row: row + 1, col: col + 1 }),
    mark === FILLED
      ? t('nonogram.play.cellFilled')
      : mark === CROSSED
        ? t('nonogram.play.cellCrossed')
        : t('nonogram.play.cellEmpty'),
  ]
  if (props.wrong?.has(cell)) parts.push(t('nonogram.play.cellWrong'))
  parts.push(t('nonogram.play.cellClues', { row: clueText(props.rowClues[row]), col: clueText(props.colClues[col]) }))
  return parts.join(', ')
}
</script>

<template>
  <div ref="wrap" class="nonogram-wrap">
    <div
      class="nonogram"
      :class="{ 'nonogram--solved': solved }"
      :style="{
        '--w': width,
        '--h': height,
        '--cell': `${layout.cell}px`,
        '--clue-font': `${layout.font}px`,
        '--row-clue-w': `${layout.rowClueW}px`,
        '--col-clue-h': `${layout.colClueH}px`,
      }"
    >
      <div class="corner" aria-hidden="true" />

      <div class="col-clues" aria-hidden="true">
        <div
          v-for="(clue, c) in colClues"
          :key="c"
          class="col-clue"
          :class="{
            'clue--done': colsDone[c],
            'clue--focus': c === focusCol,
            'clue--hint': c === hintCol,
            'clue--mark': c === markCol,
          }"
        >
          <span v-for="(n, i) in clue.length ? clue : [0]" :key="i">{{ n }}</span>
        </div>
      </div>

      <div class="row-clues" aria-hidden="true">
        <div
          v-for="(clue, r) in rowClues"
          :key="r"
          class="row-clue"
          :class="{
            'clue--done': rowsDone[r],
            'clue--focus': r === focusRow,
            'clue--hint': r === hintRow,
            'clue--mark': r === markRow,
          }"
        >
          <span v-for="(n, i) in clue.length ? clue : [0]" :key="i">{{ n }}</span>
        </div>
      </div>

      <div
        ref="board"
        class="board no-select"
        :class="{ 'board--disabled': disabled }"
        role="grid"
        tabindex="0"
        :aria-label="t('nonogram.play.board', { width, height })"
        :aria-activedescendant="cursor !== null ? `${idPrefix}-${cursor}` : undefined"
        @pointerdown="pointer.onPointerDown"
        @pointermove="pointer.onPointerMove"
        @pointerup="pointer.onPointerUp"
        @pointercancel="pointer.onPointerCancel"
        @lostpointercapture="pointer.onPointerCancel"
        @keydown="onKeydown"
        @focus="cursor === null && (cursor = 0)"
        @contextmenu.prevent
      >
        <div v-for="row in height" :key="row" class="row" role="row">
          <div
            v-for="col in width"
            :id="`${idPrefix}-${(row - 1) * width + col - 1}`"
            :key="col"
            class="cell"
            role="gridcell"
            :data-cell="(row - 1) * width + col - 1"
            :class="cellClasses((row - 1) * width + col - 1)"
            :aria-label="cellLabel((row - 1) * width + col - 1)"
          >
            <svg
              v-if="cells[(row - 1) * width + col - 1] === CROSSED"
              class="cell__cross"
              viewBox="0 0 10 10"
              aria-hidden="true"
            >
              <path d="M2.5 2.5l5 5M7.5 2.5l-5 5" />
            </svg>
          </div>
        </div>
        <div v-if="markBox" class="mark" :style="markBox" aria-hidden="true" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.nonogram-wrap {
  display: flex;
  width: 100%;
  height: 100%;
  min-height: 0;
  /* A board above the minimum cell size scrolls inside its area, never the page. */
  overflow: auto;
}

.nonogram {
  --grid-line: color-mix(in srgb, var(--color-border-strong) 18%, transparent);
  --guide-line: color-mix(in srgb, var(--color-border-strong) 55%, transparent);
  --fill: var(--game-nonogram);

  /* Centred while it fits; scrollable from its start edge when it does not. */
  margin: auto;
  display: grid;
  grid-template-columns: var(--row-clue-w) calc(var(--cell) * var(--w) + 6px);
  grid-template-rows: var(--col-clue-h) calc(var(--cell) * var(--h) + 6px);
  font-size: var(--clue-font);
  font-variant-numeric: tabular-nums;
}

.col-clues {
  display: grid;
  grid-template-columns: repeat(var(--w), var(--cell));
  padding: 0 3px;
}

.col-clue {
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  align-items: center;
  padding-bottom: 3px;
  line-height: 1.12;
  font-weight: 700;
  border-radius: 4px 4px 0 0;
}

.row-clues {
  display: grid;
  grid-template-rows: repeat(var(--h), var(--cell));
  padding: 3px 0;
}

.row-clue {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 0.38em;
  padding-right: 5px;
  font-weight: 700;
  white-space: nowrap;
  border-radius: 4px 0 0 4px;
}

.clue--done {
  color: var(--color-text-muted);
  opacity: 0.45;
  font-weight: 500;
}

.clue--focus {
  background: color-mix(in srgb, var(--fill) 12%, transparent);
}

.clue--hint {
  background: color-mix(in srgb, var(--color-accent) 22%, transparent);
  color: var(--color-text);
  opacity: 1;
}

.board {
  position: relative;
  display: grid;
  /* Equal tracks whatever a cell contains. */
  grid-template-columns: repeat(var(--w), minmax(0, 1fr));
  grid-template-rows: repeat(var(--h), minmax(0, 1fr));
  border: 3px solid var(--color-border-strong);
  border-radius: 6px;
  background: var(--color-surface);
  /* Two-finger zoom stays possible (low vision); one finger never scrolls the page. */
  touch-action: pinch-zoom;
  outline: none;
  cursor: pointer;
  overflow: hidden;
}

.board--disabled {
  cursor: default;
}

.row {
  display: contents;
}

.cell {
  position: relative;
  min-width: 0;
  min-height: 0;
  border-right: 1px solid var(--grid-line);
  border-bottom: 1px solid var(--grid-line);
  transition: background-color var(--dur-fast);
}

.cell--guide-right {
  border-right: 2px solid var(--guide-line);
}

.cell--guide-bottom {
  border-bottom: 2px solid var(--guide-line);
}

.cell--focus-line {
  background: color-mix(in srgb, var(--fill) 8%, transparent);
}

.cell--filled {
  background: var(--fill);
}

.cell--filled::after {
  content: '';
  position: absolute;
  inset: 0;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, #000 12%, transparent);
  pointer-events: none;
}

.cell__cross {
  position: absolute;
  inset: 0;
  margin: auto;
  width: 70%;
  height: 70%;
  fill: none;
  stroke: var(--color-text-muted);
  stroke-width: 1.3;
  stroke-linecap: round;
  pointer-events: none;
}

/* Wrong fills: error colour plus stripes, so they do not rely on hue alone. */
.cell--wrong.cell--filled {
  background: repeating-linear-gradient(
    135deg,
    var(--color-error) 0 3px,
    color-mix(in srgb, var(--color-error) 45%, var(--color-surface)) 3px 6px
  );
}

.cell--wrong .cell__cross {
  stroke: var(--color-error);
  stroke-width: 1.8;
}

.cell--hint {
  box-shadow: inset 0 0 0 2px var(--color-accent);
}

/*
 * The tutorial's marks: the shared mark colour, steady (plan 28 §11.1). The outline lies inside
 * the cells, with a ring of the surface colour inside it, so it stands out on filled cells too.
 */
.mark {
  position: absolute;
  z-index: 2;
  border-radius: 4px;
  box-shadow:
    inset 0 0 0 3px var(--color-mark),
    inset 0 0 0 5px var(--color-surface);
  pointer-events: none;
}

.clue--mark {
  outline: 3px solid var(--color-mark);
  outline-offset: -3px;
  color: var(--color-text);
  opacity: 1;
}

/*
 * Keyboard cursor: a dark and a light ring, so one of them stands out on every cell state
 * (empty, filled, crossed, wrong, hint) in both themes (WCAG 1.4.11, 2.4.7).
 */
.board:focus-visible .cell--cursor::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  box-shadow:
    inset 0 0 0 2px #111,
    inset 0 0 0 4px #fff;
  pointer-events: none;
}

.nonogram--solved .cell__cross {
  opacity: 0;
  transition: opacity var(--dur-slow);
}

.nonogram--solved .cell {
  border-color: transparent;
}
</style>
