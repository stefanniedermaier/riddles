<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

import { t } from '@/core/i18n'
import { rand, useParticleLayer } from '@/core/particles'
import { createTouchGuard } from '@/core/touchGuard'
import { BIOMES, weightOf, type Biome } from './logic/biomes'
import { drawScene, FIREFLY_AT, scaleOf, type SceneView } from './render/scene'

/**
 * The field: a canvas with the grotto (drawn by the play view through `draw`) and a particle
 * layer on top. It fills the space it gets, up to an aspect of `MAX_ASPECT` (landscape). A wide
 * field shows more of the way ahead; a narrow (portrait) one centres the cave band with rock
 * above and below it (`scaleOf`).
 *
 * Behind the canvas lies the sky of every biome (CSS, composited for free); the one on screen
 * is shown, two fade into each other at a border (opacity set only when it changes).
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
const layer = useParticleLayer(sparks)
let observer: ResizeObserver | null = null
let lastView: Omit<SceneView, 'width' | 'height'> | null = null

/**
 * The sky layers (plain, not reactive: they are only written to). Their opacity is set here
 * and in CSS only – a template binding would reset it on every re-render.
 */
const skies: Partial<Record<Biome, HTMLElement>> = {}
const skyOpacity: Partial<Record<Biome, number>> = { grotto: 1 }

function setSky(biome: Biome, el: unknown): void {
  if (el instanceof HTMLElement) skies[biome] = el
}

/**
 * Pixel density of the canvas: up to 2, lowered once to `LOW_DPR` when frames come too slowly
 * on average (a slow phone) – the soft, painted look survives a lower resolution better than
 * a stuttering flight. Measured between frames, as the canvas is rastered after `draw`.
 */
const LOW_DPR = 1.25
const SLOW_FRAME_MS = 22
let maxDpr = 2
let frameMs = 16.7
let frames = 0
let lastFrame = 0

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
    const dpr = Math.min(maxDpr, globalThis.devicePixelRatio || 1)
    c.width = Math.max(1, Math.round(size.value.width * dpr))
    c.height = Math.max(1, Math.round(size.value.height * dpr))
    ctx = typeof c.getContext === 'function' ? c.getContext('2d') : null
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  // The particle canvas follows its CSS size on the next frame.
  requestAnimationFrame(layer.resize)
  if (lastView) draw(lastView)
}

/** Draws a frame of the scene. */
function draw(view: Omit<SceneView, 'width' | 'height'>): void {
  lastView = view
  if (!ctx || size.value.width === 0) return
  const blend = drawScene(ctx, { ...view, width: size.value.width, height: size.value.height })
  for (const biome of BIOMES) {
    const opacity = Math.round(weightOf(blend, biome) * 50) / 50
    const el = skies[biome]
    if (!el || (skyOpacity[biome] ?? 0) === opacity) continue
    skyOpacity[biome] = opacity
    el.style.opacity = String(opacity)
  }
  // Moving average of the time between frames; gaps (pauses, a hidden tab) do not count.
  const now = performance.now()
  const gap = now - lastFrame
  lastFrame = now
  if (gap > 0 && gap < 100) {
    frameMs += (gap - frameMs) * 0.03
    if (++frames > 120 && frameMs > SLOW_FRAME_MS && maxDpr > LOW_DPR) {
      maxDpr = LOW_DPR
      layout()
    }
  }
}

/** Screen position (CSS px in the field) of a world point, for particles. */
function toScreen(worldX: number, worldY: number, firefly: number): { x: number; y: number } {
  const { u, top } = scaleOf(size.value.width, size.value.height)
  return { x: (worldX - firefly) * u + size.value.width * FIREFLY_AT, y: top + worldY * u }
}

/** Sparks where a drop was collected. */
function sparkle(worldX: number, worldY: number, firefly: number): void {
  const at = toScreen(worldX, worldY, firefly)
  layer.spawn([
    { shape: 'ring' as const, x: at.x, y: at.y, size: 22, life: 0.45, color: 'rgba(160, 245, 255, 0.9)' },
    { shape: 'star' as const, x: at.x, y: at.y, size: 7, life: 0.4, spin: 4, color: '#ffffff' },
    ...Array.from({ length: 7 }, () => ({
      shape: 'spark' as const,
      x: at.x,
      y: at.y,
      vx: rand(-70, 70),
      vy: rand(-90, 40),
      drag: 0.2,
      size: rand(1.5, 3),
      life: rand(0.35, 0.6),
      color: Math.random() < 0.5 ? '#effcff' : '#8ff3ff',
    })),
  ])
}

/**
 * The firefly carried out through a wind current's hole (`side` 1: down through the floor, -1:
 * up through the ceiling): its light streaks away to the edge of the screen in a jet of sparks.
 */
