<script setup lang="ts">
import { computed, onMounted, ref, useId, watch } from 'vue'

import { t } from '@/core/i18n'
import { useSwipe } from '@/core/input'
import { motionEnabled } from '@/core/theme'
import type { Direction } from './logic/types'

/**
 * The board: a checkered field, stones, the fruit and the snake as one rounded path through
 * its segments. Between two steps the head and the tail end glide along that path
 * (`setProgress`, called by the play view every frame); with reduced motion the snake moves
 * cell by cell.
 *
 * Per frame nothing reactive changes: the path through the body is built once per step, and
 * a frame only writes the two gliding ends into the path and moves the heads (DOM attributes),
 * so neither this board nor the play view re-renders at the frame rate.
 *
 * Input: a swipe turns as soon as it is long enough (not on lift), and keeps turning when
 * the finger changes direction; a tap without a swipe emits `tap` (start / continue).
 */
const props = defineProps<{
  size: number
  /** Cells, head first. */
  body: readonly number[]
  /** The tail cell given up by the last step (`null` after growing). */
  leftTail: number | null
  direction: Direction
  food: number
  stones: readonly number[]
  /** Open mode: the snake passes through the border. */
  wrap: boolean
  dead: boolean
}>()

const emit = defineEmits<{ turn: [direction: Direction]; tap: []; multitouch: [] }>()

const patternId = `snake-grid-${useId()}`

type Point = [number, number]

const centre = (cell: number): Point => [(cell % props.size) + 0.5, Math.floor(cell / props.size) + 0.5]

/** One step from cell `a` to its neighbour `b` as a vector – across the border too (open mode). */
function stepVector(a: number, b: number): Point {
  const size = props.size
  let dx = (b % size) - (a % size)
  let dy = Math.floor(b / size) - Math.floor(a / size)
  if (dx > 1) dx -= size
  if (dx < -1) dx += size
  if (dy > 1) dy -= size
  if (dy < -1) dy += size
  return [dx, dy]
}

const fmt = (value: number): string => value.toFixed(3)

/**
 * The snake of the current step as one continuous line in "unrolled" board coordinates (a
 * snake passing through the border simply continues beyond the edge): the head, the vector
 * the head glides along (from the cell behind it), the points of the body behind the head and
 * – while the tail end glides out of the cell it gave up – the vector of the tail end.
 */
const shape = computed(() => {
  const body = props.body
  const head = centre(body[0]!)
  const headStep: Point = body.length > 1 ? stepVector(body[1]!, body[0]!) : [0, 0]
  const points: Point[] = []
  let [x, y] = head
  for (let i = 1; i < body.length; i++) {
    const [dx, dy] = stepVector(body[i]!, body[i - 1]!)
    x -= dx
    y -= dy
    points.push([x, y])
  }
  const tailStep: Point | null = props.leftTail !== null ? stepVector(props.leftTail, body[body.length - 1]!) : null
  const tail: Point = [x, y]
  return { head, headStep, points, tail, tailStep }
})

/**
 * Where the line is drawn: on the board, and – where it runs over an edge – once more shifted
 * by the board size, so the part beyond the edge appears on the other side (the SVG clips the
 * rest). Decided once per step for the whole glide (both ends at either end of their way).
 */
const copies = computed<Point[]>(() => {
  const size = props.size
  const { head, headStep, points, tail, tailStep } = shape.value
  const all: Point[] = [head, [head[0] - headStep[0], head[1] - headStep[1]], ...points]
  if (tailStep) all.push([tail[0] - tailStep[0], tail[1] - tailStep[1]])
  const xs = all.map((point) => point[0])
  const ys = all.map((point) => point[1])
  const [minX, maxX, minY, maxY] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const result: Point[] = []
  for (const ox of [-size, 0, size]) {
    for (const oy of [-size, 0, size]) {
      // The line is 0.8 wide: a copy within half a cell of the board can show.
      const margin = 0.5
      if (maxX + ox > -margin && minX + ox < size + margin && maxY + oy > -margin && minY + oy < size + margin) {
        result.push([ox, oy])
      }
    }
  }
  return result
})

/** The body behind the head of every copy as path segments (`L x y …`), once per step. */
const middles = computed(() =>
  copies.value.map(([ox, oy]) => shape.value.points.map(([x, y]) => `L${fmt(x + ox)} ${fmt(y + oy)}`).join('')),
)

