<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppIcon from '@/components/AppIcon.vue'
import GameBackdrop from '@/components/GameBackdrop.vue'
import TutorialCoach from '@/components/TutorialCoach.vue'
import { useFrameLoop } from '@/core/frameLoop'
import { t } from '@/core/i18n'
import { isTypingTarget } from '@/core/input'
import { returnTo } from '@/core/navigation'
import { lockPortrait } from '@/core/orientation'
import { motionEnabled, resolvedTheme } from '@/core/theme'
import { createTiltSensor, requestTiltPermission, rotate, screenAngle, screenTilt, tiltSupport, type Tilt } from '@/core/tilt'
import { showToast } from '@/core/toast'
import { currentStep, markTutorialDone, nextStep, reportEvent, startTutorial, type TutorialState } from '@/core/tutorial'
import { useFixedLoop } from '@/core/useFixedLoop'
import { bumpVibration, fallVibration, goalVibration } from './haptics'
import { DT, FALL_STEPS, step, type MazeEvent, type MazeRun } from './logic/physics'
import { coachCells, MAZE_TUTORIAL, settle, TUTORIAL_PACE, TUTORIAL_SEED, tutorialMaze, tutorialStart } from './logic/tutorial'
import MazeField, { type Rotation } from './MazeField.vue'
import { controlOf, mazeSettings, RANGE, sensitivityOf } from './settings'

/**
 * The Tilt Maze tutorial (plan 28): a small hand-made maze with one flag and one hole, rolled a
 * little slower than the game and frozen between the steps. The same controls as the game –
 * tilt where the device can, otherwise drag on the board or the arrow keys. A fall puts the
 * ball back at the flag, as in the game; nothing is lost. While the game is frozen for an
 * explanation, a pause sign lies over the board. Saves nothing (no game, no time, no stats).
 */
const router = useRouter()

/** Without a reading this long after starting, the device has no tilt sensor. */
const SENSOR_TIMEOUT_MS = 1200
/** Keyboard: how fast a held arrow key tilts fully (seconds). */
const KEY_RAMP_S = 0.15

const maze = tutorialMaze()
const tutorial = ref<TutorialState>(startTutorial())
const current = computed(() => currentStep(MAZE_TUTORIAL, tutorial.value))
const target = computed(() => (current.value?.target?.kind === 'control' ? current.value.target.id : undefined))
const field = ref<InstanceType<typeof MazeField> | null>(null)

/** The run is not reactive (60 steps a second); the HUD gets `falls`. */
let run: MazeRun = tutorialStart(maze)
let previous = run
let wonAt: number | null = null
const falls = ref(0)

// ---------------------------------------------------------------------------
// Controls: tilt, touch stick, keyboard (as in the game).

const control = computed(() => controlOf(mazeSettings.value.control))
const coarsePointer = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
const useTilt = ref(
  control.value === 'tilt'
    ? tiltSupport() !== 'unavailable'
    : control.value === 'auto' && coarsePointer && tiltSupport() !== 'unavailable',
)
const sensor = createTiltSensor({ range: RANGE[sensitivityOf(mazeSettings.value.sensitivity)] })
let sensorTimer: ReturnType<typeof setTimeout> | undefined
const rotation = ref<Rotation>(0)

let stickTilt: Tilt | null = null
const keys = new Set<string>()
let keyTilt: Tilt = { x: 0, y: 0 }

const KEY_DIRS: Record<string, Tilt> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
}

function updateKeyTilt(): Tilt {
  let x = 0
  let y = 0
  for (const key of keys) {
    x += KEY_DIRS[key]?.x ?? 0
    y += KEY_DIRS[key]?.y ?? 0
  }
  const aim = rotate({ x: Math.sign(x), y: Math.sign(y) }, -rotation.value)
  const k = Math.min(1, DT / KEY_RAMP_S)
  keyTilt = { x: keyTilt.x + (aim.x - keyTilt.x) * k, y: keyTilt.y + (aim.y - keyTilt.y) * k }
  if (Math.abs(keyTilt.x) < 1e-3 && Math.abs(keyTilt.y) < 1e-3) keyTilt = { x: 0, y: 0 }
  return keyTilt
}

function inputTilt(): Tilt {
  const fromKeys = updateKeyTilt()
  if (stickTilt) return stickTilt
  if (fromKeys.x || fromKeys.y) return fromKeys
  if (useTilt.value) {
    const device = sensor.read()
    if (device) return screenTilt(device, screenAngle(), rotation.value)
  }
  return { x: 0, y: 0 }
}

// ---------------------------------------------------------------------------
// The mark colour (`--color-mark`), read again when the theme changes.

let markColor: string | null = null
watch(resolvedTheme, () => (markColor = null), { flush: 'post' })
function mark(): string {
  markColor ??= getComputedStyle(document.documentElement).getPropertyValue('--color-mark').trim() || '#fbbf24'
  return markColor
}

