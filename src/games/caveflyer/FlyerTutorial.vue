<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppIcon from '@/components/AppIcon.vue'
import GameBackdrop from '@/components/GameBackdrop.vue'
import TutorialCoach from '@/components/TutorialCoach.vue'
import { useFrameLoop } from '@/core/frameLoop'
import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { returnTo } from '@/core/navigation'
import { motionEnabled, resolvedTheme } from '@/core/theme'
import { currentStep, markTutorialDone, nextStep, reportEvent, startTutorial, type TutorialState } from '@/core/tutorial'
import { useFixedLoop } from '@/core/useFixedLoop'
import FlyerField from './FlyerField.vue'
import FlyerUpright from './FlyerUpright.vue'
import { DT } from './logic/engine'
import { beginStep, coachArea, fly, FLYER_TUTORIAL, press, TUTORIAL_PACE, tutorialStart, type FlyerEvent, type Practice } from './logic/tutorial'

/**
 * The Cave Flyer tutorial (plan 28): a short practice course in the calm grotto, flown slower
 * still and frozen between the steps. A step that waits for the flight (presses, drops, gaps)
 * starts with a press; a crash – or flying past what the step asks for – goes back to the last
 * success inside the step, never to a game over. While the game is frozen for an explanation,
 * a pause sign lies over the field. Saves nothing (no flight, no score, no statistics).
 */
const router = useRouter()

/** Light trail: one point every few steps, this many points (as in the game). */
const TRAIL_EVERY = 3
const TRAIL_LENGTH = 9

const tutorial = ref<TutorialState>(startTutorial())
const current = computed(() => currentStep(FLYER_TUTORIAL, tutorial.value))
const target = computed(() => (current.value?.target?.kind === 'control' ? current.value.target.id : undefined))
const field = ref<InstanceType<typeof FlyerField> | null>(null)

/** The flight is not reactive (60 steps a second); the HUD gets `drops`. */
let practice: Practice = beginStep(tutorialStart())
let previous = practice.run
let holding = false
let trail: { x: number; y: number }[] = []
const drops = ref(0)

// ---------------------------------------------------------------------------
// The mark colour (`--color-mark`), read again when the theme changes.

let markColor: string | null = null
watch(resolvedTheme, () => (markColor = null), { flush: 'post' })
function mark(): string {
  markColor ??= getComputedStyle(document.documentElement).getPropertyValue('--color-mark').trim() || '#fbbf24'
  return markColor
}

// ---------------------------------------------------------------------------
// Flight

/** Tells the tutorial; `true` when a step was completed (the flight freezes). */
function report(events: FlyerEvent[]): boolean {
  const before = tutorial.value.index
  for (const event of events) tutorial.value = reportEvent(FLYER_TUTORIAL, tutorial.value, event)
  return tutorial.value.index !== before
}

function advance(): boolean {
  const outcome = fly(practice, holding, target.value)
  previous = outcome.before
  practice = outcome.practice
  const run = practice.run
  if (outcome.reset) {
    // Back to the checkpoint, at rest, with a word why; the next press flies on.
    if (outcome.reset.kind === 'crash' && motionEnabled.value) field.value?.burst(outcome.reset.at.x, outcome.reset.at.y)
    holding = false
    trail = []
    previous = run
    drops.value = run.drops
    tutorial.value = {
      ...tutorial.value,
      nudge: outcome.reset.kind === 'crash' ? 'caveflyer.tutorial.crashed' : 'caveflyer.tutorial.missed',
      praised: false,
    }
    return false
  }
  for (const drop of outcome.collected) {
    if (motionEnabled.value) field.value?.sparkle(drop.x, drop.y, run.x)
  }
  if (run.ticks % TRAIL_EVERY === 0) {
    trail.unshift({ x: outcome.before.x, y: outcome.before.y })
    if (trail.length > TRAIL_LENGTH) trail.length = TRAIL_LENGTH
  }
  drops.value = run.drops
  return !report(outcome.events)
}

function draw(alpha: number): void {
  const now = practice.run
  const before = previous
  const lerp = (a: number, b: number) => a + (b - a) * alpha
  const area = coachArea(target.value, now)
  field.value?.draw({
    seed: now.seed,
    speed: now.speed,
    world: now.world,
    x: lerp(before.x, now.x),
    y: lerp(before.y, now.y),
    vy: now.vy,
    taken: new Set(now.taken),
    time: performance.now() / 1000,
    holding,
    motion: motionEnabled.value,
    trail,
    crashed: false,
    dark: false,
    glow: now.glow,
    coach: area ? { ...area, color: mark() } : undefined,
  })
}

/** The flight at the tutorial's pace: each physics step takes longer in real time. */
const loop = useFixedLoop({ dt: DT / TUTORIAL_PACE, step: advance, draw })

/** While the flight stands still, the firefly hovers in place (its wings still beat). */
const idle = useFrameLoop({ tick: () => draw(1) })
watch(
  () => !loop.running.value && motionEnabled.value,
  (on) => (on ? idle.start() : idle.stop()),
  { immediate: true },
)

// A new step: it starts where the firefly is (what is on the course stays where it is).
watch(
  () => tutorial.value.index,
  () => {
    loop.pause()
    holding = false
    practice = beginStep(practice.run)
    previous = practice.run
    draw(1)
    if (tutorial.value.done) markTutorialDone('caveflyer')
  },
)

