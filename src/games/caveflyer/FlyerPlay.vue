<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppButton from '@/components/AppButton.vue'
import AppDialog from '@/components/AppDialog.vue'
import AppIcon from '@/components/AppIcon.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import GameBackdrop from '@/components/GameBackdrop.vue'
import ResultDialog from '@/components/ResultDialog.vue'
import { dialogOpen } from '@/core/dialogs'
import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { returnTo } from '@/core/navigation'
import { recordDaily } from '@/core/daily'
import { randomSeed } from '@/core/rng'
import { decodeSeed, originOf, type PuzzleOrigin } from '@/core/seeded'
import { getVariantStats, recordFinish, recordStart } from '@/core/stats'
import { motionEnabled } from '@/core/theme'
import type { PlayRouteProps } from '../routes'
import FlyerField from './FlyerField.vue'
import FlyerRules from './FlyerRules.vue'
import type { Variant } from './index'
import { biomeOf, biomesUpTo, stretchAt, type Biome } from './logic/biomes'
import { distanceOf, newRun, step, type FlyerRun } from './logic/engine'
import { chosenSpeed } from './speeds'
import { descriptor } from './index'
import { isSpeed, type Speed } from './logic/types'
import { clearRun, loadRun, recordBestSpeed, saveRun } from './store'
import { useFlyerLoop } from './useFlyerLoop'

const props = defineProps<PlayRouteProps & { variant: Variant }>()

const router = useRouter()

/** The crash plays this long before the result dialog opens (with motion). */
const CRASH_MS = 900
/** Light trail: one point every few steps, this many points. */
const TRAIL_EVERY = 3
const TRAIL_LENGTH = 9
/** The name of a new biome shows this long. */
const BANNER_MS = 2800

// ---------------------------------------------------------------------------
// Run setup: a new flight (`?new=1`) or the saved one.

const isNew = props.newGame === '1'

/**
 * A shared grotto or the daily (`?seed=`, plan 19): the very same cave, flown at the speed it
 * came with (it overrides the speed setting for this flight; the setting stays).
 */
function originOfSeed(seed: number | undefined): PuzzleOrigin | null {
  return originOf('caveflyer', seed)
}
const sharedSeed = isNew ? decodeSeed(props.seed) : undefined
const speedOf = (origin: PuzzleOrigin | null): Speed => (isSpeed(origin?.speed) ? origin.speed : chosenSpeed.value)
const initial: FlyerRun | null = isNew
  ? newRun(sharedSeed ?? randomSeed(), speedOf(originOfSeed(sharedSeed)), props.variant)
  : loadRun(props.variant)

if (isNew) {
  // Drop `?new=1` right away so a reload resumes this flight instead of starting another one.
  void router.replace({ name: 'caveflyer-play', params: { variant: props.variant } })
}

/**
 * The flight itself is not reactive (60 steps a second): `current` and `previous` (for
 * drawing between two steps). The HUD gets `hud`, updated only when its numbers change.
 */
let current: FlyerRun | null = initial
let previous: FlyerRun | null = initial
const hud = ref({ score: initial?.score ?? 0, drops: initial?.drops ?? 0, metres: initial ? distanceOf(initial) : 0 })
/** A friend's result on a shared grotto (a target in the HUD, a marker where they crashed). */
const friend = ref<PuzzleOrigin['friend'] | null>(initial ? (originOfSeed(initial.seed)?.friend ?? null) : null)
const hasRun = ref(initial !== null)
const speed = ref(initial?.speed ?? chosenSpeed.value)

let holding = false
let trail: { x: number; y: number }[] = []
const taken = new Set<number>(initial?.taken ?? [])

const field = ref<InstanceType<typeof FlyerField> | null>(null)

// ---------------------------------------------------------------------------
// Biomes: the name of a new one shows briefly (and is announced to screen readers).

const biomeAtRun = (run: FlyerRun): Biome => biomeOf(run.seed, stretchAt(run.x, run.speed, run.world), run.speed, run.world)
let stretch = initial ? stretchAt(initial.x, initial.speed, initial.world) : 0
let biome: Biome = initial ? biomeAtRun(initial) : 'grotto'
const banner = ref<Biome | null>(null)
let bannerTimer: ReturnType<typeof setTimeout> | undefined

function trackBiome(run: FlyerRun): void {
  const index = stretchAt(run.x, run.speed, run.world)
  if (index === stretch) return
  stretch = index
  const next = biomeAtRun(run)
  if (next === biome) return
  biome = next
  banner.value = next
  clearTimeout(bannerTimer)
  bannerTimer = setTimeout(() => (banner.value = null), BANNER_MS)
}

