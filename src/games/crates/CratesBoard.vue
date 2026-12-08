<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useId } from 'vue'

import { t } from '@/core/i18n'
import { swipeDirection } from '@/core/input'
import { describeCell, readerRows } from './cells'
import type { Dir, Position, Room } from './logic/types'

/**
 * The mine room (plan 29, §7): rock with timber props, an earth floor, loading platforms with
 * a lantern each, iron-banded ore crates and the miner with a helmet lamp. All cues belong to
 * the mine – a crate at home lights its lantern, a stuck crate is wedged and darker, a hint
 * shows footprints in the dust and the lamp's light on the crate.
 *
 * Input: a swipe is one step (keep the finger down to keep walking), a tap names a cell.
 */
const props = withDefaults(
  defineProps<{
    room: Room
    position: Position
    facing: Dir
    /** Duration of one step of the walking animation (0 = no animation). */
    stepMs: number
    /** Cells of crates that are stuck for good (shown only if the setting is on). */
    stuck?: readonly number[]
    /** A hint: the walk (cells) and the crate to push in which direction. */
    hint?: { walk: readonly number[]; crate: number; dir: Dir } | null
    /** The crate chosen by a tap (waits for a target). */
    selected?: number | null
    /** Bumped when a move is blocked (the miner shakes). */
    bump?: number
    won?: boolean
    disabled?: boolean
    /** Tutorial: cells the coach points at. */
    mark?: readonly number[]
  }>(),
  { stuck: () => [], hint: null, selected: null, bump: 0, won: false, disabled: false, mark: () => [] },
)

const emit = defineEmits<{ step: [dir: Dir]; tap: [cell: number] }>()

const S = 100
const uid = useId()
const id = (name: string) => `${uid}-${name}`

const width = computed(() => props.room.cols * S)
const height = computed(() => props.room.rows * S)
const x = (cell: number) => (cell % props.room.cols) * S
const y = (cell: number) => Math.floor(cell / props.room.cols) * S

/** A small hash of a cell, for the scattered decoration (stable per room). */
const hash = (cell: number, salt = 0) => {
  let h = (cell + 1) * 2654435761 + salt * 40503
  h ^= h >>> 13
  h = Math.imul(h, 0x5bd1e995)
  return ((h ^ (h >>> 15)) >>> 0) / 4294967296
}

const floorCells = computed(() => props.room.walls.flatMap((w, cell) => (w ? [] : [cell])))

/** Rock cells next to the floor (also diagonally); rock further away stays background. */
const rockCells = computed(() => {
  const { cols, rows, walls } = props.room
  const out: number[] = []
  for (let cell = 0; cell < walls.length; cell++) {
    if (!walls[cell]) continue
    const cx = cell % cols
    const cy = Math.floor(cell / cols)
    let near = false
    for (let dy = -1; dy <= 1 && !near; dy++) {
      for (let dx = -1; dx <= 1 && !near; dx++) {
        const nx = cx + dx
        const ny = cy + dy
        near = nx >= 0 && ny >= 0 && nx < cols && ny < rows && walls[ny * cols + nx] === 0
      }
    }
    if (near) out.push(cell)
  }
  return out
})

/** Timber props: upright beams on some rock cells right beside the floor (left or right). */
const timberCells = computed(() =>
  rockCells.value.filter((cell) => {
    const { walls } = props.room
    const side = walls[cell - 1] === 0 || walls[cell + 1] === 0
    return side && hash(cell, 7) < 0.28
  }),
)

const pebbles = computed(() =>
  floorCells.value.flatMap((cell) =>
    [0, 1, 2]
      .filter((k) => hash(cell, k) < 0.45)
      .map((k) => ({ cx: x(cell) + 14 + hash(cell, k + 10) * 72, cy: y(cell) + 14 + hash(cell, k + 20) * 72, r: 2.5 + hash(cell, k + 30) * 3 })),
  ),
)

/**
 * The exit of a *Way out* room: a tunnel mouth in the outer ring, turned so that the daylight
 * comes from outside the room (its angle points outwards).
 */
