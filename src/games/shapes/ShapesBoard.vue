<script setup lang="ts">
import { computed, ref } from 'vue'

import { t } from '@/core/i18n'
import { createTouchGuard } from '@/core/touchGuard'
import type { BoardEffect, DisplayPiece } from './animator'
import { CLASSIC, areAdjacent, exitCells, isPlayable, type Field, type Geometry } from './logic/types'
import ObstacleArt from './ObstacleArt.vue'
import PotArt from './PotArt.vue'
import ShapePiece from './ShapePiece.vue'

const props = withDefaults(
  defineProps<{
    pieces: DisplayPiece[]
    /** Short visual effects (juice splashes, rocket beams, bomb waves). */
    effects: BoardEffect[]
    /** Selected cell (tap-tap input). */
    selected: number | null
    /** Two cells of a suggested move. */
    hint: [number, number] | null
    /** Ignore input (animations running, paused, finished). */
    locked: boolean
    /** Game lost: the pieces tumble off the board. */
    collapse?: boolean
    /** Level obstacles (crates, target tiles, chains, …). */
    field?: Field | null
    /** Board shape (size and void cells). */
    geo?: Geometry
    /** Mark the exit cells (levels with drop items). */
    showExits?: boolean
    /** Cells a tutorial points at: one steady ring around all of them (`--color-mark`). */
    marks?: readonly number[]
  }>(),
  { geo: () => CLASSIC, field: null, collapse: false, showExits: false, marks: () => [] },
)

const emit = defineEmits<{
  swap: [from: number, to: number]
  select: [cell: number | null]
  /** Any pointer activity – resets the idle hint timer. */
  interact: []
}>()

const boardEl = ref<HTMLElement | null>(null)
const width = computed(() => props.geo.width)
const height = computed(() => props.geo.height)
const shaped = computed(() => props.geo.mask.includes(0))

interface Gesture {
  pointerId: number
  x: number
  y: number
  cell: number
}
let gesture: Gesture | null = null

/** A second finger (pinch to zoom) cancels the swipe: its movement is no move. */
const touches = createTouchGuard()

const cellAt = (row: number, col: number) => row * width.value + col
const playable = (row: number, col: number) =>
  row >= 0 && row < height.value && col >= 0 && col < width.value && isPlayable(props.geo, cellAt(row, col))

function cellFromPoint(x: number, y: number): number | null {
  const rect = boardEl.value?.getBoundingClientRect()
  if (!rect || rect.width === 0) return null
  const col = Math.floor(((x - rect.left) / rect.width) * width.value)
  const row = Math.floor(((y - rect.top) / rect.height) * height.value)
  return playable(row, col) ? cellAt(row, col) : null
}

function onPointerDown(event: PointerEvent): void {
  emit('interact')
  if (!touches.down(event)) {
    gesture = null
    return
  }
  if (props.locked || !event.isPrimary) return
  const cell = cellFromPoint(event.clientX, event.clientY)
  if (cell === null) return
  gesture = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, cell }
  boardEl.value?.setPointerCapture?.(event.pointerId)
}

function onPointerMove(event: PointerEvent): void {
  if (!gesture || touches.multi || gesture.pointerId !== event.pointerId || props.locked) return
  const rect = boardEl.value?.getBoundingClientRect()
  const threshold = Math.max(12, ((rect?.width ?? 320) / width.value) * 0.35)
  const dx = event.clientX - gesture.x
  const dy = event.clientY - gesture.y
  if (Math.abs(dx) < threshold && Math.abs(dy) < threshold) return

  const from = gesture.cell
  gesture = null
  const row = Math.floor(from / width.value)
  const col = from % width.value
  let to: number | null = null
  if (Math.abs(dx) > Math.abs(dy)) {
    if (dx > 0 && playable(row, col + 1)) to = from + 1
    if (dx < 0 && playable(row, col - 1)) to = from - 1
  } else {
    if (dy > 0 && playable(row + 1, col)) to = from + width.value
    if (dy < 0 && playable(row - 1, col)) to = from - width.value
  }
  emit('select', null)
  if (to !== null) emit('swap', from, to)
}

function onPointerUp(event: PointerEvent): void {
  touches.up(event)
  if (!gesture || gesture.pointerId !== event.pointerId) return
  const cell = gesture.cell
  gesture = null
  if (props.locked) return
  tap(cell)
}