// ---------------------------------------------------------------------------
// Persistence – on every pause and when leaving (not per step).

function persist(): void {
  if (!current || current.over) return
  if (current.ticks === 0) clearRun(props.variant)
  else saveRun(current)
}

// ---------------------------------------------------------------------------
// Dialogs and result

const menuOpen = ref(false)
const showRules = ref(false)
const confirmNew = ref(false)

interface FlightResult {
  score: number
  best: number
  metres: number
  drops: number
  newBest: boolean
  /** Biomes seen (in the order of the first visit) and the last one. */
  biomes: Biome[]
  last: Biome
}

const result = ref<FlightResult | null>(null)
const crashing = ref(false)

const bestScore = computed(() => Math.max(getVariantStats('caveflyer', props.variant).bestScore ?? 0, hud.value.score))

const blocked = computed(() => !hasRun.value || dialogOpen.value || result.value !== null || crashing.value)

// ---------------------------------------------------------------------------
// Flight

function advance(): boolean {
  const run = current
  if (!run || run.over) return false
  if (run.ticks === 0) recordStart('caveflyer', props.variant)
  const outcome = step(run, holding)
  previous = run
  current = outcome.run
  for (const drop of outcome.collected) {
    taken.add(drop.id)
    if (motionEnabled.value) field.value?.sparkle(drop.x, drop.y, outcome.run.x)
  }
  if (outcome.run.ticks % TRAIL_EVERY === 0) {
    trail = [{ x: run.x, y: run.y }, ...trail].slice(0, TRAIL_LENGTH)
  }
  trackBiome(outcome.run)
  const metres = distanceOf(outcome.run)
  if (outcome.run.score !== hud.value.score || outcome.run.drops !== hud.value.drops) {
    hud.value = { score: outcome.run.score, drops: outcome.run.drops, metres }
  }
  if (outcome.crashed) {
    finish(outcome.run)
    return false
  }
  return true
}

function draw(alpha: number): void {
  const now = current
  if (!now) return
  const before = previous ?? now
  const lerp = (a: number, b: number) => a + (b - a) * alpha
  field.value?.draw({
    seed: now.seed,
    speed: now.speed,
    world: now.world,
    x: lerp(before.x, now.x),
    y: lerp(before.y, now.y),
    vy: now.vy,
    taken,
    time: performance.now() / 1000,
    holding,
    motion: motionEnabled.value,
    trail,
    crashed: now.over,
    dark: now.variant === 'dark',
    glow: now.glow,
    marker: friend.value?.distance,
  })
}

const loop = useFlyerLoop({ step: advance, draw })

/** Waiting for the first touch – at the start and after every pause. */
const waiting = ref(true)

/** While waiting, the firefly hovers in place (its wings still beat). */
let idleFrame = 0
function idle(): void {
  cancelAnimationFrame(idleFrame)
  draw(1)
  if (!motionEnabled.value) return
  const tick = () => {
    if (!waiting.value || loop.running.value) return
    draw(1)
    idleFrame = requestAnimationFrame(tick)
  }
  idleFrame = requestAnimationFrame(tick)
}

function fly(): void {
  if (!current || current.over || blocked.value) return
  waiting.value = false
  cancelAnimationFrame(idleFrame)
  loop.start()
}

function pause(): void {
  holding = false
  if (!loop.running.value) return
  loop.pause()
  waiting.value = true
  persist()
  idle()
}

// Any dialog pauses the flight (menu, rules, an update prompt …).
watch(dialogOpen, (open) => {
  if (open) pause()
})

function onHold(): void {
  if (blocked.value) return
  holding = true
  if (!loop.running.value) fly()
}

function onRelease(): void {
  holding = false
}

function recordRun(run: FlyerRun): boolean {
  const before = getVariantStats('caveflyer', props.variant).bestScore
  const { newBestScore } = recordFinish('caveflyer', props.variant, { score: run.score })
  if (before === undefined || run.score > before) recordBestSpeed(props.variant, run.speed)
  return newBestScore
}

let resultTimer: ReturnType<typeof setTimeout> | undefined
const shaking = ref(false)

