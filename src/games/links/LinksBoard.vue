<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue'

import { gridCursorTarget } from '@/core/grid'
import { t } from '@/core/i18n'
import { resolvedTheme } from '@/core/theme'
import { useGridStroke } from '@/core/useGridPointer'
import { areAdjacent } from './logic/grid'
import type { Endpoint } from './logic/types'
import { colorLabel, lineColor } from './palette'

const props = defineProps<{
  size: number
  endpoints: readonly Endpoint[]
  /** Current line per colour. */
  paths: readonly (readonly number[])[]
  /** Colours whose line connects both dots. */
  connected: readonly boolean[]
  showLabels?: boolean
  /** Colour to pulse briefly (just connected or revealed by a hint). */
  flash?: number | null
  /**
   * Tutorial (plan 28): cells to outline in the mark colour – a line to draw, in order; cells
   * that are not neighbours start a new outline (e.g. two dots).
   */
  mark?: readonly number[] | null
  /** Whether a line may be started on a cell (tutorial: refuses other colours); default any. */
  startable?: (cell: number) => boolean
  disabled?: boolean
}>()

const emit = defineEmits<{
  start: [cell: number]
  move: [cell: number]
  end: []
}>()

const board = ref<HTMLElement | null>(null)
const total = computed(() => props.size * props.size)

const colorOf = (color: number) => lineColor(resolvedTheme.value, color)

/** Colour covering each cell (for the tint), -1 if none. */
const owners = computed(() => {
  const owners = new Array<number>(total.value).fill(-1)
  props.paths.forEach((path, color) => path.forEach((cell) => (owners[cell] = color)))
  return owners
})

function cellStyle(cell: number): Record<string, string> | undefined {
  const owner = owners.value[cell]!
  if (owner < 0) return undefined
  return { background: `color-mix(in srgb, ${colorOf(owner)} 24%, var(--links-cell))` }
}

const center = (cell: number) => ({ x: (cell % props.size) + 0.5, y: Math.floor(cell / props.size) + 0.5 })

const lines = computed(() =>
  props.paths
    .map((path, color) => ({
      color,
      points: path.map((cell) => `${center(cell).x},${center(cell).y}`).join(' '),
      length: path.length,
    }))
    .filter((line) => line.length >= 2),
)

/** SVG path through the marked cells' centres (an outline around it, drawn inside the cells). */
const markPath = computed(() => {
  const cells = props.mark ?? []
  const parts = cells.map((cell, i) => {
    const { x, y } = center(cell)
    const joined = i > 0 && areAdjacent(props.size, cells[i - 1]!, cell)
    // A cell on its own is a zero-length segment: its round caps draw a ring around it.
    const alone = !joined && (i === cells.length - 1 || !areAdjacent(props.size, cell, cells[i + 1]!))
    return `${joined ? 'L' : 'M'}${x} ${y}${alone ? `L${x} ${y}` : ''}`
  })
  return parts.length ? parts.join('') : null
})

const dots = computed(() =>
  props.endpoints.flatMap((e) => [
    { key: `${e.color}a`, color: e.color, ...center(e.a) },
    { key: `${e.color}b`, color: e.color, ...center(e.b) },
  ]),
)

/** Dot colour per cell, -1 if none. */
const dotAt = computed(() => {
  const dots = new Array<number>(total.value).fill(-1)
  for (const e of props.endpoints) dots[e.a] = dots[e.b] = e.color
  return dots
})

function cellLabel(cell: number): string {
  const n = props.size
  const parts = [t('links.play.cell', { row: Math.floor(cell / n) + 1, col: (cell % n) + 1 })]
  const dot = dotAt.value[cell]!
  const owner = owners.value[cell]!
  if (dot >= 0) parts.push(t('links.play.dot', { color: colorLabel(dot) }))
  else if (owner >= 0) parts.push(t('links.play.line', { color: colorLabel(owner) }))
  return parts.join(', ')
}

/** Colour of the line a stroke from `cell` draws (a dot or a line on it), -1 if none. */
function colorAt(cell: number): number {
  const dot = dotAt.value[cell]!
  return dot >= 0 ? dot : owners.value[cell]!
}

