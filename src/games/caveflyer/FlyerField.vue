<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

import { t } from '@/core/i18n'
import { ParticleLayer, rand } from '@/core/particles'
import { createTouchGuard } from '@/core/touchGuard'
import { drawScene, FIREFLY_AT, scaleOf, type SceneView } from './render'

/**
 * The field: a canvas with the grotto (drawn by the play view through `draw`) and a particle
 * layer on top. It fills the space it gets, up to an aspect of `MAX_ASPECT` (landscape). A wide
 * field shows more of the way ahead; a narrow (portrait) one centres the cave band with rock
 * above and below it (`scaleOf`).
 *
 * Input: pressing anywhere on the field holds (`hold`), lifting the finger lets go
 * (`release`). A second finger is never input: it emits `multitouch` (the play view pauses).
 */
const emit = defineEmits<{ hold: []; release: []; multitouch: [] }>()

const MIN_ASPECT = 0.45
const MAX_ASPECT = 2

const wrap = ref<HTMLElement | null>(null)
const canvas = ref<HTMLCanvasElement | null>(null)
const sparks = ref<HTMLCanvasElement | null>(null)
const size = ref({ width: 0, height: 0 })

let ctx: CanvasRenderingContext2D | null = null
let layer: ParticleLayer | null = null
let observer: ResizeObserver | null = null
let lastView: Omit<SceneView, 'width' | 'height'> | null = null

function layout(): void {
  const el = wrap.value
  if (!el) return
  const cw = el.clientWidth
  const ch = el.clientHeight
  if (cw <= 0 || ch <= 0) return
  let width = cw
  let height = ch
  if (width / height > MAX_ASPECT) width = height * MAX_ASPECT
  if (width / height < MIN_ASPECT) height = width / MIN_ASPECT
  size.value = { width: Math.floor(width), height: Math.floor(height) }
  const c = canvas.value
  if (c) {
    const dpr = Math.min(2, globalThis.devicePixelRatio || 1)
    c.width = Math.max(1, Math.round(size.value.width * dpr))
    c.height = Math.max(1, Math.round(size.value.height * dpr))
    ctx = typeof c.getContext === 'function' ? c.getContext('2d') : null
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  // The particle canvas follows its CSS size on the next frame.
  requestAnimationFrame(() => layer?.resize())
  if (lastView) draw(lastView)
}

/** Draws a frame of the scene. */
function draw(view: Omit<SceneView, 'width' | 'height'>): void {
  lastView = view
  if (!ctx || size.value.width === 0) return
  drawScene(ctx, { ...view, width: size.value.width, height: size.value.height })
}

/** Screen position (CSS px in the field) of a world point, for particles. */
function toScreen(worldX: number, worldY: number, firefly: number): { x: number; y: number } {
  const { u, top } = scaleOf(size.value.width, size.value.height)
  return { x: (worldX - firefly) * u + size.value.width * FIREFLY_AT, y: top + worldY * u }
}

/** Sparks where a drop was collected. */
function sparkle(worldX: number, worldY: number, firefly: number): void {
  const at = toScreen(worldX, worldY, firefly)
  layer?.spawn(
    Array.from({ length: 7 }, () => ({
      shape: 'spark' as const,
      x: at.x,
      y: at.y,
      vx: rand(-70, 70),
      vy: rand(-90, 40),
      drag: 0.2,
      size: rand(1.5, 3),
      life: rand(0.35, 0.6),
      color: Math.random() < 0.5 ? '#e6fffa' : '#7fffe0',
    })),
  )
}

/** A burst of light where the firefly crashed. */
function burst(worldX: number, worldY: number): void {
  const at = toScreen(worldX, worldY, worldX)
  layer?.spawn(
    Array.from({ length: 26 }, () => {
      const angle = Math.random() * Math.PI * 2
      const speed = rand(60, 220)
      return {
        shape: 'spark' as const,
        x: at.x,
        y: at.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        gravity: 120,
        drag: 0.25,
        size: rand(2, 4),
        life: rand(0.5, 0.9),
        color: ['#ffe08a', '#eaff7c', '#ffb347', '#fff6d6'][Math.floor(Math.random() * 4)]!,
      }
    }),
  )
}

// --- Input -----------------------------------------------------------------------------

const touches = createTouchGuard()
let pointerId: number | null = null

function onPointerDown(event: PointerEvent): void {
  if (!touches.down(event)) {
    release()
    emit('multitouch')
    return
  }
  if (event.pointerType === 'mouse' && event.button !== 0) return
  event.preventDefault()
  pointerId = event.pointerId
  window.addEventListener('pointerup', onPointerUp)
  window.addEventListener('pointercancel', onPointerUp)
  emit('hold')
}

function onPointerUp(event: PointerEvent): void {
  touches.up(event)
  if (event.pointerId === pointerId) release()
}

function release(): void {
  if (pointerId === null) return
  pointerId = null
  window.removeEventListener('pointerup', onPointerUp)
  window.removeEventListener('pointercancel', onPointerUp)
  emit('release')
}

onMounted(() => {
  if (sparks.value) layer = new ParticleLayer(sparks.value)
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
  layer?.destroy()
  release()
})

defineExpose({ draw, sparkle, burst })
</script>

<template>
  <div ref="wrap" class="flyer-field-wrap">
    <div
      class="flyer-field no-select"
      :style="{ width: `${size.width}px`, height: `${size.height}px` }"
      role="img"
      :aria-label="t('caveflyer.play.field')"
      @pointerdown="onPointerDown"
      @contextmenu.prevent
    >
      <canvas ref="canvas" class="flyer-field__canvas" />
      <canvas ref="sparks" class="flyer-field__sparks" aria-hidden="true" />
      <slot />
    </div>
  </div>
</template>

<style scoped>
.flyer-field-wrap {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 0;
}

.flyer-field {
  position: relative;
  overflow: hidden;
  border: 2px solid #2f5a3a;
  border-radius: var(--radius-md, 12px);
  background: #06100c;
  box-shadow:
    0 0 0 1px rgb(0 0 0 / 50%),
    0 0 22px rgb(127 211 106 / 18%),
    0 10px 28px rgb(0 0 0 / 40%);
  cursor: pointer;
  touch-action: none;
}

.flyer-field__canvas,
.flyer-field__sparks {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.flyer-field__sparks {
  pointer-events: none;
}
</style>