function finish(run: FlyerRun): void {
  holding = false
  clearRun(props.variant)
  const newBest = recordRun(run)
  // The daily grotto: the best flight of the day counts.
  const day = originOfSeed(run.seed)?.daily
  if (day) {
    recordDaily('caveflyer', day, {
      value: run.score,
      kind: 'score',
      version: descriptor.seeded?.version ?? 1,
      seed: run.seed,
      distance: distanceOf(run),
    })
  }
  const show = () => {
    crashing.value = false
    shaking.value = false
    const reached = biomesUpTo(run.seed, run.x, run.speed, run.world)
    result.value = {
      score: run.score,
      best: bestScore.value,
      metres: distanceOf(run),
      drops: run.drops,
      newBest,
      biomes: [...new Set(reached)],
      last: reached[reached.length - 1] ?? 'grotto',
    }
  }
  if (motionEnabled.value) {
    crashing.value = true
    shaking.value = true
    field.value?.burst(run.x, run.y)
    resultTimer = setTimeout(show, CRASH_MS)
  } else {
    show()
  }
}

// ---------------------------------------------------------------------------
// Keyboard

function onKeydown(event: KeyboardEvent): void {
  if (event.ctrlKey || event.metaKey || event.altKey || dialogOpen.value) return
  const target = event.target instanceof Element ? event.target : null
  if (target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)) return
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
  if (key === ' ' || key === 'ArrowUp') {
    // Space on a focused button presses that button instead.
    if (key === ' ' && target?.closest('button')) return
    event.preventDefault()
    if (!event.repeat) onHold()
    return
  }
  if (key === 'p' || key === 'Escape') {
    event.preventDefault()
    if (loop.running.value) pause()
  }
}

function onKeyup(event: KeyboardEvent): void {
  if (event.key === ' ' || event.key === 'ArrowUp') onRelease()
}

// The app in the background, another window focused: pause.
function onVisibilityChange(): void {
  if (document.hidden) pause()
}

function onBlur(): void {
  pause()
}

// ---------------------------------------------------------------------------
// Menu & dialogs

function reset(run: FlyerRun): void {
  current = run
  previous = run
  trail = []
  taken.clear()
  hud.value = { score: run.score, drops: run.drops, metres: distanceOf(run) }
  speed.value = run.speed
  stretch = stretchAt(run.x, run.speed, run.world)
  biome = biomeAtRun(run)
  banner.value = null
  friend.value = originOfSeed(run.seed)?.friend ?? null
}

function startNew(): void {
  if (current && current.ticks > 0 && !current.over) recordRun(current)
  clearTimeout(resultTimer)
  loop.pause()
  holding = false
  menuOpen.value = false
  confirmNew.value = false
  result.value = null
  crashing.value = false
  shaking.value = false
  waiting.value = true
  // A shared grotto or the daily is flown again; otherwise a new grotto.
  const origin = current ? originOfSeed(current.seed) : null
  reset(origin ? newRun(origin.seed, speedOf(origin), props.variant) : newRun(randomSeed(), chosenSpeed.value, props.variant))
  persist()
  idle()
}

function requestNew(): void {
  if (current && current.ticks > 0 && !current.over) {
    menuOpen.value = false
    confirmNew.value = true
  } else {
    startNew()
  }
}

function toMenu(): void {
  menuOpen.value = false
  void returnTo(router, { name: 'caveflyer' })
}

function toHome(): void {
  void returnTo(router, { name: 'home' })
}

const resultRows = computed(() => {
  const r = result.value
  if (!r) return []
  return [
    { label: t('common.score'), value: formatNumber(r.score), highlight: r.newBest },
    { label: t('common.best'), value: formatNumber(r.best) },
    { label: t('caveflyer.result.distance'), value: t('caveflyer.play.metres', { n: formatNumber(r.metres) }) },
    { label: t('caveflyer.result.drops'), value: formatNumber(r.drops) },
    { label: t('caveflyer.result.speed'), value: t(`caveflyer.speeds.${speed.value}`) },
  ]
})

// ---------------------------------------------------------------------------
// Lifecycle

onMounted(() => {
  if (!current) {
    // Nothing to resume – back to the lobby.
    void router.replace({ name: 'caveflyer' })
    return
  }
  if (isNew) persist() // drops an older, replaced save
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('blur', onBlur)
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('keyup', onKeyup)
  idle()
})

onBeforeUnmount(() => {
  clearTimeout(resultTimer)
  clearTimeout(bannerTimer)
  cancelAnimationFrame(idleFrame)
  loop.pause()
  persist()
  document.removeEventListener('visibilitychange', onVisibilityChange)
  window.removeEventListener('blur', onBlur)
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('keyup', onKeyup)
})
</script>