// ---------------------------------------------------------------------------
// The game loop

/** Tells the tutorial; `true` when a step was completed (the game freezes). */
function report(events: MazeEvent[]): boolean {
  const before = tutorial.value.index
  for (const event of events) tutorial.value = reportEvent(MAZE_TUTORIAL, tutorial.value, event)
  return tutorial.value.index !== before
}

function advance(): boolean {
  if (run.won) return false
  const outcome = step(run, maze, inputTilt())
  previous = run
  run = outcome.run
  for (const event of outcome.events) {
    if (event.kind === 'bump') bumpVibration(event.speed)
    else if (event.kind === 'fall') {
      fallVibration()
      falls.value = run.falls
      tutorial.value = { ...tutorial.value, nudge: 'tiltmaze.tutorial.fell', praised: false }
    } else if (event.kind === 'goal') {
      goalVibration()
      wonAt = performance.now()
    }
  }
  return !report(outcome.events) && !run.won
}

function draw(alpha: number): void {
  const now = run
  const before = previous
  const lerp = (a: number, b: number) => a + (b - a) * alpha
  const moving = before.falling === 0 && now.falling === 0
  const cells = coachCells(target.value, maze)
  field.value?.draw({
    ball: moving ? { x: lerp(before.x, now.x), y: lerp(before.y, now.y) } : { x: now.x, y: now.y },
    falling: now.falling > 0 ? 1 - now.falling / FALL_STEPS : 0,
    hole: { x: now.holeX, y: now.holeY },
    checkpoint: now.checkpoint,
    time: performance.now() / 1000,
    won: wonAt === null ? null : (performance.now() - wonAt) / 1000,
    motion: motionEnabled.value,
    coach: cells.length > 0 ? { cells, color: mark() } : undefined,
  })
}

/** The game at the tutorial's pace: each physics step takes longer in real time. */
const loop = useFixedLoop({ dt: DT / TUTORIAL_PACE, step: advance, draw })

/** While the game stands still, frames are still drawn (the goal's pulse, the win). */
const idle = useFrameLoop({ tick: () => draw(1) })
watch(
  () => !loop.running.value && motionEnabled.value,
  (on) => (on ? idle.start() : idle.stop()),
  { immediate: true },
)

/** A step that waits for the ball: the first tap or key starts it. */
const rolling = computed(() => current.value?.kind === 'event')

function fallBackToTouch(message: string): void {
  useTilt.value = false
  sensor.stop()
  showToast(message, 4500)
}

let asking = false

/** Start or continue (a tap on the board, a key). With tilt: asks, then calibrates. */
async function begin(): Promise<void> {
  if (!rolling.value || run.won || loop.running.value || asking) return
  if (useTilt.value) {
    // Must be asked inside the tap (iOS); a second tap while it is open does nothing.
    asking = true
    const permission = await requestTiltPermission()
    asking = false
    if (permission === 'denied') fallBackToTouch(t('tiltmaze.play.denied'))
    else if (permission === 'unavailable') fallBackToTouch(t('tiltmaze.play.noSensor'))
    if (!rolling.value || loop.running.value) return
  }
  if (useTilt.value) {
    sensor.start()
    sensor.calibrate()
    clearTimeout(sensorTimer)
    sensorTimer = setTimeout(() => {
      if (useTilt.value && !sensor.receiving) fallBackToTouch(t('tiltmaze.play.noSensor'))
    }, SENSOR_TIMEOUT_MS)
  }
  loop.start()
}

function pause(): void {
  stickTilt = null
  keys.clear()
  keyTilt = { x: 0, y: 0 }
  loop.pause()
  sensor.stop()
  draw(1)
}

// A new step: the ball lies still where it is; the game waits for the player.
watch(
  () => tutorial.value.index,
  () => {
    loop.pause()
    sensor.stop()
    run = settle(run)
    previous = run
    keyTilt = { x: 0, y: 0 }
    draw(1)
    if (tutorial.value.done) markTutorialDone('tiltmaze')
  },
)

function onTap(): void {
  void begin()
}

function onStick(tilt: Tilt | null): void {
  stickTilt = tilt
}

function onRotation(deg: Rotation): void {
  rotation.value = deg
  pause()
}

function onKeydown(event: KeyboardEvent): void {
  if (event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target)) return
  const element = event.target instanceof Element ? event.target : null
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
  if (key in KEY_DIRS) {
    event.preventDefault()
    keys.add(key)
    void begin()
    return
  }
  if ((key === ' ' || key === 'Enter') && !element?.closest('button, a')) {
    event.preventDefault()
    void begin()
    return
  }
  if (key === 'p' || key === 'Escape') {
    event.preventDefault()
    pause()
  }
}

