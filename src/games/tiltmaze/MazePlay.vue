<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppButton from '@/components/AppButton.vue'
import AppDialog from '@/components/AppDialog.vue'
import AppIcon from '@/components/AppIcon.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import GameBackdrop from '@/components/GameBackdrop.vue'
import ResultDialog from '@/components/ResultDialog.vue'
import { recordDaily } from '@/core/daily'
import { dialogOpen } from '@/core/dialogs'
import { formatDuration } from '@/core/format'
import { t } from '@/core/i18n'
import { returnTo } from '@/core/navigation'
import { isTypingTarget } from '@/core/input'
import { lockPortrait } from '@/core/orientation'
import { randomSeed } from '@/core/rng'
import { decodeSeed, originOf } from '@/core/seeded'
import { getVariantStats, recordFinish, recordStart } from '@/core/stats'
import { motionEnabled, resolvedTheme } from '@/core/theme'
import {
  createTiltSensor,
  requestTiltPermission,
  rotate,
  screenAngle,
  screenTilt,
  tiltSupport,
  type Tilt,
} from '@/core/tilt'
import { showToast } from '@/core/toast'
import { useFixedLoop } from '@/core/useFixedLoop'
import { createWakeLock } from '@/core/wakeLock'
import type { PlayRouteProps } from '../routes'
import { bumpVibration, fallVibration, goalVibration } from './haptics'
import { descriptor, saveSlot, type TiltMazeSave } from './index'
import { generateMaze } from './logic/maze'
import { DT, FALL_STEPS, newRun, step, timeOf, type MazeRun } from './logic/physics'
import { isDifficulty, type Difficulty, type Maze } from './logic/types'
import MazeField, { type Rotation } from './MazeField.vue'
import MazeRules from './MazeRules.vue'
import { controlOf, mazeSettings, RANGE, sensitivityOf } from './settings'

const props = defineProps<PlayRouteProps>()

const router = useRouter()

/** The goal animation plays this long before the result dialog opens (with motion). */
const RESULT_MS = 1100
/** Without a reading this long after starting, the device has no tilt sensor. */
const SENSOR_TIMEOUT_MS = 1200
/** Keyboard: how fast a held arrow key tilts fully (seconds). */
const KEY_RAMP_S = 0.15

// ---------------------------------------------------------------------------
// The game: a new maze (`?new=<difficulty>`, maybe with `&seed=`) or the saved one.

function fresh(difficulty: Difficulty, seed: number): { maze: Maze; run: MazeRun } {
  const maze = generateMaze(seed, difficulty)
  return { maze, run: newRun(maze, seed) }
}

function initialGame(): { maze: Maze; run: MazeRun } | null {
  if (isDifficulty(props.newGame)) {
    saveSlot.clear()
    return fresh(props.newGame, decodeSeed(props.seed) ?? randomSeed())
  }
  const saved = saveSlot.load()
  return saved ? { maze: generateMaze(saved.run.seed, saved.run.difficulty), run: saved.run } : null
}

const initial = initialGame()
if (props.newGame !== undefined) {
  // Drop `?new=` right away so a reload resumes this maze instead of starting another one.
  void router.replace({ name: 'tiltmaze-play' })
}

const maze = shallowRef<Maze | null>(initial?.maze ?? null)
/** The run is not reactive (60 steps a second); the HUD gets `hud`, updated when it changes. */
let current: MazeRun | null = initial?.run ?? null
let previous: MazeRun | null = current
const hud = ref({ tenths: 0, falls: current?.falls ?? 0, checkpoint: current?.checkpoint ?? -1 })
const difficulty = ref<Difficulty>(current?.difficulty ?? 'easy')
const mazeSeed = ref(current?.seed ?? 0)
const friend = computed(() => originOf('tiltmaze', mazeSeed.value)?.friend ?? null)
const bestMs = computed(() => getVariantStats('tiltmaze', difficulty.value).bestTimeMs)

const field = ref<InstanceType<typeof MazeField> | null>(null)

