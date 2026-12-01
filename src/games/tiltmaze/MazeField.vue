<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

import { t } from '@/core/i18n'
import { rotate, screenAngle, type Tilt } from '@/core/tilt'
import { createTouchGuard } from '@/core/touchGuard'
import type { Maze } from './logic/types'
import { aspectOf, drawBox, drawFrame, STICK_PX, type BoardView } from './render'

/**
 * The board: always portrait, as large as the space allows – the HUD above it, or beside it
 * where that leaves a larger board (a wide window). On a phone whose screen turned to landscape
 * (no orientation lock: browser tabs, iOS) the board **and its HUD** are turned back by the
 * screen's angle, so they stay upright on the phone held upright; `rotation` tells the play
 * view, which maps the tilt through it.
 *
 * Input: pressing on the board emits `tap` (start / continue); dragging is the touch stick
 * (`stick` with a tilt in board coordinates, `null` when let go). A second finger is never
 * input: it emits `multitouch` (the play view pauses).
 */
const props = defineProps<{ maze: Maze; seed: number; theme: 'light' | 'dark'; stickEnabled: boolean }>()
const emit = defineEmits<{ tap: []; stick: [tilt: Tilt | null]; multitouch: []; rotation: [deg: Rotation] }>()

/** Height of the HUD strip above the board, and width of the HUD column beside it (CSS px). */
const HUD = 46
const HUD_SIDE = 104
/** Only phones turn the board back: on a tablet a portrait board fits a landscape screen. */
const PHONE_MAX = 600

const coarsePointer = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches

const wrap = ref<HTMLElement | null>(null)
const board = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const size = ref({ width: 0, height: 0 })
const rotation = ref<Rotation>(0)
/** The HUD as a column beside the board (instead of a strip above it). */
const hudSide = ref(false)

let ctx: CanvasRenderingContext2D | null = null
let box: HTMLCanvasElement | null = null
let observer: ResizeObserver | null = null
let lastView: DrawView | null = null
let dpr = 1

type DrawView = Omit<BoardView, 'width' | 'height' | 'dpr' | 'theme' | 'maze' | 'seed' | 'stick'>

const contentStyle = computed(() => ({
  width: `${size.value.width + (hudSide.value ? HUD_SIDE : 0)}px`,
  height: `${size.value.height + (hudSide.value ? 0 : HUD)}px`,
  transform: rotation.value ? `rotate(${rotation.value}deg)` : undefined,
}))

/** How far the board is turned on a phone whose screen is landscape (see above). */
function turnOf(cw: number, ch: number): Rotation {
  if (!coarsePointer || cw <= ch * 1.05) return 0
  if (Math.min(globalThis.innerWidth || cw, globalThis.innerHeight || ch) >= PHONE_MAX) return 0
  const angle = screenAngle()
  return angle === 90 ? 270 : angle === 270 ? 90 : 0
}

function layout(): void {
  const el = wrap.value
  if (!el) return
  const cw = el.clientWidth
  const ch = el.clientHeight
  if (cw <= 0 || ch <= 0) return
  const turned = turnOf(cw, ch)
  if (turned !== rotation.value) {
    rotation.value = turned
    emit('rotation', turned)
  }
  const aw = turned ? ch : cw
  const ah = turned ? cw : ch
  const aspect = aspectOf(props.maze)
  const fit = (w: number, h: number) => Math.max(1, Math.floor(Math.min(w, h * aspect)))
  const above = fit(aw, ah - HUD)
  const beside = fit(aw - HUD_SIDE, ah)
  hudSide.value = beside > above
  const width = hudSide.value ? beside : above
  size.value = { width, height: Math.floor(width / aspect) }
  const c = canvas.value
  if (!c) return
  dpr = Math.min(2, globalThis.devicePixelRatio || 1)
  c.width = Math.max(1, Math.round(size.value.width * dpr))
  c.height = Math.max(1, Math.round(size.value.height * dpr))
  ctx = typeof c.getContext === 'function' ? c.getContext('2d') : null
  ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
  renderBox()
  if (lastView) draw(lastView)
}

/** The unchanging box, drawn once per maze, size and theme. */
function renderBox(): void {
  box = null
  if (!ctx || typeof document === 'undefined') return
  const off = document.createElement('canvas')
  off.width = Math.max(1, Math.round(size.value.width * dpr))
  off.height = Math.max(1, Math.round(size.value.height * dpr))
  const octx = off.getContext('2d')
  if (!octx) return
  octx.setTransform(dpr, 0, 0, dpr, 0, 0)
  drawBox(octx, { maze: props.maze, seed: props.seed, width: size.value.width, height: size.value.height, theme: props.theme })
  box = off
}