/**
 * Heads that can show during this step – two while the head passes through the border – at
 * their place in the cell (the glide moves them all by the same vector, see `paint`).
 */
const heads = computed(() => {
  const { head, headStep } = shape.value
  const forward: Record<Direction, Point> = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }
  const [fx, fy] = forward[props.direction]
  const side: Point = [-fy, fx]
  const near = (x: number, y: number) => x > -0.5 && x < props.size + 0.5 && y > -0.5 && y < props.size + 0.5
  return copies.value
    .map(([ox, oy]): Point => [head[0] + ox, head[1] + oy])
    .filter(([x, y]) => near(x, y) || near(x - headStep[0], y - headStep[1]))
    .map(([x, y]) => ({
      x,
      y,
      // Eyes look the way the snake moves.
      eyes: [1, -1].map((s) => ({
        x: x + fx * 0.12 + side[0] * 0.2 * s,
        y: y + fy * 0.12 + side[1] * 0.2 * s,
        px: x + fx * 0.18 + side[0] * 0.2 * s,
        py: y + fy * 0.18 + side[1] * 0.2 * s,
      })),
    }))
})

const foodPoint = computed(() => (props.food >= 0 ? centre(props.food) : null))
const stonePoints = computed(() => props.stones.map(centre))

// --- Drawing the glide --------------------------------------------------------------

const bodyPath = ref<SVGPathElement | null>(null)
const stripePath = ref<SVGPathElement | null>(null)
const headGroup = ref<SVGGElement | null>(null)

/** 0…1 between the last step and the next (1 at rest); not reactive. */
let progress = 1

/** Writes the line and the head offset for the current progress into the DOM. */
function paint(): void {
  const f = motionEnabled.value ? progress : 1
  const { head, headStep, tail, tailStep } = shape.value
  const back = 1 - f
  const hx = head[0] - headStep[0] * back
  const hy = head[1] - headStep[1] * back
  const tailEnd = tailStep && f < 1 ? ([tail[0] - tailStep[0] * back, tail[1] - tailStep[1] * back] as Point) : null
  const middle = middles.value
  let d = ''
  copies.value.forEach(([ox, oy], i) => {
    d += `M${fmt(hx + ox)} ${fmt(hy + oy)}${middle[i]}`
    if (tailEnd) d += `L${fmt(tailEnd[0] + ox)} ${fmt(tailEnd[1] + oy)}`
  })
  bodyPath.value?.setAttribute('d', d)
  stripePath.value?.setAttribute('d', d)
  headGroup.value?.setAttribute('transform', `translate(${fmt(-headStep[0] * back)} ${fmt(-headStep[1] * back)})`)
}

/** Moves the head and the tail end to `value` (0…1) of their way to the next cell. */
function setProgress(value: number): void {
  progress = value
  paint()
}

// A new step (or board) is drawn after the render that brought it.
watch([shape, copies], paint, { flush: 'post' })
watch(motionEnabled, paint)
onMounted(paint)

defineExpose({ setProgress })

// --- Swipe and tap ------------------------------------------------------------------

const { onPointerDown } = useSwipe({
  threshold: 18,
  // While the finger moves, one axis must clearly dominate (a curved thumb starts diagonally).
  dominance: 1.4,
  onSwipe: (direction) => emit('turn', direction),
  onTap: () => emit('tap'),
  // A second finger (pinch to zoom) never turns the snake: it pauses the game.
  onMultitouch: () => emit('multitouch'),
})
</script>