// ---------------------------------------------------------------------------
// Controls: tilt, touch stick, keyboard.

const control = computed(() => controlOf(mazeSettings.value.control))
const coarsePointer = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches
/** Tilt where wanted and possible (`auto`: only on touch devices with the sensor event). */
const useTilt = ref(
  control.value === 'tilt'
    ? tiltSupport() !== 'unavailable'
    : control.value === 'auto' && coarsePointer && tiltSupport() !== 'unavailable',
)
watch(control, (value) => {
  useTilt.value = value !== 'touch' && tiltSupport() !== 'unavailable' && (value === 'tilt' || coarsePointer)
})

const sensor = createTiltSensor({ range: RANGE[sensitivityOf(mazeSettings.value.sensitivity)] })
watch(
  () => mazeSettings.value.sensitivity,
  (value) => (sensor.range = RANGE[sensitivityOf(value)]),
)
let sensorTimer: ReturnType<typeof setTimeout> | undefined

/** The board is drawn turned back on a phone whose screen turned to landscape (see `MazeField`). */
const rotation = ref<Rotation>(0)

/**
 * A low landscape screen (a phone on its side): no app bar – the board takes the whole page;
 * the HUD's pause button leads to the menu (rules, back to the Tilt Maze menu).
 */
const lowScreen = () => typeof window !== 'undefined' && window.innerWidth > window.innerHeight && window.innerHeight < 600
const fullPage = ref(lowScreen())
function onResize(): void {
  fullPage.value = lowScreen()
}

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