// --- Drawing state ------------------------------------------------------------------
//
// A line is drawn by dragging, or step by step (WCAG 2.5.1/2.5.7: no dragging needed):
// - tap mode: a tap on a dot or a line starts it, every further tap extends it to the tapped
//   cell (gaps are filled along the row, then the column), tapping the last cell again,
//   reaching the matching dot or leaving the board finishes it;
// - keyboard: Enter/Space starts and ends a line at the cursor, the arrow keys draw.

/** Keyboard cursor; also follows the pointer. */
const cursor = ref(0)
/** A line is drawn by taps or keys (not by a drag in progress). */
const drawing = ref(false)
/** Colour of the line drawn in tap mode, -1 if not in tap mode. */
const tapColor = ref(-1)

function stopDrawing(): void {
  tapColor.value = -1
  if (!drawing.value) return
  drawing.value = false
  emit('end')
}

// The line just reached its matching dot: a tapped line is finished.
watch(
  () => tapColor.value >= 0 && props.connected[tapColor.value] === true,
  (done) => done && stopDrawing(),
)

// --- Pointer input ------------------------------------------------------------------

const pointer = useGridStroke({
  board,
  columns: () => props.size,
  rows: () => props.size,
  disabled: () => props.disabled,
  onStart: (cell) => {
    if (drawing.value) {
      // Tap mode (or a key-drawn line): the last cell again finishes, others extend.
      if (cell === cursor.value) {
        stopDrawing()
        return false
      }
      cursor.value = cell
      emit('move', cell)
      return
    }
    // A refused start ignores the whole gesture (no tap mode either).
    if (props.startable && !props.startable(cell)) return false
    cursor.value = cell
    emit('start', cell)
  },
  onMove: (cell) => {
    cursor.value = cell
    emit('move', cell)
  },
  onEnd: ({ start, moved, cancelled }) => {
    if (cancelled) stopDrawing()
    // A drag in tap mode keeps the line open for further taps.
    if (drawing.value) return
    if (!moved && !cancelled && colorAt(start) >= 0) {
      // A tap on a dot or a line: draw it on with further taps.
      drawing.value = true
      tapColor.value = colorAt(start)
      return
    }
    emit('end')
  },
})

// --- Keyboard input -------------------------------------------------------------------

/** Prefix for cell ids (the focused grid points screen readers to the cursor cell). */
const idPrefix = useId()

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  const plain = !event.ctrlKey && !event.metaKey && !event.altKey
  switch (event.key) {
    case ' ':
    case 'Enter':
      if (!plain) return
      event.preventDefault()
      if (drawing.value) stopDrawing()
      else if (!props.startable || props.startable(cursor.value)) {
        drawing.value = true
        emit('start', cursor.value)
      }
      return
    case 'Escape':
      if (!drawing.value) return
      event.preventDefault()
      event.stopPropagation()
      stopDrawing()
      return
  }
  const next = gridCursorTarget(event, cursor.value, props.size)
  if (next === null) return
  event.preventDefault()
  if (next === cursor.value) return
  cursor.value = next
  if (drawing.value) emit('move', next)
}
</script>