/** A step that waits for the flight: a press counts and starts (or continues) it. */
const flying = computed(() => current.value?.kind === 'event')

/** A phone held sideways (where it cannot be locked upright): the flight waits under a note. */
let sideways = false
function onSideways(on: boolean): void {
  sideways = on
  if (on) pause()
}

function onHold(): void {
  if (!flying.value || sideways) return
  holding = true
  const pressed = press(practice)
  practice = pressed.practice
  if (report([pressed.event])) return
  loop.start()
}

function onRelease(): void {
  holding = false
}

function pause(): void {
  holding = false
  loop.pause()
  draw(1)
}

function onKeydown(event: KeyboardEvent): void {
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
  if (key === ' ' || key === 'ArrowUp') {
    // Space on a focused button presses that button instead.
    if (key === ' ' && event.target instanceof Element && event.target.closest('button, a')) return
    event.preventDefault()
    if (!event.repeat) onHold()
    return
  }
  if (key === 'p' || key === 'Escape') {
    event.preventDefault()
    pause()
  }
}

function onKeyup(event: KeyboardEvent): void {
  if (event.key === ' ' || event.key === 'ArrowUp') onRelease()
}

function onHidden(): void {
  if (document.hidden) pause()
}

onMounted(() => {
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('keyup', onKeyup)
  window.addEventListener('blur', pause)
  document.addEventListener('visibilitychange', onHidden)
  draw(1)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('keyup', onKeyup)
  window.removeEventListener('blur', pause)
  document.removeEventListener('visibilitychange', onHidden)
  loop.pause()
  idle.stop()
})

// ---------------------------------------------------------------------------
// Coach

function onNext(): void {
  tutorial.value = nextStep(FLYER_TUTORIAL, tutorial.value)
}

function skip(): void {
  markTutorialDone('caveflyer')
  void returnTo(router, { name: 'caveflyer' })
}

/** Nothing to do until *Next* (or the end): the flight is frozen. */
const frozen = computed(() => !flying.value)
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('caveflyer.name') })" :back-to="{ name: 'caveflyer' }" />

  <main class="play">
    <GameBackdrop game="caveflyer" />
    <FlyerField ref="field" @hold="onHold" @release="onRelease" @multitouch="pause">
      <div class="hud" aria-hidden="true">
        <span class="hud__panel">
          <small>{{ t('caveflyer.play.drops') }}</small>
          <strong class="tabular">
            <svg class="hud__drop" viewBox="-6 -10 12 16"><path d="M0 -9 C2 -5 5 -2 5 1 A5 5 0 0 1 -5 1 C-5 -2 -2 -5 0 -9 Z" /></svg>{{ formatNumber(drops) }}
          </strong>
        </span>
      </div>
      <div v-if="frozen" class="frozen" role="img" :aria-label="t('common.paused')">
        <AppIcon name="pause" :size="64" />
      </div>
      <p v-else-if="!loop.running.value" class="field-note">
        <span>{{ t('caveflyer.play.start') }}</span>
      </p>
    </FlyerField>
    <TutorialCoach
      :step="tutorial.index + 1"
      :total="FLYER_TUTORIAL.steps.length"
      :text="current ? t(current.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="current?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t('caveflyer.variants.endless') })"
      @next="onNext"
      @skip="skip"
      @play="router.replace({ name: 'caveflyer-play', params: { variant: 'endless' }, query: { new: '1' } })"
      @menu="returnTo(router, { name: 'caveflyer' })"
    />
  </main>
  <FlyerUpright @change="onSideways" />
</template>

<style scoped>
.play {
  display: flex;
  /* A fixed height (not a share of the page): the coach grows, the field gives way. */
  flex: none;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  max-width: var(--content-max);
  min-height: 0;
  margin: 0 auto;
  padding: var(--space-2) max(var(--space-3), env(safe-area-inset-right))
    max(var(--space-3), env(safe-area-inset-bottom)) max(var(--space-3), env(safe-area-inset-left));
  /* The field takes what the bar and the coach leave. */
  height: calc(100dvh - var(--appbar-height) - env(safe-area-inset-top));
}

.hud {
  position: absolute;
  top: var(--space-2);
  left: var(--space-2);
  display: flex;
  pointer-events: none;
  color: #eef7ff;
}

/* A plaque of dark glass with a pale rim, as in the game. */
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
}

.hud__drop {
  width: 10px;
  height: 14px;
  fill: #8ff3ff;
}

/* Frozen between the steps: a large pause sign in the middle, see-through over the cave. */
.frozen {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
}

.frozen :deep(svg) {
  box-sizing: content-box;
  width: min(22%, 96px);
  height: auto;
  padding: min(6%, 26px);
  border-radius: 50%;
  background: rgb(0 0 0 / 35%);
  color: rgb(255 255 255 / 90%);
}

/* Waiting for the first press of a step; touches go through to the field. */
.field-note {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: end center;
  margin: 0;
  padding: var(--space-4) var(--space-4) 8%;
  pointer-events: none;
}

.field-note span {
  max-width: 20em;
  padding: var(--space-2) var(--space-3);
  border: 1px solid rgb(170 225 255 / 40%);
  border-radius: 12px;
  background: linear-gradient(rgb(18 38 60 / 88%), rgb(6 14 24 / 88%));
  color: #fff6d6;
  font-weight: 700;
  text-align: center;
}

.play :deep(.coach) {
  flex: none;
  max-width: 560px;
}
</style>