/** A tap (or Enter on the keyboard cursor): select, deselect, or swap with the selected neighbour. */
function tap(cell: number): void {
  if (!isPlayable(props.geo, cell)) return
  if (props.selected === null) emit('select', cell)
  else if (props.selected === cell) emit('select', null)
  else if (areAdjacent(props.selected, cell, props.geo)) {
    const from = props.selected
    emit('select', null)
    emit('swap', from, cell)
  } else emit('select', cell)
}

function onPointerCancel(event: PointerEvent): void {
  touches.up(event)
  gesture = null
}

// --- Keyboard: a cursor; Enter/Space taps the cell under it --------------------------

/** Start cell of the cursor: the playable cell closest to the middle. */
function centreCell(): number {
  const midRow = height.value / 2 - 1
  const midCol = width.value / 2 - 1
  let best = 0
  let bestDistance = Infinity
  props.geo.mask.forEach((on, cell) => {
    if (on !== 1) return
    const d = Math.abs(Math.floor(cell / width.value) - midRow) + Math.abs((cell % width.value) - midCol)
    if (d < bestDistance) {
      best = cell
      bestDistance = d
    }
  })
  return best
}

const cursor = ref(centreCell())
/** Read out after each cursor move (the pieces themselves are decorative). */
const cursorText = ref('')

const SPECIAL_KEY = { 'line-h': 'lineH', 'line-v': 'lineV', burst: 'burst', prism: 'prism' } as const

function cellText(cell: number): string {
  const row = Math.floor(cell / width.value)
  const col = cell % width.value
  const piece = props.pieces.find((p) => p.row === row && p.col === col && !p.clearing)
  let text = t('shapes.board.empty')
  if (piece) {
    text = t(`shapes.kinds.k${piece.kind as 0 | 1 | 2 | 3 | 4 | 5}`)
    if (piece.special !== 'none') text += `, ${t(`shapes.specials.${SPECIAL_KEY[piece.special]}`)}`
  }
  return t('shapes.board.cell', { row: row + 1, col: col + 1, piece: text })
}

function onKeydown(event: KeyboardEvent): void {
  const row = Math.floor(cursor.value / width.value)
  const col = cursor.value % width.value
  let step: [number, number] | null = null
  switch (event.key) {
    case 'ArrowUp':
      step = [-1, 0]
      break
    case 'ArrowDown':
      step = [1, 0]
      break
    case 'ArrowLeft':
      step = [0, -1]
      break
    case 'ArrowRight':
      step = [0, 1]
      break
    case ' ':
    case 'Enter':
      event.preventDefault()
      emit('interact')
      if (!props.locked) tap(cursor.value)
      return
    case 'Escape':
      if (props.selected === null) return
      event.preventDefault()
      event.stopPropagation()
      emit('select', null)
      return
    default:
      return
  }
  event.preventDefault()
  emit('interact')
  // Void cells are skipped; at the edge the cursor stays.
  let [r, c] = [row + step[0], col + step[1]]
  while (r >= 0 && r < height.value && c >= 0 && c < width.value && !playable(r, c)) {
    r += step[0]
    c += step[1]
  }
  if (playable(r, c)) cursor.value = cellAt(r, c)
  cursorText.value = cellText(cursor.value)
}

const hintIds = computed(() => {
  if (!props.hint) return new Set<number>()
  const [a, b] = props.hint
  const cells = new Set([a, b])
  return new Set(
    props.pieces.filter((p) => cells.has(cellAt(p.row, p.col)) && !p.clearing).map((p) => p.id),
  )
})

/** Beams and waves are DOM effects; juice splashes are canvas particles (BoardParticles). */
const beamEffects = computed(() => props.effects.filter((effect) => effect.type !== 'pop'))

function effectStyle(effect: BoardEffect) {
  return {
    left: `${((effect.col + 0.5) / width.value) * 100}%`,
    top: `${((effect.row + 0.5) / height.value) * 100}%`,
    '--fx-color': `var(--fx-${effect.kind < 0 ? 'item' : effect.kind})`,
  }
}

const cellsWith = (values: number[] | undefined) => {
  const cells: number[] = []
  values?.forEach((value, cell) => {
    if (value > 0) cells.push(cell)
  })
  return cells
}

