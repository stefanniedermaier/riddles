<script setup lang="ts">
import { computed, ref, useId } from 'vue'

import { gridCursorTarget } from '@/core/grid'
import { t } from '@/core/i18n'
import { resolvedTheme } from '@/core/theme'
import { useGridPress } from '@/core/useGridPointer'
import { headOf, rayCells } from './logic/analysis'
import { DELTAS, type Arrow, type Direction } from './logic/types'
import { arrowColor } from './palette'
import { arrowsSettings } from './settings'
import type { LeavingArrow, Bump } from './boardTypes'

const props = defineProps<{
  size: number
  arrows: readonly Arrow[]
  /** Arrows that already left (and are not animating any more). */
  removed: readonly number[]
  /** Arrows currently sliding out. */
  leaving: readonly LeavingArrow[]
  bump?: Bump | null
  /** Arrow highlighted by a hint. */
  highlight?: number | null
  /** Show the way of a bumped arrow up to its blocker. */
  showBlockedPath?: boolean
  disabled?: boolean
}>()

const emit = defineEmits<{ tap: [cell: number] }>()

const board = ref<HTMLElement | null>(null)
const total = computed(() => props.size * props.size)
const DIRECTION_KEYS = ['up', 'right', 'down', 'left'] as const

const leavingIds = computed(() => new Map(props.leaving.map((entry) => [entry.id, entry.key])))

/** Arrows drawn on the board: still present or currently leaving. */
const shown = computed(() => {
  const removed = new Set(props.removed)
  return props.arrows.filter((arrow) => !removed.has(arrow.id) || leavingIds.value.has(arrow.id))
})

/** Arrow id per cell for accessibility labels (leaving arrows excluded). */
const owners = computed(() => {
  const owners = new Array<number>(total.value).fill(-1)
  const removed = new Set(props.removed)
  for (const arrow of props.arrows) {
    if (removed.has(arrow.id)) continue
    for (const cell of arrow.cells) owners[cell] = arrow.id
  }
  return owners
})

const center = (cell: number) => ({ x: (cell % props.size) + 0.5, y: Math.floor(cell / props.size) + 0.5 })
const unit = (dir: Direction) => ({ x: DELTAS[dir][1], y: DELTAS[dir][0] })

interface DrawnArrow {
  id: number
  color: string
  points: string
  head: string
  /** Body path extended straight out of the board (used while leaving). */
  exitPoints: string
  /** Length of the visible body (board units). */
  length: number
  /** How far the arrow travels while leaving (board units). */
  travel: number
  /** Direction of travel. */
  dx: number
  dy: number
  leaveKey: number | undefined
}

/**
 * Arrow geometry (in cells, from a cell's centre). Tip and tail end the same distance from
 * their cell's edge (`REACH`), so all arrows keep the same margin to the board's edge and to
 * each other; the head is a little wider than the shaft.
 */
const REACH = 0.34
const SHAFT = 0.15
const HEAD_BACK = 0.1
const HEAD_HALF = 0.27

const drawn = computed<DrawnArrow[]>(() =>
  shown.value.map((arrow) => {
    const d = unit(arrow.dir)
    const c = center(headOf(arrow))
    const body = arrow.cells.map(center)
    // The tail: from the first cell's centre away from the second one (or against the
    // direction for a one-cell arrow), so that its round cap ends at REACH.
    const second = body[1]
    const back = second ? { x: body[0]!.x - second.x, y: body[0]!.y - second.y } : { x: -d.x, y: -d.y }
    const tail = { x: body[0]!.x + back.x * (REACH - SHAFT), y: body[0]!.y + back.y * (REACH - SHAFT) }
    if (body.length === 1) body.unshift(tail)
    else body[0] = tail
    // End the shaft inside the arrowhead so the round cap does not poke out.
    body[body.length - 1] = { x: c.x + d.x * 0.05, y: c.y + d.y * 0.05 }
    const p = { x: -d.y, y: d.x }
    const tip = { x: c.x + d.x * REACH, y: c.y + d.y * REACH }
    const b1 = { x: c.x - d.x * HEAD_BACK + p.x * HEAD_HALF, y: c.y - d.y * HEAD_BACK + p.y * HEAD_HALF }
    const b2 = { x: c.x - d.x * HEAD_BACK - p.x * HEAD_HALF, y: c.y - d.y * HEAD_BACK - p.y * HEAD_HALF }
    let length = 0
    for (let i = 1; i < body.length; i++) {
      length += Math.hypot(body[i]!.x - body[i - 1]!.x, body[i]!.y - body[i - 1]!.y)
    }
    // Far enough for the tail to follow the head out of the board along a straight line.
    const travel = props.size + length + 1
    const end = body[body.length - 1]!
    const exit = [...body, { x: end.x + d.x * travel, y: end.y + d.y * travel }]
    return {
      id: arrow.id,
      color: arrowColor(resolvedTheme.value, arrow.dir, arrowsSettings.value.colorByDirection),
      points: body.map((pt) => `${pt.x},${pt.y}`).join(' '),
      head: `M${tip.x},${tip.y}L${b1.x},${b1.y}L${b2.x},${b2.y}Z`,
      exitPoints: exit.map((pt) => `${pt.x},${pt.y}`).join(' '),
      length,
      travel,
      dx: d.x,
      dy: d.y,
      leaveKey: leavingIds.value.get(arrow.id),
    }
  }),
)