/** Held arrow keys (screen directions, so they match what is seen on a turned board). */
function updateKeyTilt(): Tilt {
  let x = 0
  let y = 0
  for (const key of keys) {
    x += KEY_DIRS[key]?.x ?? 0
    y += KEY_DIRS[key]?.y ?? 0
  }
  const target = rotate({ x: Math.sign(x), y: Math.sign(y) }, -rotation.value)
  const k = Math.min(1, DT / KEY_RAMP_S)
  keyTilt = { x: keyTilt.x + (target.x - keyTilt.x) * k, y: keyTilt.y + (target.y - keyTilt.y) * k }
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
// Persistence – on every pause, when hidden and when leaving (not per step).

function persist(): void {
  const run = current
  if (!run || run.won || !run.started) return
  const save: TiltMazeSave = { run, elapsedMs: timeOf(run) }
  saveSlot.save(save)
}

// ---------------------------------------------------------------------------
// Dialogs and result

const menuOpen = ref(false)
const showRules = ref(false)
const confirmNew = ref(false)
const result = ref<{ timeMs: number; newBest: boolean; falls: number } | null>(null)
const showResult = ref(false)
let wonAt: number | null = null

const blocked = computed(() => maze.value === null || dialogOpen.value || result.value !== null)

/** Announced to screen readers (flags and falls). */
const announce = ref('')

// ---------------------------------------------------------------------------
// The game loop

const wakeLock = createWakeLock()

function advance(): boolean {
  const run = current
  const m = maze.value
  if (!run || !m || run.won) return false
  const outcome = step(run, m, inputTilt())
  previous = run
  current = outcome.run
  if (!run.started && outcome.run.started) recordStart('tiltmaze', outcome.run.difficulty)
  for (const event of outcome.events) {
    if (event.kind === 'bump') bumpVibration(event.speed)
    else if (event.kind === 'fall') {
      fallVibration()
      announce.value = t('tiltmaze.play.fell')
    } else if (event.kind === 'checkpoint') announce.value = t('tiltmaze.play.checkpoint', { n: event.index + 1 })
  }
  const tenths = Math.floor(timeOf(outcome.run) / 100)
  if (
    tenths !== hud.value.tenths ||
    outcome.run.falls !== hud.value.falls ||
    outcome.run.checkpoint !== hud.value.checkpoint
  ) {
    hud.value = { tenths, falls: outcome.run.falls, checkpoint: outcome.run.checkpoint }
  }
  if (outcome.run.won) {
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
  const moving = before.falling === 0 && now.falling === 0
  field.value?.draw({
    ball: moving ? { x: lerp(before.x, now.x), y: lerp(before.y, now.y) } : { x: now.x, y: now.y },
    falling: now.falling > 0 ? 1 - now.falling / FALL_STEPS : 0,
    hole: { x: now.holeX, y: now.holeY },
    checkpoint: now.checkpoint,
    time: performance.now() / 1000,
    won: wonAt === null ? null : (performance.now() - wonAt) / 1000,
    motion: motionEnabled.value,
  })
}

const loop = useFixedLoop({ dt: DT, step: advance, draw })

/** Waiting for a tap – at the start and after every pause. */
const waiting = ref(true)

/** While the game stands still, frames are still drawn for the goal's pulse and the win. */
let idleFrame = 0
function idle(): void {
  cancelAnimationFrame(idleFrame)
  draw(1)
  if (!motionEnabled.value) return
  const tick = () => {
    if (loop.running.value) return
    draw(1)
    if (waiting.value || (wonAt !== null && performance.now() - wonAt < RESULT_MS + 200)) {
      idleFrame = requestAnimationFrame(tick)
    }
  }
  idleFrame = requestAnimationFrame(tick)
}

function fallBackToTouch(message: string): void {
  useTilt.value = false
  sensor.stop()
  showToast(message, 4500)
}

/** Start or continue (a tap on the board, Space or Enter). With tilt: asks, then calibrates. */
let asking = false

async function begin(): Promise<void> {
  if (!current || current.won || blocked.value || loop.running.value || asking) return
  if (useTilt.value) {
    // Must be asked inside the tap (iOS); a second tap while it is open does nothing.
    asking = true
    const permission = await requestTiltPermission()
    asking = false
    if (permission === 'denied') fallBackToTouch(t('tiltmaze.play.denied'))
    else if (permission === 'unavailable') fallBackToTouch(t('tiltmaze.play.noSensor'))
    if (blocked.value || loop.running.value) return
  }
  if (useTilt.value) {
    sensor.start()
    sensor.calibrate()
    clearTimeout(sensorTimer)
    sensorTimer = setTimeout(() => {
      if (useTilt.value && !sensor.receiving) fallBackToTouch(t('tiltmaze.play.noSensor'))
    }, SENSOR_TIMEOUT_MS)
  }
  waiting.value = false
  cancelAnimationFrame(idleFrame)
  wakeLock.acquire()
  loop.start()
}

function pause(): void {
  stickTilt = null
  keys.clear()
  keyTilt = { x: 0, y: 0 }
  if (!loop.running.value) return
  loop.pause()
  waiting.value = true
  sensor.stop()
  wakeLock.release()
  persist()
  idle()
}

// Any dialog pauses the game (menu, rules, an update prompt …).
watch(dialogOpen, (open) => {
  if (open) pause()
})

function onTap(): void {
  if (waiting.value) void begin()
}

function onStick(tilt: Tilt | null): void {
  stickTilt = tilt
}

function onRotation(deg: Rotation): void {
  rotation.value = deg
  // The way the phone is held changed: pause, the next tap calibrates again.
  pause()
}

function finish(run: MazeRun): void {
  wonAt = performance.now()
  loop.pause()
  sensor.stop()
  wakeLock.release()
  waiting.value = false
  goalVibration()
  const timeMs = timeOf(run)
  const { newBestTime } = recordFinish('tiltmaze', run.difficulty, { timeMs })
  const day = originOf('tiltmaze', run.seed)?.daily
  if (day) recordDaily('tiltmaze', day, { value: timeMs, kind: 'time', version: descriptor.seeded?.version ?? 1, seed: run.seed })
  saveSlot.clear()
  result.value = { timeMs, newBest: newBestTime, falls: run.falls }
  idle()
  resultTimer = setTimeout(() => (showResult.value = true), motionEnabled.value ? RESULT_MS : 0)
}
let resultTimer: ReturnType<typeof setTimeout> | undefined

// ---------------------------------------------------------------------------
// Keyboard

function onKeydown(event: KeyboardEvent): void {
  if (event.ctrlKey || event.metaKey || event.altKey || dialogOpen.value) return
  if (isTypingTarget(event.target)) return
  const target = event.target instanceof Element ? event.target : null
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
  if (key in KEY_DIRS) {
    event.preventDefault()
    keys.add(key)
    if (waiting.value) void begin()
    return
  }
  if ((key === ' ' || key === 'Enter') && !target?.closest('button, a')) {
    event.preventDefault()
    if (waiting.value) void begin()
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

function onVisibilityChange(): void {
  if (document.hidden) {
    pause()
    persist()
  }
}

function onBlur(): void {
  pause()
}

function onScreenChange(): void {
  pause()
}

// ---------------------------------------------------------------------------
// Menu & dialogs

function reset(next: { maze: Maze; run: MazeRun }): void {
  clearTimeout(resultTimer)
  loop.pause()
  sensor.stop()
  wakeLock.release()
  maze.value = next.maze
  current = next.run
  previous = next.run
  difficulty.value = next.run.difficulty
  mazeSeed.value = next.run.seed
  hud.value = { tenths: 0, falls: 0, checkpoint: -1 }
  wonAt = null
  result.value = null
  showResult.value = false
  menuOpen.value = false
  confirmNew.value = false
  waiting.value = true
  saveSlot.clear()
  idle()
}

/** The same maze from the start (the daily or a shared maze too). */
function restart(): void {
  if (!maze.value || !current) return
  reset({ maze: maze.value, run: newRun(maze.value, current.seed) })
}

function startNew(): void {
  reset(fresh(difficulty.value, randomSeed()))
}

function requestNew(): void {
  if (current?.started && !current.won) {
    menuOpen.value = false
    confirmNew.value = true
  } else {
    startNew()
  }
}

function openRules(): void {
  menuOpen.value = false
  showRules.value = true
}

function recalibrate(): void {
  sensor.calibrate()
  menuOpen.value = false
  showToast(t('tiltmaze.play.recalibrated'))
}

function toMenu(): void {
  menuOpen.value = false
  showResult.value = false
  void returnTo(router, { name: 'tiltmaze' })
}

function toHome(): void {
  showResult.value = false
  void returnTo(router, { name: 'home' })
}

const timeText = computed(() => formatDuration(hud.value.tenths * 100))

const note = computed(() => {
  if (!waiting.value || result.value) return ''
  const fresh = hud.value.tenths === 0 && !current?.started
  if (useTilt.value) return fresh ? t('tiltmaze.play.startTilt') : t('tiltmaze.play.resumeTilt')
  if (!fresh) return t('tiltmaze.play.resume')
  return coarsePointer ? t('tiltmaze.play.startTouch') : t('tiltmaze.play.startKeys')
})

const resultRows = computed(() => {
  const r = result.value
  if (!r) return []
  const best = bestMs.value
  return [
    { label: t('common.time'), value: formatDuration(r.timeMs), highlight: r.newBest },
    ...(best !== undefined ? [{ label: t('common.best'), value: formatDuration(best) }] : []),
    { label: t('tiltmaze.result.falls'), value: String(r.falls) },
    { label: t('common.difficulty'), value: t(`difficulty.${difficulty.value}`) },
  ]
})

// ---------------------------------------------------------------------------
// Lifecycle

let unlockOrientation: () => void = () => {}

onMounted(() => {
  if (!current) {
    // Nothing to resume – back to the lobby.
    void router.replace({ name: 'tiltmaze' })
    return
  }
  // The tilt needs a fixed orientation (essential, WCAG 1.3.4): portrait while the maze is
  // open, lifted again when it closes.
  unlockOrientation = lockPortrait()
  window.addEventListener('resize', onResize)
  document.addEventListener('visibilitychange', onVisibilityChange)
  window.addEventListener('blur', onBlur)
  window.addEventListener('pagehide', persist)
  window.addEventListener('keydown', onKeydown)
  window.addEventListener('keyup', onKeyup)
  screen.orientation?.addEventListener?.('change', onScreenChange)
  idle()
})

onBeforeUnmount(() => {
  unlockOrientation()
  clearTimeout(resultTimer)
  clearTimeout(sensorTimer)
  cancelAnimationFrame(idleFrame)
  loop.pause()
  sensor.stop()
  wakeLock.dispose()
  persist()
  window.removeEventListener('resize', onResize)
  document.removeEventListener('visibilitychange', onVisibilityChange)
  window.removeEventListener('blur', onBlur)
  window.removeEventListener('pagehide', persist)
  window.removeEventListener('keydown', onKeydown)
  window.removeEventListener('keyup', onKeyup)
  screen.orientation?.removeEventListener?.('change', onScreenChange)
})
</script>

<template>
  <h1 v-if="fullPage" class="visually-hidden">{{ t('tiltmaze.name') }}</h1>
  <AppBar v-else :title="t('tiltmaze.name')" :back-to="{ name: 'tiltmaze' }">
    <template #actions>
      <button type="button" class="icon-btn" :aria-label="t('common.rules')" @click="showRules = true">
        <AppIcon name="info" />
      </button>
      <button
        v-if="maze"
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

  <main v-if="maze" class="play" :class="{ 'play--full': fullPage }">
    <GameBackdrop game="tiltmaze" />
    <MazeField
      ref="field"
      :maze="maze"
      :seed="mazeSeed"
      :theme="resolvedTheme"
      :stick-enabled="true"
      @tap="onTap"
      @stick="onStick"
      @multitouch="pause"
      @rotation="onRotation"
    >
      <template #hud="{ side }">
        <div class="hud" :class="{ 'hud--side': side }">
          <span class="hud__item hud__item--time">
            <small>{{ t('tiltmaze.play.time') }}</small>
            <strong class="tabular">{{ timeText }}</strong>
          </span>
          <span v-if="maze.holes.length" class="hud__item">
            <small>{{ t('tiltmaze.play.falls') }}</small>
            <strong class="tabular">{{ hud.falls }}</strong>
          </span>
          <span v-if="friend" class="hud__item hud__item--friend">
            <small>{{ t('tiltmaze.play.friend') }}</small>
            <strong class="tabular">{{ friend.result }}</strong>
          </span>
          <span v-else-if="bestMs !== undefined" class="hud__item">
            <small>{{ t('tiltmaze.play.best') }}</small>
            <strong class="tabular">{{ formatDuration(bestMs) }}</strong>
          </span>
          <button
            type="button"
            class="hud__pause"
            :aria-label="t('common.pause')"
            :disabled="result !== null"
            @click="menuOpen = true"
          >
            <AppIcon name="pause" />
          </button>
        </div>
      </template>
      <p v-if="note" class="field-note">
        <span>{{ note }}</span>
      </p>
    </MazeField>
    <p v-if="rotation === 0 && !fullPage" class="hint muted">
      {{ useTilt ? t('tiltmaze.play.hintTilt') : t('tiltmaze.play.hintTouch') }}
    </p>
    <p class="visually-hidden" aria-live="polite">{{ announce }}</p>
  </main>

  <AppDialog :open="menuOpen" :title="t('tiltmaze.pause.title')" @close="menuOpen = false">
    <div class="menu">
      <AppButton variant="primary" icon="play" block @click="menuOpen = false">
        {{ t('common.resume') }}
      </AppButton>
      <AppButton v-if="useTilt" block @click="recalibrate">{{ t('tiltmaze.play.recalibrate') }}</AppButton>
      <AppButton icon="restart" block @click="restart">{{ t('tiltmaze.pause.restart') }}</AppButton>
      <AppButton icon="info" block @click="openRules">{{ t('common.rules') }}</AppButton>
      <AppButton block @click="requestNew">{{ t('tiltmaze.pause.newGame') }}</AppButton>
      <AppButton variant="ghost" icon="back" block @click="toMenu">{{ t('tiltmaze.play.toMenu') }}</AppButton>
    </div>
  </AppDialog>

  <ConfirmDialog
    :open="confirmNew"
    :message="t('tiltmaze.pause.confirmNew')"
    :confirm-label="t('tiltmaze.pause.newGame')"
    @confirm="startNew"
    @cancel="confirmNew = false"
  />

  <ResultDialog
    :on-menu="toMenu"
    :menu-label="t('tiltmaze.play.toMenu')"
    :on-home="toHome"
    :open="showResult"
    :title="t('tiltmaze.result.title')"
    :share="
      result
        ? {
            game: 'tiltmaze',
            variant: difficulty,
            seed: mazeSeed,
            result: formatDuration(result.timeMs),
            kind: 'time',
            newBest: result.newBest,
          }
        : undefined
    "
    :rows="resultRows"
    :badge="result?.newBest ? t('common.newBest') : undefined"
  >
    <template #actions>
      <AppButton variant="primary" block @click="startNew">{{ t('tiltmaze.result.newMaze') }}</AppButton>
    </template>
  </ResultDialog>

  <AppDialog :open="showRules" :title="t('tiltmaze.rules.title')" @close="showRules = false">
    <MazeRules />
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
    max(var(--space-2), env(safe-area-inset-bottom)) max(var(--space-3), env(safe-area-inset-left));
  /* The board takes what the bar leaves. */
  height: calc(100dvh - var(--appbar-height) - env(safe-area-inset-top));
}

/* No app bar: the whole page. */
.play--full {
  /* A fixed height, not a share of the page: the board must not grow the page. */
  flex: none;
  padding-top: max(var(--space-2), env(safe-area-inset-top));
  height: 100dvh;
}

.hud {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
  padding: 0 2px var(--space-1);
}

/* Small brass plaques on the wood. */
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

.hud__item--time {
  min-width: 5.4em;
}

/* Beside the board (a wide window): the plaques one below the other, pause on top. */
.hud--side {
  flex-direction: column;
  align-items: stretch;
  padding: 0 var(--space-2) 0 0;
}

.hud--side .hud__pause {
  order: -1;
  margin-left: 0;
  align-self: flex-start;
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

.hud__item--friend strong {
  color: var(--maze-friend);
}

.hud__pause {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  margin-left: auto;
  border: 1px solid var(--maze-plaque-edge);
  border-radius: 50%;
  background: var(--maze-plaque);
  color: var(--maze-plaque-text);
  cursor: pointer;
}

.hud__pause:disabled {
  opacity: 0.5;
}

.play {
  --maze-plaque: linear-gradient(#f3dba0, #d7b467);
  --maze-plaque-edge: #9c7a35;
  --maze-plaque-text: #3a2608;
  --maze-friend: #9a1f12;
}

:root[data-theme='dark'] .play {
  --maze-plaque: linear-gradient(#5a4220, #3a2911);
  --maze-plaque-edge: #a7854a;
  --maze-plaque-text: #f6e4bd;
  --maze-friend: #ffb199;
}

/* Start / paused note over the board; taps go through to the board. */
.field-note {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  margin: 0;
  padding: var(--space-4);
  pointer-events: none;
}

.field-note span {
  max-width: 22em;
  padding: var(--space-2) var(--space-3);
  border: 1px solid rgb(255 230 180 / 55%);
  border-radius: 12px;
  background: rgb(40 22 6 / 86%);
  box-shadow: 0 6px 18px rgb(0 0 0 / 35%);
  color: #fff3d6;
  font-weight: 700;
  text-align: center;
}

.hint {
  flex: none;
  margin: 0;
  font-size: var(--text-sm);
  text-align: center;
}

/* A phone held sideways: every pixel of height goes to the board. */
@media (max-height: 520px) {
  .hint {
    display: none;
  }
}

.menu {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
</style>
