<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

import AppButton from '@/components/AppButton.vue'
import ArcadeBar from '@/components/ArcadeBar.vue'
import GameBackdrop from '@/components/GameBackdrop.vue'
import PauseMenu from '@/components/PauseMenu.vue'
import ResultDialog from '@/components/ResultDialog.vue'
import { recordDaily } from '@/core/daily'
import { dialogOpen } from '@/core/dialogs'
import { formatNumber } from '@/core/format'
import { useFrameLoop } from '@/core/frameLoop'
import { t } from '@/core/i18n'
import { randomSeed } from '@/core/rng'
import { decodeSeed, originOf, type PuzzleOrigin } from '@/core/seeded'
import { motionEnabled } from '@/core/theme'
import { useArcadeSession } from '@/core/useArcadeSession'
import type { PlayRouteProps } from '../routes'
import FlyerField from './FlyerField.vue'
import FlyerRules from './FlyerRules.vue'
import FlyerUpright from './FlyerUpright.vue'
import { descriptor, type Variant } from './index'
import { biomeOf, biomesUpTo, stretchAt, type Biome } from './logic/biomes'
import { carriedOut } from './logic/cave'
import { distanceOf, newRun, step, type FlyerRun } from './logic/engine'
import { isSpeed, type Speed } from './logic/types'
import { chosenSpeed } from './speeds'
import { recordBestSpeed, runSlot } from './store'
import { useFlyerLoop } from './useFlyerLoop'

const props = defineProps<PlayRouteProps & { variant: Variant }>()

/** The crash plays this long before the result dialog opens (with motion). */
const CRASH_MS = 900
/** Light trail: one point every few steps, this many points. */
const TRAIL_EVERY = 3
const TRAIL_LENGTH = 9
/** The name of a new biome shows this long. */
const BANNER_MS = 2800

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

/**
 * The flight itself is not reactive (60 steps a second): `current` and `previous` (for
 * drawing between two steps). The HUD gets `hud`, updated only when its numbers change.
 */
let current: FlyerRun | null = null
let previous: FlyerRun | null = null

/**
 * A shared grotto or the daily (`?seed=`, plan 19): the very same cave, flown at the speed it
 * came with (it overrides the speed setting for this flight; the setting stays).
 */
function originOfSeed(seed: number | undefined): PuzzleOrigin | null {
  return originOf('caveflyer', seed)
}
const speedOf = (origin: PuzzleOrigin | null): Speed => (isSpeed(origin?.speed) ? origin.speed : chosenSpeed.value)

/** A new flight: the shared grotto or the daily (`?seed=`), flown again; otherwise a new grotto. */
function createRun(): FlyerRun {
  const seed = current ? originOfSeed(current.seed)?.seed : decodeSeed(props.seed)
  return newRun(seed ?? randomSeed(), speedOf(originOfSeed(seed)), props.variant)
}

// ---------------------------------------------------------------------------
// Session: a new flight (`?new=1`) or the saved one; saved on every pause and when leaving.

const slot = runSlot(props.variant)
const session = useArcadeSession<FlyerRun, FlightResult>({
  gameId: 'caveflyer',
  variant: props.variant,
  slot,
  newGame: props.newGame,
  params: { variant: props.variant },
  create: createRun,
  snapshot: () => (current && !current.over ? current : null),
  hasMoves: (run) => run.ticks > 0,
  abandon: () => recordRun(current!),
  restart,
  pause,
  onKeydown,
  onKeyup,
})
const { menuOpen, showRules, confirmNew, result } = session

const initial = session.initial
current = initial
previous = initial
const hud = ref({ score: initial?.score ?? 0, drops: initial?.drops ?? 0, metres: initial ? distanceOf(initial) : 0 })
/** A friend's result on a shared grotto (a target in the HUD, a marker where they crashed). */
const friend = ref<PuzzleOrigin['friend'] | null>(initial ? (originOfSeed(initial.seed)?.friend ?? null) : null)
const hasRun = ref(initial !== null)
const speed = ref(initial?.speed ?? chosenSpeed.value)

const title = t('common.arcade.title', { game: t('caveflyer.name'), variant: t(`caveflyer.variants.${props.variant}`) })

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
// Dialogs and result