function sweep(worldX: number, worldY: number, side: 1 | -1): void {
  const at = toScreen(worldX, worldY, worldX)
  layer.spawn([
    { shape: 'spark' as const, x: at.x, y: at.y, vx: rand(-20, 20), vy: side * 420, gravity: side * 600, size: 7, life: 0.7, color: '#e6f46a' },
    ...Array.from({ length: 22 }, () => ({
      shape: 'spark' as const,
      x: at.x + rand(-6, 6),
      y: at.y,
      vx: rand(-45, 45),
      vy: side * rand(160, 460),
      gravity: side * rand(200, 500),
      drag: 0.1,
      size: rand(1.5, 3.5),
      life: rand(0.5, 0.9),
      color: ['#e6f46a', '#fbffdc', '#cfe9ff'][Math.floor(Math.random() * 3)]!,
    })),
  ])
}

/** A burst of light where the firefly crashed. */
function burst(worldX: number, worldY: number): void {
  const at = toScreen(worldX, worldY, worldX)
  layer.spawn(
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
        color: ['#e6f46a', '#fbffdc', '#8ff3ff', '#cfe9ff'][Math.floor(Math.random() * 4)]!,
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

defineExpose({ draw, sparkle, burst, sweep })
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
      <div
        v-for="biome in BIOMES"
        :key="biome"
        :ref="(el) => setSky(biome, el)"
        :class="['flyer-field__sky', `flyer-field__sky--${biome}`]"
        aria-hidden="true"
      />
      <canvas ref="canvas" class="flyer-field__canvas" />
      <canvas ref="sparks" class="flyer-field__sparks" aria-hidden="true" />
      <div class="flyer-field__vignette" aria-hidden="true" />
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
  border: 2px solid #2b4a68;
  border-radius: var(--radius-md, 12px);
  /* The grotto's night sky with distant glows: CSS, composited for free behind the canvas. */
  background:
    radial-gradient(ellipse 40% 45% at 18% 35%, rgb(120 200 240 / 16%), transparent 70%),
    radial-gradient(ellipse 35% 40% at 62% 60%, rgb(150 130 230 / 13%), transparent 70%),
    radial-gradient(ellipse 30% 35% at 88% 30%, rgb(100 220 200 / 12%), transparent 70%),
    linear-gradient(#16304a, #0e2034 55%, #0b1826);
  box-shadow:
    0 0 0 1px rgb(0 0 0 / 55%),
    inset 0 0 0 1px rgb(170 225 255 / 12%),
    0 0 24px rgb(120 190 235 / 22%),
    0 12px 30px rgb(0 0 0 / 45%);
  cursor: pointer;
  touch-action: none;
}

.flyer-field__sky,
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

.flyer-field__sky {
  opacity: 0;
  pointer-events: none;
}

/* The skies of the biomes: the grotto's is the field's own background (above). */
.flyer-field__sky--grotto {
  opacity: 1;
  background: transparent;
}

.flyer-field__sky--cavern {
  background:
    radial-gradient(ellipse 45% 50% at 25% 30%, rgb(170 140 255 / 16%), transparent 70%),
    radial-gradient(ellipse 35% 40% at 75% 65%, rgb(255 160 220 / 10%), transparent 70%),
    linear-gradient(#211a40, #171230 55%, #0e0b1f);
}

.flyer-field__sky--falls {
  background:
    radial-gradient(ellipse 40% 50% at 30% 40%, rgb(120 240 225 / 15%), transparent 70%),
    radial-gradient(ellipse 35% 40% at 80% 60%, rgb(150 220 255 / 10%), transparent 70%),
    linear-gradient(#11393b, #0c2b2e 55%, #081d20);
}

.flyer-field__sky--ice {
  background:
    radial-gradient(ellipse 45% 50% at 30% 35%, rgb(220 245 255 / 18%), transparent 70%),
    radial-gradient(ellipse 35% 40% at 75% 60%, rgb(160 220 255 / 14%), transparent 70%),
    linear-gradient(#21456a, #193753 55%, #11263b);
}

.flyer-field__sky--lava {
  background:
    radial-gradient(ellipse 60% 40% at 50% 100%, rgb(255 110 40 / 28%), transparent 75%),
    radial-gradient(ellipse 35% 40% at 20% 40%, rgb(255 150 80 / 8%), transparent 70%),
    linear-gradient(#1d0d0c, #2a110c 55%, #3a160b);
}

.flyer-field__sky--forest {
  background:
    radial-gradient(ellipse 30% 35% at 78% 18%, rgb(220 240 255 / 16%), transparent 70%),
    linear-gradient(#0a1830, #12294a 50%, #1a3b4a 80%, #1d4440);
}

.flyer-field__vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at center, transparent 55%, rgb(2 6 12 / 55%));
  pointer-events: none;
}
</style>