<template>
  <div
    ref="board"
    class="links-board no-select"
    :class="{ 'links-board--disabled': disabled }"
    :style="{ '--n': size }"
    role="grid"
    :aria-label="t('links.play.board', { size })"
    :aria-activedescendant="`${idPrefix}-${cursor}`"
    tabindex="0"
    @pointerdown="pointer.onPointerDown"
    @pointermove="pointer.onPointerMove"
    @pointerup="pointer.onPointerUp"
    @pointercancel="pointer.onPointerCancel"
    @lostpointercapture="pointer.onPointerCancel"
    @keydown="onKeydown"
    @blur="stopDrawing"
    @contextmenu.prevent
  >
    <div v-for="row in size" :key="row" class="row" role="row">
      <div
        v-for="col in size"
        :id="`${idPrefix}-${(row - 1) * size + col - 1}`"
        :key="col"
        class="cell"
        role="gridcell"
        :data-cell="(row - 1) * size + col - 1"
        :aria-label="cellLabel((row - 1) * size + col - 1)"
        :aria-selected="drawing && cursor === (row - 1) * size + col - 1 ? true : undefined"
        :style="cellStyle((row - 1) * size + col - 1)"
      />
    </div>

    <svg class="overlay" :viewBox="`0 0 ${size} ${size}`" aria-hidden="true">
      <!-- The tutorial's mark: a ring around the whole line, inside the cells (never clipped),
           its middle cut out so the cells' tint and the lines stay as they are. -->
      <template v-if="markPath">
        <mask :id="`${idPrefix}-mark`" maskUnits="userSpaceOnUse" x="0" y="0" :width="size" :height="size">
          <rect :width="size" :height="size" fill="#fff" />
          <path class="mark mark--cut" :d="markPath" />
        </mask>
        <path class="mark" :d="markPath" :mask="`url(#${idPrefix}-mark)`" />
      </template>
      <polyline
        v-for="line in lines"
        :key="line.color"
        class="line"
        :class="{ 'line--done': connected[line.color], 'line--flash': flash === line.color }"
        :points="line.points"
        :stroke="colorOf(line.color)"
      />
      <g v-for="dot in dots" :key="dot.key" :class="{ 'dot--flash': flash === dot.color }">
        <circle class="dot" :cx="dot.x" :cy="dot.y" r="0.34" :fill="colorOf(dot.color)" />
        <text
          v-if="showLabels"
          class="dot__label"
          :x="dot.x"
          :y="dot.y"
          text-anchor="middle"
          dominant-baseline="central"
        >
          {{ colorLabel(dot.color) }}
        </text>
      </g>
      <!-- Keyboard cursor (shown while the board has keyboard focus); solid while drawing. -->
      <rect
        class="cursor"
        :class="{ 'cursor--drawing': drawing }"
        :x="(cursor % size) + 0.06"
        :y="Math.floor(cursor / size) + 0.06"
        width="0.88"
        height="0.88"
      />
    </svg>
  </div>
</template>

<style scoped>
.links-board {
  --links-cell: var(--color-surface);
  --links-grid: color-mix(in srgb, var(--color-border-strong) 16%, transparent);

  position: relative;
  display: grid;
  /* Equal tracks whatever a cell contains; decorations live in the overlay. */
  grid-template-columns: repeat(var(--n), minmax(0, 1fr));
  grid-template-rows: repeat(var(--n), minmax(0, 1fr));
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  border: 3px solid var(--color-border-strong);
  border-radius: var(--radius-md);
  background: var(--links-cell);
  box-shadow: var(--shadow-md);
  /* Two-finger zoom stays possible (low vision); one finger never scrolls the page. */
  touch-action: pinch-zoom;
  cursor: pointer;
}

:root[data-theme='dark'] .links-board {
  --links-cell: var(--color-surface-2);
}

.links-board--disabled {
  cursor: default;
}

.row {
  display: contents;
}

.cell {
  min-width: 0;
  min-height: 0;
  border-right: 1px solid var(--links-grid);
  border-bottom: 1px solid var(--links-grid);
  transition: background-color var(--dur-fast);
}

.cursor {
  display: none;
  fill: none;
  stroke: var(--color-text);
  stroke-width: 0.08;
  stroke-dasharray: 0.16 0.1;
}

.links-board:focus-visible .cursor,
.cursor--drawing {
  display: block;
}

.cursor--drawing {
  stroke-dasharray: none;
}

.overlay {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
}

.mark {
  fill: none;
  stroke: var(--color-mark);
  stroke-width: 0.84;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.mark--cut {
  stroke: #000;
  stroke-width: 0.66;
}

.line {
  fill: none;
  stroke-width: 0.3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.line--done {
  stroke-width: 0.36;
}

.line--flash,
.dot--flash {
  animation: link-flash 0.7s var(--ease-out);
}

.dot__label {
  fill: #fff;
  font-family: var(--font-sans);
  font-size: 0.36px;
  font-weight: 800;
  pointer-events: none;
}

:root[data-theme='dark'] .dot__label {
  fill: #15141b;
}

:root[data-motion='reduced'] .line--flash,
:root[data-motion='reduced'] .dot--flash {
  animation: none;
}

@keyframes link-flash {
  40% {
    opacity: 0.45;
  }
}
</style>