const crashing = ref(false)

const bestScore = session.best(() => hud.value.score)

/** A phone held sideways (where it cannot be locked upright): the flight waits under a note. */
const sideways = ref(false)
function onSideways(on: boolean): void {
  sideways.value = on
  if (on) pause()
}

const blocked = computed(() => !hasRun.value || dialogOpen.value || result.value !== null || crashing.value || sideways.value)

// ---------------------------------------------------------------------------
// Flight

function advance(): boolean {
  const run = current
  if (!run || run.over) return false
  session.countStart(run)
  const outcome = step(run, holding)
  previous = run
  current = outcome.run
  for (const drop of outcome.collected) {
    taken.add(drop.id)
    if (motionEnabled.value) field.value?.sparkle(drop.x, drop.y, outcome.run.x)
  }
  if (outcome.run.ticks % TRAIL_EVERY === 0) {
    trail.unshift({ x: run.x, y: run.y })
    if (trail.length > TRAIL_LENGTH) trail.length = TRAIL_LENGTH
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

/**
 * While waiting, the firefly hovers in place (its wings still beat) – but only while nothing
 * covers the field: behind a dialog (pause menu, rules, an update prompt) the scene stands
 * still instead of being redrawn 60 times a second.
 */
const idle = useFrameLoop({ tick: () => draw(1) })
const idling = computed(() => waiting.value && !blocked.value && motionEnabled.value)
watch(idling, (on) => (on ? idle.start() : idle.stop()), { immediate: true })

function fly(): void {
  if (!current || current.over || blocked.value) return
  waiting.value = false
  loop.start()
}

function pause(): void {
  holding = false
  if (!loop.running.value) return
  loop.pause()
  waiting.value = true
  session.persist()
  draw(1)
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
  const { newBest, improved } = session.finish(run.score)
  if (improved) recordBestSpeed(props.variant, run.speed)
  return newBest
}

const shaking = ref(false)

function finish(run: FlyerRun): void {
  holding = false
  slot.clear()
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
    // Past the line of a current's hole, the current carries it away; anywhere else it bursts.
    const out = carriedOut(run.seed, { x: run.x, y: run.y }, run.speed, run.world)
    if (out === 0) field.value?.burst(run.x, run.y)
    else field.value?.sweep(run.x, run.y, out)
    session.later(show, CRASH_MS)
  } else {
    show()
  }
}

// ---------------------------------------------------------------------------
// Keyboard

function onKeydown(event: KeyboardEvent): void {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
  if (key === ' ' || key === 'ArrowUp') {
    // Space on a focused button presses that button instead.
    if (key === ' ' && event.target instanceof Element && event.target.closest('button')) return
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

// ---------------------------------------------------------------------------
// New flight

function restart(run: FlyerRun): void {
  loop.pause()
  holding = false
  crashing.value = false
  shaking.value = false
  waiting.value = true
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
  draw(1)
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

onMounted(() => draw(1))

onBeforeUnmount(() => {
  clearTimeout(bannerTimer)
  loop.pause()
})
</script>

<template>
  <ArcadeBar
    v-model:rules-open="showRules"
    :title="title"
    :back-to="{ name: 'caveflyer' }"
    :tutorial="{ name: 'caveflyer-tutorial' }"
    :can-pause="hasRun"
    :pause-disabled="result !== null"
    @pause="menuOpen = true"
  >
    <FlyerRules />
  </ArcadeBar>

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

  <FlyerUpright @change="onSideways" />

  <PauseMenu
    v-model:open="menuOpen"
    v-model:confirm="confirmNew"
    :new-label="t('caveflyer.pause.newGame')"
    :confirm-message="t('caveflyer.pause.confirmNew')"
    @new="session.requestNew"
    @confirmed="session.startNew"
    @quit="session.toMenu"
  />

  <ResultDialog
    :on-menu="session.toMenu"
    :menu-label="t('caveflyer.result.menu')"
    :on-home="session.toHome"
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
        <AppButton variant="primary" block @click="session.startNew">{{ t('caveflyer.result.playAgain') }}</AppButton>
      </div>
    </template>
  </ResultDialog>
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

:root[data-motion='reduced'] .play--shake :deep(.flyer-field) {
  animation: none;
}
</style>