const exitView = computed(() => {
  const { exit, cols, rows } = props.room
  if (exit === undefined) return null
  const col = exit % cols
  const row = Math.floor(exit / cols)
  let angle = 0
  if (col === 0) angle = 180
  else if (row === 0) angle = 270
  else if (row === rows - 1) angle = 90
  return { cx: x(exit) + S / 2, cy: y(exit) + S / 2, angle }
})

const crateSet = computed(() => new Set(props.position.crates))
const targetSet = computed(() => new Set(props.room.targets))
const stuckSet = computed(() => new Set(props.stuck))
const lit = (target: number) => crateSet.value.has(target)

/** Rotation of the lamp's light cone and the direction of the eyes. */
const FACING_ANGLE: Record<Dir, number> = { r: 0, d: 90, l: 180, u: 270 }
const EYE: Record<Dir, readonly [number, number]> = { r: [4, 0], d: [0, 4], l: [-4, 0], u: [0, -3] }

const footprints = computed(() => {
  const walk = props.hint?.walk ?? []
  return walk.map((cell, i) => {
    const prev = i === 0 ? props.position.player : walk[i - 1]!
    const angle = Math.atan2(y(cell) - y(prev), x(cell) - x(prev)) * (180 / Math.PI)
    return { cell, angle }
  })
})

const style = computed(() => ({ '--step-ms': `${props.stepMs}ms` }))

// --- Input ---------------------------------------------------------------------------------

const svg = ref<SVGSVGElement | null>(null)
let start: { x: number; y: number; id: number } | null = null
let swiped = false
let repeat: ReturnType<typeof setTimeout> | undefined

const SWIPE_PX = 24
const REPEAT_FIRST_MS = 320
const REPEAT_MS = 150

function stopRepeat(): void {
  clearTimeout(repeat)
  repeat = undefined
}

function cellAt(clientX: number, clientY: number): number {
  const box = svg.value!.getBoundingClientRect()
  const scale = Math.min(box.width / width.value, box.height / height.value)
  const ox = (box.width - width.value * scale) / 2
  const oy = (box.height - height.value * scale) / 2
  const col = Math.floor((clientX - box.left - ox) / scale / S)
  const row = Math.floor((clientY - box.top - oy) / scale / S)
  if (col < 0 || row < 0 || col >= props.room.cols || row >= props.room.rows) return -1
  return row * props.room.cols + col
}

const DIR_OF = { left: 'l', up: 'u', right: 'r', down: 'd' } as const

function onDown(event: PointerEvent): void {
  if (props.disabled || !event.isPrimary) return
  start = { x: event.clientX, y: event.clientY, id: event.pointerId }
  swiped = false
  svg.value?.setPointerCapture?.(event.pointerId)
}

function onMove(event: PointerEvent): void {
  if (!start || event.pointerId !== start.id) return
  const direction = swipeDirection(event.clientX - start.x, event.clientY - start.y, SWIPE_PX, 1.2)
  if (!direction) return
  const dir = DIR_OF[direction]
  // A swipe: one step now; the finger can move on for another step, or stay down to keep walking.
  swiped = true
  start = { ...start, x: event.clientX, y: event.clientY }
  stopRepeat()
  emit('step', dir)
  const again = (delay: number) => {
    repeat = setTimeout(() => {
      emit('step', dir)
      again(REPEAT_MS)
    }, delay)
  }
  again(REPEAT_FIRST_MS)
}

function onUp(event: PointerEvent): void {
  if (!start || event.pointerId !== start.id) return
  stopRepeat()
  if (!swiped && event.type === 'pointerup') {
    const cell = cellAt(event.clientX, event.clientY)
    if (cell >= 0) emit('tap', cell)
  }
  start = null
}

onBeforeUnmount(stopRepeat)

// --- Screen reader view ----------------------------------------------------------------------

const cellLabel = (cell: number): string => describeCell(props.room, props.position, stuckSet.value, cell)

/** Rows of the room without the outer ring of rock. */
const srRows = computed(() => readerRows(props.room))
</script>