const targetCells = computed(() => cellsWith(props.field?.targets))
const crateCells = computed(() => cellsWith(props.field?.crates))
const chainCells = computed(() => cellsWith(props.field?.chains))
const potCells = computed(() => cellsWith(props.field?.pots))
const weedCells = computed(() => cellsWith(props.field?.weeds))
const hiveCells = computed(() => cellsWith(props.field?.hives))
const beltCells = computed(() => cellsWith(props.field?.belts))
const exits = computed(() => (props.showExits ? exitCells(props.geo).filter((cell) => cell >= 0) : []))

function cellStyle(cell: number) {
  return {
    left: `${((cell % width.value) / width.value) * 100}%`,
    top: `${(Math.floor(cell / width.value) / height.value) * 100}%`,
  }
}

/** Checkered tiles of the playable cells (void cells show the wooden frame). */
const tiles = computed(() =>
  props.geo.mask.flatMap((on, cell) => {
    if (on !== 1) return []
    const row = Math.floor(cell / width.value)
    const col = cell % width.value
    return [{ cell, x: col, y: row, dark: (row + col) % 2 === 1 }]
  }),
)

/** Outline of the playable area: edges between a playable cell and a void / the outside. */
const outline = computed(() => {
  const parts: string[] = []
  for (const { x, y } of tiles.value) {
    if (!playable(y - 1, x)) parts.push(`M${x} ${y}h1`)
    if (!playable(y + 1, x)) parts.push(`M${x} ${y + 1}h1`)
    if (!playable(y, x - 1)) parts.push(`M${x} ${y}v1`)
    if (!playable(y, x + 1)) parts.push(`M${x + 1} ${y}v1`)
  }
  return parts.join('')
})

/** How far (in cells) growing pieces may reach beyond their cell before they are cut off. */
const MASK_MARGIN = 0.2

/**
 * Where pieces are visible, as a CSS mask: every playable cell plus a margin, so pieces
 * popping, landing or wiggling at the edge of the shape or of the board are not cut off.
 * Upwards the margin only reaches into a playable cell: new pieces queue above a column's
 * first cell and fall in from there, and pieces falling through a void stay hidden in it.
 *
 * A mask (unlike a clip path in `objectBoundingBox` units) always refers to the element's
 * own box – a clip path's box grows with the new pieces waiting above the board, which
 * shifted and stretched the visible area while pieces fell. The masked layer is larger than
 * the board by the margin (left, right, bottom); `pieceGrid` puts the pieces back in place.
 */
const pieceLayer = computed(() => {
  const m = MASK_MARGIN
  const w = width.value
  const h = height.value
  const rects = tiles.value
    .map(({ x, y }) => {
      const top = playable(y - 1, x) ? m : 0
      // Coordinates of the enlarged layer: the board starts at (m, 0).
      return `M${x} ${y - top}h${1 + 2 * m}v${1 + top + m}h${-(1 + 2 * m)}z`
    })
    .join('')
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w + 2 * m} ${h + m}" ` +
    `preserveAspectRatio="none"><path fill="#000" d="${rects}"/></svg>`
  const mask = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
  return {
    layer: {
      left: `${(-m / w) * 100}%`,
      right: `${(-m / w) * 100}%`,
      bottom: `${(-m / h) * 100}%`,
      maskImage: mask,
      WebkitMaskImage: mask,
    },
    grid: {
      left: `${(m / (w + 2 * m)) * 100}%`,
      width: `${(w / (w + 2 * m)) * 100}%`,
      height: `${(h / (h + m)) * 100}%`,
    },
  }
})

/** The tutorial's ring: around the rectangle of the marked cells. */
const markStyle = computed(() => {
  if (props.marks.length === 0) return null
  const rows = props.marks.map((cell) => Math.floor(cell / width.value))
  const cols = props.marks.map((cell) => cell % width.value)
  const top = Math.min(...rows)
  const left = Math.min(...cols)
  return {
    left: `${(left / width.value) * 100}%`,
    top: `${(top / height.value) * 100}%`,
    width: `${((Math.max(...cols) - left + 1) / width.value) * 100}%`,
    height: `${((Math.max(...rows) - top + 1) / height.value) * 100}%`,
  }
})

function isSelected(piece: DisplayPiece): boolean {
  return props.selected !== null && cellAt(piece.row, piece.col) === props.selected
}
</script>