let boxKey = ''

/** Draws a frame. */
function draw(view: DrawView): void {
  lastView = view
  if (!ctx || size.value.width === 0) return
  const key = `${props.seed}:${props.maze.difficulty}:${props.theme}`
  if (key !== boxKey) {
    boxKey = key
    renderBox()
  }
  drawFrame(ctx, box, {
    ...view,
    maze: props.maze,
    seed: props.seed,
    width: size.value.width,
    height: size.value.height,
    dpr,
    theme: props.theme,
    stick: stick.value,
  })
}

// --- Input -----------------------------------------------------------------------------

const touches = createTouchGuard()
let pointerId: number | null = null
let downAt = { x: 0, y: 0 }
const stick = ref<{ x: number; y: number; dx: number; dy: number } | null>(null)

/** A screen offset as an offset on the (maybe turned) board. */
const toBoard = (dx: number, dy: number) => rotate({ x: dx, y: dy }, -rotation.value)

function onPointerDown(event: PointerEvent): void {
  if (!touches.down(event)) {
    release()
    emit('multitouch')
    return
  }
  if (event.pointerType === 'mouse' && event.button !== 0) return
  event.preventDefault()
  emit('tap')
  if (!props.stickEnabled) return
  const rect = board.value?.getBoundingClientRect()
  if (!rect) return
  pointerId = event.pointerId
  downAt = { x: event.clientX, y: event.clientY }
  // Where the finger is on the board (board px, unturned): from the board's centre.
  const local = toBoard(event.clientX - (rect.left + rect.width / 2), event.clientY - (rect.top + rect.height / 2))
  stick.value = { x: size.value.width / 2 + local.x, y: size.value.height / 2 + local.y, dx: 0, dy: 0 }
  window.addEventListener('pointermove', onPointerMove)
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
}

function onPointerMove(event: PointerEvent): void {
  if (event.pointerId !== pointerId || !stick.value) return
  const d = toBoard(event.clientX - downAt.x, event.clientY - downAt.y)
  const m = Math.hypot(d.x, d.y)
  const k = m > STICK_PX ? STICK_PX / m : 1
  stick.value = { ...stick.value, dx: d.x * k, dy: d.y * k }
  emit('stick', { x: (d.x * k) / STICK_PX, y: (d.y * k) / STICK_PX })
}

function onPointerUp(event: PointerEvent): void {
  touches.up(event)
  if (event.pointerId === pointerId) release()
}

function release(): void {
  if (pointerId === null) return
  pointerId = null
  stick.value = null
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)
  emit('stick', null)
}

onMounted(() => {
  if (typeof ResizeObserver === 'function' && wrap.value) {
    observer = new ResizeObserver(layout)
    observer.observe(wrap.value)
  }
  window.addEventListener('resize', layout)
  layout()
})

onBeforeUnmount(() => {
  observer?.disconnect()
  window.removeEventListener('resize', layout)
  release()
})

defineExpose({ draw, rotation })
</script>

<script lang="ts">
/** A clockwise CSS turn of the board and its HUD (0: upright). */
export type Rotation = 0 | 90 | 270
</script>

<template>
  <div ref="wrap" class="maze-field-wrap">
    <div class="maze-field" :class="{ 'maze-field--side': hudSide }" :style="contentStyle">
      <div class="maze-field__hud"><slot name="hud" :side="hudSide" /></div>
      <div
        ref="board"
        class="maze-field__board no-select"
        :style="{ width: `${size.width}px`, height: `${size.height}px` }"
        role="img"
        :aria-label="t('tiltmaze.play.board')"
        @pointerdown="onPointerDown"
        @contextmenu.prevent
      >
        <canvas ref="canvas" class="maze-field__canvas" />
        <slot />
      </div>
    </div>
  </div>
</template>

<style scoped>
.maze-field-wrap {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 0;
  overflow: hidden;
}

.maze-field {
  display: flex;
  flex: none;
  flex-direction: column;
  transform-origin: center;
}

.maze-field__hud {
  display: flex;
  align-items: center;
  height: 46px;
  flex: none;
}

/* A wide window: the HUD as a column to the left of the board. */
.maze-field--side {
  flex-direction: row;
}

.maze-field--side .maze-field__hud {
  align-items: flex-start;
  width: 104px;
  height: auto;
}

.maze-field__board {
  position: relative;
  flex: none;
  border-radius: 14px;
  box-shadow:
    0 2px 0 rgb(255 255 255 / 25%) inset,
    0 14px 28px rgb(40 20 0 / 35%),
    0 2px 6px rgb(40 20 0 / 30%);
  cursor: pointer;
  touch-action: none;
}

.maze-field__canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  border-radius: 14px;
}
</style>