<template>
  <AppBar :title="t('caveflyer.name')" :back-to="{ name: 'caveflyer' }">
    <template #actions>
      <button type="button" class="icon-btn" :aria-label="t('common.rules')" @click="showRules = true">
        <AppIcon name="info" />
      </button>
      <button
        v-if="hasRun"
        type="button"
        class="icon-btn"
        :aria-label="t('common.pause')"
        :disabled="result !== null"
        @click="menuOpen = true"
      >
        <AppIcon name="pause" />
      </button>
    </template>
  </AppBar>

  <main v-if="hasRun" class="play" :class="{ 'play--shake': shaking }">
    <GameBackdrop game="caveflyer" />
    <FlyerField ref="field" @hold="onHold" @release="onRelease" @multitouch="pause">
      <div class="hud" aria-hidden="true">
        <span class="hud__panel hud__panel--score">
          <small>{{ t('common.score') }}</small>
          <strong class="tabular">{{ formatNumber(hud.score) }}</strong>
        </span>
        <span class="hud__panel">
          <small>{{ t('caveflyer.play.drops') }}</small>
          <strong class="tabular">
            <svg class="hud__drop" viewBox="-6 -10 12 16"><path d="M0 -9 C2 -5 5 -2 5 1 A5 5 0 0 1 -5 1 C-5 -2 -2 -5 0 -9 Z" /></svg>{{ formatNumber(hud.drops) }}
          </strong>
        </span>
        <span v-if="friend" class="hud__panel hud__panel--friend">
          <small>{{ t('caveflyer.play.friend') }}</small>
          <strong class="tabular">{{ friend.result }}</strong>
        </span>
        <span class="hud__panel">
          <small>{{ t('caveflyer.play.best') }}</small>
          <strong class="tabular">{{ formatNumber(bestScore) }}</strong>
        </span>
      </div>
      <p v-if="banner" :key="banner" class="biome-banner" aria-hidden="true">
        <span>{{ t(`caveflyer.biomes.${banner}`) }}</span>
      </p>
      <p v-if="waiting && !crashing && result === null" class="field-note">
        <span>{{ hud.metres === 0 && hud.drops === 0 ? t('caveflyer.play.start') : t('caveflyer.play.resume') }}</span>
      </p>
    </FlyerField>
    <p class="hint muted">{{ t('caveflyer.play.hint') }}</p>
    <p class="visually-hidden" aria-live="polite">
      {{ banner ? t('caveflyer.play.entered', { biome: t(`caveflyer.biomes.${banner}`) }) : '' }}
    </p>
  </main>

  <AppDialog :open="menuOpen" :title="t('caveflyer.pause.title')" @close="menuOpen = false">
    <div class="menu">
      <AppButton variant="primary" icon="play" block @click="menuOpen = false">
        {{ t('common.resume') }}
      </AppButton>
      <AppButton icon="restart" block @click="requestNew">{{ t('caveflyer.pause.newGame') }}</AppButton>
      <AppButton variant="ghost" icon="back" block @click="toMenu">{{ t('caveflyer.pause.quit') }}</AppButton>
    </div>
  </AppDialog>

  <ConfirmDialog
    :open="confirmNew"
    :message="t('caveflyer.pause.confirmNew')"
    :confirm-label="t('caveflyer.pause.newGame')"
    @confirm="startNew"
    @cancel="confirmNew = false"
  />

  <ResultDialog
    :on-menu="toMenu"
    :menu-label="t('caveflyer.result.menu')"
    :on-home="toHome"
    :open="result !== null"
    :title="t('caveflyer.result.gameOver')"
    :share="
      result && current
        ? {
            game: 'caveflyer',
            variant,
            result: formatNumber(result.score),
            kind: 'score',
            newBest: result.newBest,
            seed: current.seed,
            distance: result.metres,
            speed: current.speed,
          }
        : undefined
    "
    :celebrate="result?.newBest ?? false"
    :rows="resultRows"
    :badge="result?.newBest ? t('common.newBest') : undefined"
  >
    <template #actions>
      <!-- One block (the dialog lays its first action across the full width). -->
      <div>
        <p v-if="result && result.biomes.length > 1" class="reached">
          <span class="reached__dots" aria-hidden="true">
            <span v-for="b in result.biomes" :key="b" class="reached__dot" :class="`reached__dot--${b}`" />
          </span>
          <span>{{ t('caveflyer.result.reached', { biome: t(`caveflyer.biomes.${result.last}`), n: result.biomes.length }) }}</span>
        </p>
        <AppButton variant="primary" block @click="startNew">{{ t('caveflyer.result.playAgain') }}</AppButton>
      </div>
    </template>
  </ResultDialog>
  <AppDialog :open="showRules" :title="t('caveflyer.lobby.howToTitle')" @close="showRules = false">
    <FlyerRules />
  </AppDialog>
</template>