<template>
  <div
    ref="boardEl"
    class="board no-select"
    :class="{ 'board--collapse': collapse, 'board--shaped': shaped }"
    :style="{ '--w': width, '--h': height, aspectRatio: `${width} / ${height}` }"
    role="application"
    :aria-label="t('shapes.board.label', { width, height })"
    tabindex="0"
    @keydown="onKeydown"
    @pointerdown="onPointerDown"
    @pointermove="onPointerMove"
    @pointerup="onPointerUp"
    @pointercancel="onPointerCancel"
    @lostpointercapture="onPointerCancel"
  >
    <svg class="tiles" :viewBox="`0 0 ${width} ${height}`" preserveAspectRatio="none" aria-hidden="true">
      <rect
        v-for="tile in tiles"
        :key="tile.cell"
        :x="tile.x"
        :y="tile.y"
        width="1.01"
        height="1.01"
        :class="tile.dark ? 'tile tile--b' : 'tile tile--a'"
      />
      <path v-if="shaped" :d="outline" class="tiles__outline" />
    </svg>

    <div v-for="cell in exits" :key="`e${cell}`" class="cell-layer cell-layer--exit" :style="cellStyle(cell)">
      <ObstacleArt type="basket" />
    </div>

    <div v-for="cell in beltCells" :key="`b${cell}`" class="cell-layer cell-layer--belt" :style="cellStyle(cell)">
      <ObstacleArt type="belt" :dir="field?.belts[cell]" />
    </div>

    <TransitionGroup name="obstacle">
      <div
        v-for="cell in targetCells"
        :key="`t${cell}-${field?.targets[cell]}`"
        class="cell-layer cell-layer--target"
        :style="cellStyle(cell)"
      >
        <ObstacleArt :type="(field?.targets[cell] ?? 0) >= 2 ? 'frost' : 'target'" />
      </div>
    </TransitionGroup>

    <div class="pieces" :class="{ 'pieces--free': collapse }" :style="pieceLayer.layer">
      <div class="pieces__grid" :style="pieceLayer.grid">
        <div
          v-for="piece in pieces"
          :key="piece.id"
          class="piece"
          :class="{
            'piece--clearing': piece.clearing,
            'piece--firing': piece.firing,
            'piece--selected': isSelected(piece),
            'piece--hint': hintIds.has(piece.id),
            'piece--fall': piece.ease === 'fall',
          }"
          :style="{
            transform: `translate3d(${piece.col * 100}%, ${piece.row * 100}%, 0)`,
            transitionDuration: `${piece.durationMs}ms`,
            '--drop': height - piece.row,
            '--delay': `${(height - 1 - piece.row) * 45 + ((piece.col * 37) % 80)}ms`,
            '--spin': `${((piece.id * 47) % 90) - 45}deg`,
          }"
        >
          <div class="piece__inner">
            <!-- Re-created on every fall (key), which restarts the landing squash. -->
            <div
              :key="piece.land"
              class="piece__land"
              :class="{ 'piece__land--go': piece.land > 0 && !piece.appear, 'piece__land--appear': piece.appear }"
              :style="{ animationDelay: `${piece.landDelayMs}ms` }"
            >
              <ShapePiece :kind="piece.kind" :special="piece.special" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <TransitionGroup name="obstacle">
      <div
        v-for="cell in crateCells"
        :key="`c${cell}`"
        class="cell-layer cell-layer--crate"
        :class="{ 'cell-layer--strong': (field?.crates[cell] ?? 0) >= 2 }"
        :style="cellStyle(cell)"
      >
        <ObstacleArt type="crate" :hp="field?.crates[cell]" />
      </div>
      <div v-for="cell in potCells" :key="`p${cell}`" class="cell-layer cell-layer--crate" :style="cellStyle(cell)">
        <PotArt :kind="(field?.pots[cell] ?? 1) - 1" />
      </div>
      <div v-for="cell in weedCells" :key="`w${cell}`" class="cell-layer cell-layer--weed" :style="cellStyle(cell)">
        <ObstacleArt type="weed" />
      </div>
      <div v-for="cell in hiveCells" :key="`h${cell}`" class="cell-layer cell-layer--crate" :style="cellStyle(cell)">
        <ObstacleArt type="hive" :hp="field?.hives[cell]" />
      </div>
    </TransitionGroup>

    <div v-if="markStyle" class="mark" :style="markStyle" aria-hidden="true" />
    <div class="cursor" :style="cellStyle(cursor)" aria-hidden="true" />
    <p class="visually-hidden" aria-live="polite">{{ cursorText }}</p>

    <TransitionGroup name="obstacle">
      <div v-for="cell in chainCells" :key="`k${cell}`" class="cell-layer cell-layer--chain" :style="cellStyle(cell)">
        <ObstacleArt type="chain" />
      </div>
    </TransitionGroup>

    <div class="fx-layer" aria-hidden="true">
      <div
        v-for="effect in beamEffects"
        :key="`fx${effect.id}`"
        class="fx"
        :class="`fx--${effect.type}`"
        :style="effectStyle(effect)"
      >
        <span v-if="effect.type === 'line-h' || effect.type === 'line-v'" class="fx__beam" />
        <span v-else class="fx__wave" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.board {
  /* Cream / pale-green tiles; slightly see-through so the frame's wood glows through. */
  --board-a: rgb(255 250 232 / 92%);
  --board-b: rgb(232 243 208 / 92%);
  /* Effect colours per kind (match the fruit colours in ShapePiece). */
  --fx-0: #f0213f;
  --fx-1: #ff8a00;
  --fx-2: #ffd21a;
  --fx-3: #22b34c;
  --fx-4: #2f7dff;
  --fx-5: #9b40f2;
  --fx-item: #c9853d;

  /* Width and height in cells (set from the geometry). */
  --w: 8;
  --h: 8;
  /* One cell as a share of the board width (percentage padding refers to the width). */
  --cell: calc(100% / var(--w));

  position: relative;
  width: 100%;
  /* Pieces are clipped by their own clip path (with a margin), effects by `.fx-layer`. */
  overflow: visible;
  border-radius: 16px;
  /* Sunk into the frame. */
  box-shadow:
    inset 0 4px 10px rgb(60 30 0 / 30%),
    inset 0 0 0 1px rgb(90 53 21 / 35%);
  /* Two-finger zoom stays possible (low vision); one finger never scrolls the page. */
  touch-action: pinch-zoom;
  cursor: pointer;
}