/** Cells between a bumped arrow's head and its blocker (for the optional highlight). */
const bumpPath = computed(() => {
  const bump = props.bump
  if (!bump || !props.showBlockedPath) return []
  const arrow = props.arrows[bump.arrow]
  const blocker = props.arrows[bump.blocker]
  if (!arrow || !blocker) return []
  const blockerCells = new Set(blocker.cells)
  const path: number[] = []
  for (const cell of rayCells(props.size, headOf(arrow), arrow.dir)) {
    if (blockerCells.has(cell)) break
    path.push(cell)
  }
  return path.map((cell) => ({ key: `${bump.key}-${cell}`, ...center(cell) }))
})

function arrowClasses(arrow: DrawnArrow): Record<string, boolean> {
  return {
    'arrow--leaving': arrow.leaveKey !== undefined,
    'arrow--bump': props.bump?.arrow === arrow.id,
    'arrow--blocker': props.bump?.blocker === arrow.id,
    'arrow--hint': props.highlight === arrow.id,
  }
}

function arrowStyle(arrow: DrawnArrow): Record<string, string> {
  return {
    '--dx': `${arrow.dx * arrow.travel}px`,
    '--dy': `${arrow.dy * arrow.travel}px`,
    '--bx': `${arrow.dx * 0.22}px`,
    '--by': `${arrow.dy * 0.22}px`,
    // The body is a dash of its own length sliding along the extended path: the head runs
    // ahead in the arrow's direction while the tail follows the bends and straightens out.
    '--length': `${arrow.length}`,
    '--gap': `${arrow.length + arrow.travel + 1}`,
    '--travel': `${-arrow.travel}`,
  }
}

function cellLabel(cell: number): string {
  const position = t('arrows.play.cell', {
    row: Math.floor(cell / props.size) + 1,
    col: (cell % props.size) + 1,
  })
  const owner = owners.value[cell]!
  if (owner < 0) return position
  const direction = t(`arrows.directions.${DIRECTION_KEYS[props.arrows[owner]!.dir]}`)
  return `${position}, ${t('arrows.play.arrowLabel', { direction })}`
}

// --- Pointer input: a tap is a press and release on the same cell -----------------

const pointer = useGridPress({
  board,
  columns: () => props.size,
  rows: () => props.size,
  disabled: () => props.disabled,
  onPress: (cell) => (cursor.value = cell),
  onTap: (cell) => emit('tap', cell),
  // Accept a slightly moved finger as long as it stays on the same arrow.
  sameTarget: (start, cell) => cell === start || owners.value[cell] === owners.value[start],
})

// --- Keyboard --------------------------------------------------------------------

/** Prefix for cell ids (the focused grid points screen readers to the cursor cell). */
const idPrefix = useId()
const cursor = ref(0)

function onKeydown(event: KeyboardEvent): void {
  if (props.disabled) return
  if ((event.key === 'Enter' || event.key === ' ') && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault()
    emit('tap', cursor.value)
    return
  }
  const next = gridCursorTarget(event, cursor.value, props.size)
  if (next === null) return
  event.preventDefault()
  cursor.value = next
}
</script>

<template>
  <div
    ref="board"
    class="arrows-board no-select"
    :class="{ 'arrows-board--disabled': disabled }"
    :style="{ '--n': size }"
    role="grid"
    :aria-label="t('arrows.play.board', { size })"
    :aria-activedescendant="`${idPrefix}-${cursor}`"
    tabindex="0"
    @pointerdown="pointer.onPointerDown"
    @pointerup="pointer.onPointerUp"
    @pointercancel="pointer.onPointerCancel"
    @keydown="onKeydown"
    @contextmenu.prevent
  >
    <div v-for="row in size" :key="row" class="row" role="row">
      <div
        v-for="col in size"
        :id="`${idPrefix}-${(row - 1) * size + col - 1}`"
        :key="col"
        class="cell"
        :class="{ 'cell--cursor': cursor === (row - 1) * size + col - 1 }"
        role="gridcell"
        :data-cell="(row - 1) * size + col - 1"
        :aria-label="cellLabel((row - 1) * size + col - 1)"
      />
    </div>
    <svg class="overlay" :viewBox="`0 0 ${size} ${size}`" aria-hidden="true">
      <g class="ray">
        <circle v-for="dot in bumpPath" :key="dot.key" :cx="dot.x" :cy="dot.y" r="0.12" />
      </g>
      <g
        v-for="arrow in drawn"
        :key="arrow.leaveKey !== undefined ? `${arrow.id}-${arrow.leaveKey}` : arrow.id"
        class="arrow"
        :class="arrowClasses(arrow)"
        :style="arrowStyle(arrow)"
        :data-arrow="arrow.id"
      >
        <!-- A hint: an outline around the whole arrow (a wide mark, the board colour inside). -->
        <g v-if="highlight === arrow.id && arrow.leaveKey === undefined" class="arrow__mark">
          <polyline class="arrow__mark-outer" :points="arrow.points" />
          <path class="arrow__mark-outer arrow__mark-head" :d="arrow.head" />
          <polyline class="arrow__mark-inner" :points="arrow.points" />
          <path class="arrow__mark-inner arrow__mark-head" :d="arrow.head" />
        </g>
        <polyline
          class="arrow__body"
          :points="arrow.leaveKey !== undefined ? arrow.exitPoints : arrow.points"
          :stroke="arrow.color"
        />
        <path class="arrow__head" :d="arrow.head" :fill="arrow.color" :stroke="arrow.color" />
      </g>
    </svg>
  </div>