<template>
  <div
    class="crates-board"
    :class="{ 'crates-board--won': won, 'crates-board--disabled': disabled }"
    :style="style"
  >
    <svg
      ref="svg"
      class="crates-board__svg"
      :viewBox="`0 0 ${width} ${height}`"
      :width="width"
      :height="height"
      aria-hidden="true"
      @pointerdown="onDown"
      @pointermove="onMove"
      @pointerup="onUp"
      @pointercancel="onUp"
      @lostpointercapture="onUp"
    >
      <defs>
        <radialGradient :id="id('rock')" cx=".35" cy=".3" r=".9">
          <stop offset="0" class="rock-stop-1" />
          <stop offset="1" class="rock-stop-2" />
        </radialGradient>
        <linearGradient :id="id('wood')" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#c98a4b" />
          <stop offset=".55" stop-color="#a86a32" />
          <stop offset="1" stop-color="#7a4a1f" />
        </linearGradient>
        <linearGradient :id="id('plank')" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#d9b27a" />
          <stop offset="1" stop-color="#b78a4f" />
        </linearGradient>
        <radialGradient :id="id('glow')">
          <stop offset="0" stop-color="#ffd76a" stop-opacity=".95" />
          <stop offset=".45" stop-color="#ffb43a" stop-opacity=".45" />
          <stop offset="1" stop-color="#ffb43a" stop-opacity="0" />
        </radialGradient>
        <linearGradient :id="id('cone')" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#fff3c4" stop-opacity=".75" />
          <stop offset="1" stop-color="#fff3c4" stop-opacity="0" />
        </linearGradient>
        <linearGradient :id="id('day')" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#ffe9a8" stop-opacity=".35" />
          <stop offset=".5" stop-color="#fff2c6" stop-opacity=".9" />
          <stop offset="1" stop-color="#fffdf2" />
        </linearGradient>
        <linearGradient :id="id('spill')" x1="1" y1="0" x2="0" y2="0">
          <stop offset="0" stop-color="#fff0b8" stop-opacity=".7" />
          <stop offset="1" stop-color="#fff0b8" stop-opacity="0" />
        </linearGradient>
        <radialGradient :id="id('body')" cx=".36" cy=".3" r=".8">
          <stop offset="0" stop-color="color-mix(in srgb, var(--game-crates) 55%, #fff)" />
          <stop offset=".6" stop-color="var(--game-crates)" />
          <stop offset="1" stop-color="color-mix(in srgb, var(--game-crates) 70%, #000)" />
        </radialGradient>
      </defs>

      <!-- Floor: packed earth with a few pebbles. -->
      <g class="floor">
        <rect v-for="cell in floorCells" :key="cell" :x="x(cell)" :y="y(cell)" :width="S" :height="S" />
        <circle v-for="(p, i) in pebbles" :key="i" class="floor__pebble" :cx="p.cx" :cy="p.cy" :r="p.r" />
      </g>

      <!-- Rock with a lighter rim, and timber props. -->
      <g class="rock">
        <rect
          v-for="cell in rockCells"
          :key="cell"
          :x="x(cell) + 2"
          :y="y(cell) + 2"
          :width="S - 4"
          :height="S - 4"
          rx="18"
          :fill="`url(#${id('rock')})`"
        />
        <path
          v-for="cell in rockCells"
          :key="`c${cell}`"
          class="rock__crack"
          :d="`M${x(cell) + 20 + hash(cell, 3) * 30} ${y(cell) + 25}l${12 + hash(cell, 4) * 14} ${10 + hash(cell, 5) * 12}l-6 ${14 + hash(cell, 6) * 10}`"
        />
      </g>
      <g class="timber">
        <g v-for="cell in timberCells" :key="cell">
          <rect :x="x(cell) + 36" :y="y(cell) + 2" width="28" :height="S - 4" rx="4" />
          <rect class="timber__cap" :x="x(cell) + 26" :y="y(cell) + 4" width="48" height="14" rx="3" />
        </g>
      </g>

      <!-- The way out: a timbered tunnel mouth, daylight falling in, grass outside. -->
      <g
        v-if="exitView"
        class="exit"
        :transform="`translate(${exitView.cx} ${exitView.cy}) rotate(${exitView.angle})`"
      >
        <path class="exit__spill" d="M-44 -40L-190 -70L-190 70L-44 40z" :fill="`url(#${id('spill')})`" />
        <rect x="-50" y="-50" width="100" height="100" :fill="`url(#${id('day')})`" />
        <path class="exit__ground" d="M22 -50q-8 25 0 50t0 50H50V-50z" />
        <path class="exit__grass" d="M30 -38l7 -9M36 -38l2 -10M28 -14l8 -8M34 -14l3 -10M30 10l7 -8M36 10l2 -10M28 34l8 -9M34 34l3 -10" />
        <rect class="exit__post" x="-48" y="-54" width="20" height="20" rx="3" />
        <rect class="exit__post" x="-48" y="34" width="20" height="20" rx="3" />
        <rect class="exit__lintel" x="-46" y="-48" width="16" height="96" rx="3" />
      </g>

      <!-- Loading platforms with a lantern on a post. -->
      <g v-for="target in room.targets" :key="target" class="platform" :class="{ 'platform--lit': lit(target) }">
        <rect class="platform__frame" :x="x(target) + 8" :y="y(target) + 8" width="84" height="84" rx="6" />
        <rect :x="x(target) + 13" :y="y(target) + 13" width="74" height="74" rx="3" :fill="`url(#${id('plank')})`" />
        <path class="platform__gaps" :d="`M${x(target) + 13} ${y(target) + 37.5}h74M${x(target) + 13} ${y(target) + 62.5}h74`" />
        <circle v-if="lit(target)" class="platform__glow" :cx="x(target) + 84" :cy="y(target) + 16" r="44" :fill="`url(#${id('glow')})`" />
        <rect class="platform__post" :x="x(target) + 81" :y="y(target) + 12" width="6" height="26" rx="2" />
        <circle class="platform__lantern" :cx="x(target) + 84" :cy="y(target) + 16" r="8" />
      </g>

      <!-- Hint: footprints in the dust on the way to the crate. -->
      <g v-if="hint" class="steps">
        <g v-for="(f, i) in footprints" :key="i" :transform="`translate(${x(f.cell) + 50} ${y(f.cell) + 50}) rotate(${f.angle})`">
          <ellipse cx="-6" cy="-8" rx="9" ry="5" />
          <ellipse cx="6" cy="8" rx="9" ry="5" />
        </g>
      </g>

      <!-- Crates: they keep their index, so a push slides the same crate on. -->
      <g
        v-for="(crate, k) in position.crates"
        :key="k"
        class="crate"
        :class="{
          'crate--home': targetSet.has(crate),
          'crate--stuck': stuckSet.has(crate),
          'crate--selected': selected === crate,
          [`crate--nudge-${hint?.dir}`]: hint?.crate === crate,
        }"
        :style="{ transform: `translate(${x(crate)}px, ${y(crate)}px)` }"
      >
        <g class="crate__inner">
          <ellipse class="crate__shadow" cx="52" cy="90" rx="38" ry="8" />
          <rect class="crate__body" x="12" y="12" width="76" height="76" rx="7" :fill="`url(#${id('wood')})`" />
          <path class="crate__grain" d="M18 34h64M18 66h64M30 20v8M70 74v8" />
          <rect class="crate__band" x="12" y="26" width="76" height="9" />
          <rect class="crate__band" x="12" y="65" width="76" height="9" />
          <g class="crate__rivets">
            <circle cx="20" cy="30.5" r="2.6" /><circle cx="80" cy="30.5" r="2.6" />
            <circle cx="20" cy="69.5" r="2.6" /><circle cx="80" cy="69.5" r="2.6" />
          </g>
          <rect class="crate__outline" x="12" y="12" width="76" height="76" rx="7" />
          <path class="crate__shine" d="M18 18h30" />
          <g v-if="stuckSet.has(crate)" class="crate__dust">
            <circle cx="26" cy="94" r="3" /><circle cx="40" cy="97" r="2" /><circle cx="70" cy="95" r="2.5" />
          </g>
        </g>
      </g>

      <!-- The miner: helmet with a lamp; the lamp lights the way he faces. -->
      <g
        :key="`m${bump}`"
        class="miner"
        :class="{ 'miner--bump': bump > 0 }"
        :style="{ transform: `translate(${x(position.player)}px, ${y(position.player)}px)` }"
      >
        <g :transform="`translate(50 50) rotate(${FACING_ANGLE[facing]})`">
          <path class="miner__cone" d="M18 -6L78 -30L78 30L18 6z" :fill="`url(#${id('cone')})`" />
        </g>
        <ellipse class="miner__shadow" cx="52" cy="84" rx="26" ry="7" />
        <circle class="miner__body" cx="50" cy="54" r="28" :fill="`url(#${id('body')})`" />
        <path class="miner__helmet" d="M24 46a26 24 0 0 1 52 0z" />
        <rect class="miner__brim" x="20" y="43" width="60" height="7" rx="3.5" />
        <circle class="miner__lamp" :cx="50 + EYE[facing][0] * 2" cy="36" r="6" />
        <g class="miner__eyes" :transform="`translate(${EYE[facing][0]} ${EYE[facing][1]})`">
          <circle cx="41" cy="60" r="4.2" /><circle cx="59" cy="60" r="4.2" />
        </g>
        <ellipse class="miner__shine" cx="38" cy="66" rx="5" ry="3" />
      </g>

      <!-- Tutorial: the coach's marks. -->
      <rect
        v-for="cell in mark"
        :key="`k${cell}`"
        class="mark"
        :x="x(cell) + 5"
        :y="y(cell) + 5"
        :width="S - 10"
        :height="S - 10"
        rx="12"
      />
    </svg>

    <!-- The room for screen readers: one row per line of the room. -->
    <div class="visually-hidden" role="grid" :aria-label="t('crates.play.board', { cols: room.cols - 2, rows: room.rows - 2 })">
      <div v-for="(row, r) in srRows" :key="r" role="row">
        <span v-for="cell in row" :key="cell" role="gridcell">{{ cellLabel(cell) }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.crates-board {
  --earth: #c9a77c;
  --pebble: rgb(96 64 34 / 30%);
  --rock-1: #8f8a83;
  --rock-2: #5f5a54;
  --crack: rgb(40 34 28 / 35%);
  --timber: #8a5a2b;
  --timber-cap: #6e4520;
  --iron: #4a4f57;
  --lantern-off: #6b6f76;
  --ink: #3b2a1a;

  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
}

:root[data-theme='dark'] .crates-board {
  --earth: #5b4733;
  --pebble: rgb(0 0 0 / 35%);
  --rock-1: #4c4844;
  --rock-2: #2a2724;
  --crack: rgb(0 0 0 / 45%);
  --timber: #7a4f26;
  --timber-cap: #5c3a1a;
  --iron: #2c3036;
  --lantern-off: #4a4e55;
  --ink: #1a120b;
}

.crates-board__svg {
  display: block;
  width: 100%;
  height: 100%;
  max-height: 100%;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
}

.crates-board--disabled .crates-board__svg {
  pointer-events: none;
}

.floor rect {
  fill: var(--earth);
}

.floor__pebble {
  fill: var(--pebble);
}

.rock-stop-1 {
  stop-color: var(--rock-1);
}

.rock-stop-2 {
  stop-color: var(--rock-2);
}

.rock rect {
  stroke: var(--crack);
  stroke-width: 2;
}

.rock__crack {
  fill: none;
  stroke: var(--crack);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.timber rect {
  fill: var(--timber);
  stroke: var(--ink);
  stroke-width: 2.5;
}

.timber .timber__cap {
  fill: var(--timber-cap);
}

.exit__ground {
  fill: #b9d98a;
  opacity: 0.8;
}

:root[data-theme='dark'] .exit__ground {
  fill: #6f8f45;
}

.exit__grass {
  fill: none;
  stroke: #6f9a3c;
  stroke-width: 4;
  stroke-linecap: round;
}

.exit__post,
.exit__lintel {
  fill: var(--timber);
  stroke: var(--ink);
  stroke-width: 2.5;
}

.exit__lintel {
  fill: var(--timber-cap);
  opacity: 0.9;
}

.crates-board--won .exit__spill {
  animation: daylight 1.6s ease-in-out infinite alternate;
}

@keyframes daylight {
  to {
    opacity: 0.6;
  }
}

.platform__frame {
  fill: var(--iron);
}

.platform__gaps {
  stroke: rgb(70 45 20 / 45%);
  stroke-width: 2.5;
}

.platform__post {
  fill: var(--iron);
}

.platform__lantern {
  fill: var(--lantern-off);
  stroke: var(--ink);
  stroke-width: 2.5;
  transition: fill 300ms ease;
}

.platform--lit .platform__lantern {
  fill: #ffd34d;
}

.crates-board--won .platform__glow {
  animation: flicker 1.6s ease-in-out infinite alternate;
}

@keyframes flicker {
  from {
    opacity: 0.85;
  }

  to {
    opacity: 1;
    transform: scale(1.06);
  }
}

.platform__glow {
  transform-box: fill-box;
  transform-origin: center;
}

.steps ellipse {
  fill: rgb(70 45 20 / 38%);
}

:root[data-theme='dark'] .steps ellipse {
  fill: rgb(255 230 190 / 22%);
}

.crate,
.miner {
  transition: transform var(--step-ms) linear;
}

.crate__inner {
  transform-origin: 50px 50px;
  transition: transform 220ms ease;
}

.crate__shadow {
  fill: rgb(30 20 10 / 30%);
  transition: transform 220ms ease;
  transform-origin: 52px 90px;
}

.crate__grain {
  fill: none;
  stroke: rgb(70 40 15 / 40%);
  stroke-width: 2;
}

.crate__band {
  fill: var(--iron);
}

.crate__rivets circle {
  fill: #b9bec6;
}

.crate__outline {
  fill: none;
  stroke: var(--ink);
  stroke-width: 3;
}

.crate__shine {
  stroke: rgb(255 255 255 / 55%);
  stroke-width: 3;
  stroke-linecap: round;
}

/* At home the crate sits down on the platform: smaller shadow, a touch smaller. */
.crate--home .crate__inner {
  transform: scale(0.92);
}

.crate--home .crate__shadow {
  transform: scale(0.6);
}

/* Stuck: wedged at an angle, the wood darker, a little rock dust. */
.crate--stuck .crate__inner {
  transform: rotate(7deg);
  filter: brightness(0.7);
}

.crate__dust circle {
  fill: var(--rock-1);
}

.crate--selected .crate__inner {
  transform: translateY(-6px);
}

.crate--selected .crate__shadow {
  transform: scale(0.8);
}

/* Hint: the crate gives a small nudge in the push direction. */
.crate--nudge-r .crate__inner {
  animation: nudge-r 1.2s ease-in-out infinite;
}

.crate--nudge-l .crate__inner {
  animation: nudge-l 1.2s ease-in-out infinite;
}

.crate--nudge-u .crate__inner {
  animation: nudge-u 1.2s ease-in-out infinite;
}

.crate--nudge-d .crate__inner {
  animation: nudge-d 1.2s ease-in-out infinite;
}

@keyframes nudge-r {
  50% {
    transform: translateX(6px);
  }
}

@keyframes nudge-l {
  50% {
    transform: translateX(-6px);
  }
}

@keyframes nudge-u {
  50% {
    transform: translateY(-6px);
  }
}

@keyframes nudge-d {
  50% {
    transform: translateY(6px);
  }
}

.mark {
  fill: none;
  stroke: var(--color-mark);
  stroke-width: 6;
  pointer-events: none;
}

.miner__cone {
  mix-blend-mode: screen;
}

.miner__shadow {
  fill: rgb(30 20 10 / 30%);
}

.miner__body {
  stroke: var(--ink);
  stroke-width: 2.5;
}

.miner__helmet {
  fill: #f2c230;
  stroke: var(--ink);
  stroke-width: 2.5;
}

.miner__brim {
  fill: #d9a514;
  stroke: var(--ink);
  stroke-width: 2;
}

.miner__lamp {
  fill: #fff6c8;
  stroke: var(--ink);
  stroke-width: 2;
}

.miner__eyes circle {
  fill: #1b130c;
}

.miner__shine {
  fill: rgb(255 255 255 / 45%);
}

.miner--bump {
  animation: bump 180ms ease;
}

@keyframes bump {
  30% {
    translate: 4px 0;
  }

  70% {
    translate: -4px 0;
  }
}

:root[data-motion='reduced'] .crate,
:root[data-motion='reduced'] .miner,
:root[data-motion='reduced'] .crate__inner {
  transition: none;
}

:root[data-motion='reduced'] .crate__inner,
:root[data-motion='reduced'] .miner,
:root[data-motion='reduced'] .platform__glow,
:root[data-motion='reduced'] .exit__spill {
  animation: none;
}
</style>