function onKeyup(event: KeyboardEvent): void {
  keys.delete(event.key.length === 1 ? event.key.toLowerCase() : event.key)
}

function onHidden(): void {
  if (document.hidden) pause()
}

let unlockOrientation: () => void = () => {}

onMounted(() => {
  // The tilt needs a fixed orientation, as in the game.
  unlockOrientation = lockPortrait()
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('keyup', onKeyup)
  window.addEventListener('blur', pause)
  document.addEventListener('visibilitychange', onHidden)
  draw(1)
})

onBeforeUnmount(() => {
  unlockOrientation()
  clearTimeout(sensorTimer)
  loop.pause()
  idle.stop()
  sensor.stop()
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('keyup', onKeyup)
  window.removeEventListener('blur', pause)
  document.removeEventListener('visibilitychange', onHidden)
})

// ---------------------------------------------------------------------------
// Coach

function onNext(): void {
  tutorial.value = nextStep(MAZE_TUTORIAL, tutorial.value)
}

function skip(): void {
  markTutorialDone('tiltmaze')
  void returnTo(router, { name: 'tiltmaze' })
}

/** Nothing to do until *Next* (or the end): the game is frozen. */
const frozen = computed(() => !rolling.value)

const note = computed(() => {
  if (!rolling.value || loop.running.value) return ''
  if (useTilt.value) return t('tiltmaze.play.startTilt')
  return coarsePointer ? t('tiltmaze.play.startTouch') : t('tiltmaze.play.startKeys')
})
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('tiltmaze.name') })" :back-to="{ name: 'tiltmaze' }" />

  <main class="play">
    <GameBackdrop game="tiltmaze" />
    <MazeField
      ref="field"
      :maze="maze"
      :seed="TUTORIAL_SEED"
      :theme="resolvedTheme"
      :stick-enabled="true"
      @tap="onTap"
      @stick="onStick"
      @multitouch="pause"
      @rotation="onRotation"
    >
      <template #hud="{ side }">
        <div class="hud" :class="{ 'hud--side': side }">
          <span class="hud__item">
            <small>{{ t('tiltmaze.play.falls') }}</small>
            <strong class="tabular">{{ falls }}</strong>
          </span>
          <!-- How to start, above the board (on it, it would cover the ball or the goal). -->
          <p v-if="note && !frozen" class="hud__note">{{ note }}</p>
        </div>
      </template>
      <div v-if="frozen" class="frozen" role="img" :aria-label="t('common.paused')">
        <AppIcon name="pause" :size="64" />
      </div>
    </MazeField>
    <TutorialCoach
      :step="tutorial.index + 1"
      :total="MAZE_TUTORIAL.steps.length"
      :text="current ? t(current.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="current?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t('difficulty.easy') })"
      @next="onNext"
      @skip="skip"
      @play="router.replace({ name: 'tiltmaze-play', query: { new: 'easy' } })"
      @menu="returnTo(router, { name: 'tiltmaze' })"
    />
  </main>
</template>

<style scoped>
.play {
  --maze-plaque: linear-gradient(#f3dba0, #d7b467);
  --maze-plaque-edge: #9c7a35;
  --maze-plaque-text: #3a2608;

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
  /* The board takes what the bar and the coach leave. */
  height: calc(100dvh - var(--appbar-height) - env(safe-area-inset-top));
}

:root[data-theme='dark'] .play {
  --maze-plaque: linear-gradient(#5a4220, #3a2911);
  --maze-plaque-edge: #a7854a;
  --maze-plaque-text: #f6e4bd;
}

.hud {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
  padding: 0 2px var(--space-1);
}

.hud--side {
  flex-direction: column;
  align-items: stretch;
  padding: 0 var(--space-2) 0 0;
}

/* A small brass plaque on the wood, as in the game. */
.hud__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 4.4em;
  padding: 2px 10px 3px;
  border: 1px solid var(--maze-plaque-edge);
  border-radius: 8px;
  background: var(--maze-plaque);
  color: var(--maze-plaque-text);
  box-shadow: 0 1px 0 rgb(255 255 255 / 35%) inset, 0 1px 3px rgb(0 0 0 / 25%);
}

.hud__item small {
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  opacity: 0.8;
}

.hud__item strong {
  font-size: var(--text-md);
  font-weight: 800;
  line-height: 1.15;
}

/* Frozen between the steps: a large pause sign in the middle, see-through over the maze. */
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

/* Waiting for the first tap or key of a step. */
.hud__note {
  flex: 1;
  margin: 0;
  padding: 3px 10px;
  border: 1px solid rgb(255 230 180 / 55%);
  border-radius: 8px;
  background: rgb(40 22 6 / 86%);
  color: #fff3d6;
  font-size: var(--text-xs);
  font-weight: 700;
  line-height: 1.25;
  text-align: center;
}

.play :deep(.coach) {
  flex: none;
  max-width: 560px;
}
</style>