</template>

<style scoped>
.arrows-board {
  --dot: color-mix(in srgb, var(--color-text) 18%, transparent);
  /* A margin of a quarter cell around the cells: room for a hint's outline. */
  --pad: calc(100% * 0.25 / (var(--n) + 0.5));

  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--n), minmax(0, 1fr));
  grid-template-rows: repeat(var(--n), minmax(0, 1fr));
  width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  padding: var(--pad);
  border: 2px solid var(--color-border);
  border-radius: var(--radius-md);
  background-color: var(--color-surface);
  background-image: radial-gradient(circle, var(--dot) 1.5px, transparent 2px);
  background-size: calc(100% / var(--n)) calc(100% / var(--n));
  background-position: center;
  background-origin: content-box;
  box-shadow: var(--shadow-md);
  touch-action: manipulation;
  outline: none;
  cursor: pointer;
}

.arrows-board--disabled {
  cursor: default;
}

.row {
  display: contents;
}

.cell {
  min-width: 0;
  min-height: 0;
}

.arrows-board:focus-visible .cell--cursor {
  outline: 2px dashed var(--color-text);
  outline-offset: -3px;
}

.overlay {
  position: absolute;
  inset: var(--pad);
  width: calc(100% - 2 * var(--pad));
  height: calc(100% - 2 * var(--pad));
  overflow: visible;
  pointer-events: none;
}

.arrow__body {
  fill: none;
  stroke-width: 0.3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.arrow__head {
  stroke-width: 0.06;
  stroke-linejoin: round;
}

/* The hint outline follows body and head: the arrow's own width plus a gap plus a line.
   Steady, not pulsing: a fading line would drop below 3:1 contrast. */
.arrow__mark polyline,
.arrow__mark path {
  fill: none;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.arrow__mark-outer {
  stroke: var(--color-mark);
  stroke-width: 0.6;
}

.arrow__mark-outer.arrow__mark-head {
  fill: var(--color-mark);
  stroke-width: 0.36;
}

.arrow__mark-inner {
  stroke: var(--color-surface);
  stroke-width: 0.44;
}

.arrow__mark-inner.arrow__mark-head {
  fill: var(--color-surface);
  stroke-width: 0.2;
}

.arrow--leaving .arrow__body {
  stroke-dasharray: var(--length) var(--gap);
  stroke-dashoffset: 0;
  animation: leave-body 420ms ease-in forwards;
}

.arrow--leaving .arrow__head {
  animation: leave-head 420ms ease-in forwards;
}

.arrow--bump {
  animation: bump 260ms ease-out;
}

.arrow--bump .arrow__body,
.arrow--blocker .arrow__body {
  animation: flash-stroke 700ms ease-out;
}

.arrow--bump .arrow__head,
.arrow--blocker .arrow__head {
  animation: flash-fill 700ms ease-out;
}

.ray circle {
  fill: var(--color-error);
  opacity: 0;
  animation: ray 900ms ease-out;
}

@keyframes leave-body {
  to {
    stroke-dashoffset: var(--travel);
  }
}

@keyframes leave-head {
  to {
    transform: translate(var(--dx), var(--dy));
  }
}

@keyframes bump {
  40% {
    transform: translate(var(--bx), var(--by));
  }
}

@keyframes flash-stroke {
  20%,
  60% {
    stroke: var(--color-error);
  }
}

@keyframes flash-fill {
  20%,
  60% {
    fill: var(--color-error);
    stroke: var(--color-error);
  }
}

@keyframes ray {
  15%,
  70% {
    opacity: 0.8;
  }
}

:root[data-motion='reduced'] .arrow--leaving {
  animation: fade 1ms forwards;
}

:root[data-motion='reduced'] .arrow--bump {
  animation: none;
}

@keyframes fade {
  to {
    opacity: 0;
  }
}
</style>