<style scoped>
.play {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
  min-height: 0;
  margin: 0 auto;
  padding: var(--space-2) max(var(--space-3), env(safe-area-inset-right))
    max(var(--space-3), env(safe-area-inset-bottom)) max(var(--space-3), env(safe-area-inset-left));
  /* The field takes what the bar leaves (portrait and landscape). */
  height: calc(100dvh - var(--appbar-height) - env(safe-area-inset-top));
}

.play--shake :deep(.flyer-field) {
  animation: shake 0.35s ease-out;
}

@keyframes shake {
  20% {
    translate: -5px 2px;
  }

  40% {
    translate: 4px -3px;
  }

  60% {
    translate: -3px 1px;
  }

  80% {
    translate: 2px 0;
  }
}

.hud {
  position: absolute;
  top: var(--space-2);
  left: var(--space-2);
  right: var(--space-2);
  display: flex;
  align-items: flex-start;
  gap: var(--space-2);
  pointer-events: none;
  color: #eef7ff;
}

/* Small plaques of dark glass with a pale rim, like the lit edges in the grotto. */
.hud__panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 4.2em;
  padding: 3px 10px 4px;
  border: 1px solid rgb(170 225 255 / 35%);
  border-radius: 10px;
  background: linear-gradient(rgb(18 38 60 / 78%), rgb(6 14 24 / 78%));
  box-shadow:
    inset 0 1px 0 rgb(200 235 255 / 18%),
    0 2px 8px rgb(0 0 0 / 45%);
}

.hud__panel--friend strong {
  color: #ffe58a;
}

.hud__panel--score {
  margin-right: auto;
  align-items: flex-start;
}

.hud__panel small {
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #8fc4e6;
}

.hud__panel strong {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: var(--text-md);
  font-weight: 800;
  line-height: 1.15;
  text-shadow: 0 0 10px rgb(143 243 255 / 35%);
}

.hud__panel--score strong {
  font-size: var(--text-xl);
  color: #f4ffd0;
  text-shadow: 0 0 12px rgb(230 244 106 / 45%);
}

.hud__drop {
  width: 10px;
  height: 14px;
  fill: #8ff3ff;
  filter: drop-shadow(0 0 4px rgb(143 243 255 / 80%));
}

/* Start / paused note in the lower part of the field; touches go through to the field. */
.field-note {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: end center;
  margin: 0;
  padding: var(--space-4) var(--space-4) 10%;
  pointer-events: none;
}

.field-note span {
  max-width: 20em;
  padding: var(--space-2) var(--space-3);
  border: 1px solid rgb(170 225 255 / 40%);
  border-radius: 12px;
  background: linear-gradient(rgb(18 38 60 / 88%), rgb(6 14 24 / 88%));
  box-shadow:
    inset 0 1px 0 rgb(200 235 255 / 18%),
    0 0 18px rgb(230 244 106 / 22%);
  color: #fff6d6;
  font-weight: 700;
  text-align: center;
}

/* The name of a new biome, at the top of the field under the HUD; fades in and out. */
.biome-banner {
  position: absolute;
  top: 18%;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  margin: 0;
  pointer-events: none;
  animation: banner 2.8s ease both;
}

.biome-banner span {
  padding: 4px 16px;
  border: 1px solid rgb(255 255 255 / 30%);
  border-radius: 999px;
  background: rgb(4 10 18 / 62%);
  color: #fff6d6;
  font-size: var(--text-md);
  font-weight: 800;
  letter-spacing: 0.06em;
  text-shadow: 0 0 10px rgb(230 244 106 / 40%);
}

@keyframes banner {
  0% {
    opacity: 0;
    translate: 0 -6px;
  }

  12%,
  80% {
    opacity: 1;
    translate: 0 0;
  }

  100% {
    opacity: 0;
  }
}

:root[data-motion='reduced'] .biome-banner {
  animation: none;
}

.reached {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  margin: 0 0 var(--space-2);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
  text-align: center;
}

.reached__dots {
  display: flex;
  gap: 6px;
}

/* One dot per biome seen, in its colour (the text names the last one). */
.reached__dot {
  width: 12px;
  height: 12px;
  border: 1px solid rgb(0 0 0 / 35%);
  border-radius: 50%;
}

.reached__dot--grotto {
  background: #5fa8d8;
}

.reached__dot--cavern {
  background: #a98cf0;
}

.reached__dot--falls {
  background: #4fc9b8;
}

.reached__dot--ice {
  background: #d8efff;
}

.reached__dot--lava {
  background: #f07a32;
}

.reached__dot--forest {
  background: #6fbf6a;
}

.hint {
  flex: none;
  margin: 0;
  font-size: var(--text-sm);
  text-align: center;
}

.menu {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

:root[data-motion='reduced'] .play--shake :deep(.flyer-field) {
  animation: none;
}
</style>