<template>
  <div
    class="snake-board no-select"
    :class="{ 'snake-board--wrap': wrap, 'snake-board--dead': dead }"
    @pointerdown="onPointerDown"
    @contextmenu.prevent
  >
    <svg :viewBox="`0 0 ${size} ${size}`" role="img" :aria-label="t('snake.play.board')">
      <defs>
        <pattern :id="patternId" width="2" height="2" patternUnits="userSpaceOnUse">
          <rect width="1" height="1" class="grid-cell" />
          <rect x="1" y="1" width="1" height="1" class="grid-cell" />
        </pattern>
      </defs>
      <rect :width="size" :height="size" class="field" />
      <rect :width="size" :height="size" :fill="`url(#${patternId})`" />

      <rect
        v-for="([x, y], i) in stonePoints"
        :key="`s${i}`"
        class="stone"
        :x="x - 0.45"
        :y="y - 0.45"
        width="0.9"
        height="0.9"
        rx="0.22"
      />

      <g v-if="foodPoint" :key="food" class="food" :transform="`translate(${foodPoint[0]} ${foodPoint[1]})`">
        <g class="food__inner">
          <path class="food__leaf" d="M0.02 -0.3 C0.1 -0.48 0.3 -0.5 0.36 -0.42 C0.28 -0.3 0.12 -0.28 0.02 -0.3 Z" />
          <circle class="food__fruit" r="0.33" cy="0.04" />
          <circle class="food__shine" r="0.08" cx="-0.12" cy="-0.08" />
        </g>
      </g>

      <g class="snake">
        <path ref="bodyPath" class="snake__body" />
        <path ref="stripePath" class="snake__stripe" />
        <g ref="headGroup">
          <g v-for="(head, h) in heads" :key="h">
            <circle class="snake__head" :cx="head.x" :cy="head.y" r="0.47" />
            <g v-for="(eye, i) in head.eyes" :key="i">
              <circle class="snake__eye" :cx="eye.x" :cy="eye.y" r="0.13" />
              <circle class="snake__pupil" :cx="eye.px" :cy="eye.py" r="0.065" />
            </g>
          </g>
        </g>
      </g>

      <rect class="border" x="0.04" y="0.04" :width="size - 0.08" :height="size - 0.08" />
    </svg>
  </div>
</template>

<style scoped>
.snake-board {
  --snake: var(--game-snake);
  --fruit: #d83a2f;
  --leaf: #3f8f2f;

  width: 100%;
  aspect-ratio: 1;
  /* Two-finger zoom stays possible (low vision); one finger never scrolls the page. */
  touch-action: pinch-zoom;
  box-shadow: var(--shadow-sm);
  cursor: pointer;
}

:root[data-theme='dark'] .snake-board {
  --fruit: #ff6b5e;
  --leaf: #7ccf5c;
}

svg {
  display: block;
  /* The snake passing through the border is drawn beyond the edge: cut it off there. */
  overflow: hidden;
  width: 100%;
  height: 100%;
}

.field {
  fill: var(--color-surface);
}

.grid-cell {
  fill: color-mix(in srgb, var(--snake) 7%, transparent);
}

.stone {
  fill: color-mix(in srgb, var(--color-text) 55%, var(--color-surface));
  stroke: color-mix(in srgb, var(--color-text) 75%, var(--color-surface));
  stroke-width: 0.06;
}

.border {
  fill: none;
  stroke: color-mix(in srgb, var(--snake) 70%, var(--color-text));
  stroke-width: 0.08;
}

/* Open mode: the border is a dashed line – the snake passes through it. */
.snake-board--wrap .border {
  stroke-dasharray: 0.35 0.25;
  stroke-opacity: 0.6;
}

.food__fruit {
  fill: var(--fruit);
}

.food__leaf {
  fill: var(--leaf);
}

.food__shine {
  fill: #fff;
  opacity: 0.7;
}

.snake__body {
  fill: none;
  stroke: var(--snake);
  stroke-width: 0.8;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* A lighter back stripe: the body reads as one band even where it touches itself. */
.snake__stripe {
  fill: none;
  stroke: color-mix(in srgb, var(--snake) 55%, #fff);
  stroke-width: 0.22;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: 0.55;
}

.snake__head {
  fill: color-mix(in srgb, var(--snake) 82%, var(--color-text));
}

.snake__eye {
  fill: #fff;
}

.snake__pupil {
  fill: #15141b;
}

/* Motion: fruit grows in; the snake blinks twice when it dies (2 flashes, < 3 per second). */
:root[data-motion='full'] .food__inner {
  animation: food-in var(--dur-med) ease-out both;
}

:root[data-motion='full'] .snake-board--dead .snake {
  animation: snake-blink 0.4s ease-in-out 2;
}

@keyframes food-in {
  from {
    transform: scale(0.2);
    opacity: 0;
  }
}

@keyframes snake-blink {
  50% {
    opacity: 0.25;
  }
}
</style>