:root[data-theme='dark'] .board {
  --board-a: rgb(52 58 84 / 92%);
  --board-b: rgb(40 46 70 / 92%);
}

/* Shaped boards: void cells show the wooden frame, the playable area gets its own outline. */
.board--shaped {
  border-radius: 6px;
  box-shadow: none;
}

.tiles {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.board:not(.board--shaped) .tiles {
  clip-path: inset(0 round 16px);
}

/* Beams and waves stay inside the board. */
.fx-layer {
  position: absolute;
  inset: 0;
  z-index: 3;
  overflow: hidden;
  border-radius: inherit;
  pointer-events: none;
}

.tile--a {
  fill: var(--board-a);
}

.tile--b {
  fill: var(--board-b);
}

.tiles__outline {
  fill: none;
  stroke: rgb(90 53 21 / 55%);
  stroke-width: 0.06;
  stroke-linecap: square;
}

.pieces {
  position: absolute;
  top: 0;
  pointer-events: none;
  mask-size: 100% 100%;
  mask-repeat: no-repeat;
  -webkit-mask-size: 100% 100%;
  -webkit-mask-repeat: no-repeat;
}

/* Lost: the pieces tumble out unmasked (the board cuts them off at its edge). */
.pieces--free {
  mask-image: none !important;
  -webkit-mask-image: none !important;
}

.pieces__grid {
  position: absolute;
  top: 0;
}

/* Keyboard cursor, shown while the board has keyboard focus. */
/* Tutorial mark: a steady ring a little inside the cells, apart from the pieces (plan 28). */
.mark {
  position: absolute;
  z-index: 4;
  pointer-events: none;
}

.mark::before {
  content: '';
  position: absolute;
  inset: 1px;
  border: 3px solid var(--color-mark);
  border-radius: 10px;
  box-shadow:
    0 0 0 1.5px rgb(60 30 0 / 55%),
    inset 0 0 0 1.5px rgb(60 30 0 / 55%),
    0 0 10px var(--color-mark);
}

.cursor {
  position: absolute;
  z-index: 5;
  display: none;
  width: calc(100% / var(--w));
  height: calc(100% / var(--h));
  outline: 3px dashed var(--color-text);
  outline-offset: -4px;
  pointer-events: none;
}

.board:focus-visible .cursor {
  display: block;
}

.cell-layer {
  position: absolute;
  width: calc(100% / var(--w));
  height: calc(100% / var(--h));
  pointer-events: none;
}

.cell-layer--target,
.cell-layer--belt {
  padding: calc(var(--cell) * 0.02);
}

.cell-layer--exit {
  padding: calc(var(--cell) * 0.02);
  opacity: 0.9;
}

.cell-layer--crate,
.cell-layer--weed {
  z-index: 1;
  padding: calc(var(--cell) * 0.03);
}

.cell-layer--chain {
  z-index: 2;
  padding: calc(var(--cell) * 0.04);
}

.obstacle-leave-active {
  transition:
    opacity var(--dur-slow) var(--ease-out),
    transform var(--dur-slow) var(--ease-out);
}

.obstacle-leave-to {
  opacity: 0;
  transform: scale(1.35);
}

.piece {
  position: absolute;
  top: 0;
  left: 0;
  width: calc(100% / var(--w));
  height: calc(100% / var(--h));
  /* Percentage padding refers to the board width: 7% of one cell. */
  padding: calc(var(--cell) * 0.07);
  transition-property: transform;
  /* Slight overshoot: pieces land with a small bounce. */
  transition-timing-function: cubic-bezier(0.3, 0.9, 0.35, 1.12);
  /* No permanent will-change: 64 always-promoted layers cost memory; the browser promotes a
    piece by itself while its transform transitions. */
  pointer-events: none;
}

/* Falling pieces accelerate like under gravity and land with a squash (below). */
.piece--fall {
  transition-timing-function: cubic-bezier(0.45, 0, 0.85, 0.55);
}

.piece__land {
  width: 100%;
  height: 100%;
  transform-origin: 50% 92%;
}

.piece__land--go {
  animation: land-squash 0.32s ease-out both;
}

/* New pieces below an obstacle cannot fall in from above: they grow in their cell. */
.piece__land--appear {
  animation: piece-appear 0.3s var(--ease-out) both;
}

.piece__inner {
  width: 100%;
  height: 100%;
  transition:
    transform var(--dur-med) var(--ease-out),
    opacity var(--dur-med) var(--ease-out),
    filter var(--dur-fast);
}

.piece--selected .piece__inner {
  transform: scale(1.14);
  animation: selected-wiggle 0.6s ease-in-out infinite;
  filter: drop-shadow(0 0 4px var(--color-accent)) drop-shadow(0 2px 4px rgb(0 0 0 / 25%));
}

.piece--hint .piece__inner {
  animation: hint-pulse 1.1s ease-in-out infinite;
}

.piece--clearing .piece__inner {
  animation: piece-pop var(--clear-ms, 260ms) var(--ease-out) forwards;
}

.piece--firing .piece__inner {
  filter: brightness(1.5) drop-shadow(0 0 6px #fff);
}

/* --- Effects ------------------------------------------------------------------- */

.fx {
  position: absolute;
  z-index: 3;
  width: calc(100% / var(--w));
  height: calc(100% / var(--h));
  pointer-events: none;
  transform: translate(-50%, -50%);
}

.fx--line-h,
.fx--line-v {
  z-index: 4;
}

.fx__beam {
  position: absolute;
  top: 50%;
  left: 50%;
  border-radius: 999px;
  background: linear-gradient(90deg, transparent, #fff 20%, #fff8c4 50%, #fff 80%, transparent);
  box-shadow:
    0 0 10px 3px rgb(255 220 120 / 80%),
    0 0 24px 6px rgb(255 140 0 / 45%);
}

.fx--line-h .fx__beam {
  width: calc(var(--w) * 100%);
  height: 34%;
  animation: fx-beam-h 0.5s var(--ease-out) forwards;
}

.fx--line-v .fx__beam {
  width: 34%;
  height: calc(var(--h) * 100%);
  background: linear-gradient(180deg, transparent, #fff 20%, #fff8c4 50%, #fff 80%, transparent);
  animation: fx-beam-v 0.5s var(--ease-out) forwards;
}

.fx--burst,
.fx--prism,
.fx--hive {
  z-index: 4;
}

.fx--hive .fx__wave {
  background: radial-gradient(circle, rgb(255 248 200 / 95%) 0 20%, rgb(255 190 30 / 85%) 42%, rgb(230 140 0 / 0%) 70%);
}

.fx__wave {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 300%;
  height: 300%;
  border-radius: 50%;
  background: radial-gradient(circle, rgb(255 255 255 / 95%) 0 20%, rgb(255 190 60 / 80%) 40%, rgb(255 80 0 / 0%) 70%);
  animation: fx-wave 0.5s var(--ease-out) forwards;
}

.fx--prism .fx__wave {
  width: 900%;
  height: 900%;
  background: conic-gradient(#f0213f, #ff8a00, #ffd21a, #22b34c, #2f7dff, #9b40f2, #f0213f);
  mask: radial-gradient(circle, transparent 30%, #000 32%, #000 40%, transparent 42%);
  animation: fx-prism 0.6s var(--ease-out) forwards;
}

@keyframes piece-pop {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  35% {
    transform: scale(1.3) rotate(-6deg);
    opacity: 1;
  }
  100% {
    transform: scale(0.1) rotate(20deg);
    opacity: 0;
  }
}

@keyframes fx-beam-h {
  from {
    transform: translate(-50%, -50%) scaleX(0.05);
    opacity: 1;
  }
  40% {
    opacity: 1;
  }
  to {
    transform: translate(-50%, -50%) scaleX(1) scaleY(0.4);
    opacity: 0;
  }
}

@keyframes fx-beam-v {
  from {
    transform: translate(-50%, -50%) scaleY(0.05);
    opacity: 1;
  }
  40% {
    opacity: 1;
  }
  to {
    transform: translate(-50%, -50%) scaleY(1) scaleX(0.4);
    opacity: 0;
  }
}

@keyframes fx-wave {
  from {
    transform: translate(-50%, -50%) scale(0.2);
    opacity: 1;
  }
  to {
    transform: translate(-50%, -50%) scale(1);
    opacity: 0;
  }
}

@keyframes fx-prism {
  from {
    transform: translate(-50%, -50%) scale(0.1) rotate(0deg);
    opacity: 1;
  }
  to {
    transform: translate(-50%, -50%) scale(1) rotate(120deg);
    opacity: 0;
  }
}

@keyframes piece-appear {
  0% {
    transform: scale(0.1);
    opacity: 0;
  }
  60% {
    transform: scale(1.12);
    opacity: 1;
  }
  100% {
    transform: none;
  }
}

@keyframes land-squash {
  0% {
    transform: none;
  }
  25% {
    transform: scale(1.16, 0.8);
  }
  55% {
    transform: scale(0.94, 1.08) translateY(-4%);
  }
  80% {
    transform: scale(1.03, 0.97);
  }
  100% {
    transform: none;
  }
}

@keyframes hint-pulse {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.18);
  }
}

@keyframes selected-wiggle {
  0%,
  100% {
    transform: scale(1.14) rotate(0deg);
  }
  25% {
    transform: scale(1.14) rotate(-5deg);
  }
  75% {
    transform: scale(1.14) rotate(5deg);
  }
}

:root[data-motion='reduced'] .piece--hint .piece__inner {
  animation: none;
  filter: drop-shadow(0 0 5px var(--color-accent));
}

:root[data-motion='reduced'] .piece--selected .piece__inner {
  animation: none;
}

/* Lost: every piece hops, then falls out of the board (bottom rows first). */
/* Lost: the board cuts the tumbling pieces off at its edge. */
.board--collapse {
  overflow: hidden;
}

.board--collapse .piece__inner {
  animation: collapse-fall 0.8s cubic-bezier(0.5, 0, 0.9, 0.5) var(--delay) forwards;
}

.board--collapse .cell-layer {
  transition: opacity 0.6s;
  opacity: 0.3;
}

@keyframes collapse-fall {
  0% {
    transform: none;
  }
  18% {
    transform: translateY(-14%) rotate(calc(var(--spin) * -0.2));
  }
  100% {
    transform: translateY(calc(var(--drop) * 100% + 60%)) rotate(var(--spin));
    opacity: 0.6;
  }
}

:root[data-motion='reduced'] .piece__land--go,
:root[data-motion='reduced'] .piece__land--appear {
  animation: none;
}

/* Reduced motion: matched pieces fade (no pop) before they are removed. */
:root[data-motion='reduced'] .piece--clearing .piece__inner {
  animation: none;
  opacity: 0.3;
}

:root[data-motion='reduced'] .fx {
  display: none;
}
</style>
