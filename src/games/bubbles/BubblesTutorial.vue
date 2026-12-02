<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppIcon from '@/components/AppIcon.vue'
import ArcadeMain from '@/components/ArcadeMain.vue'
import TutorialCoach from '@/components/TutorialCoach.vue'
import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { returnTo } from '@/core/navigation'
import { motionEnabled } from '@/core/theme'
import { currentStep, markTutorialDone, nextStep, reportEvent, startTutorial, type TutorialState } from '@/core/tutorial'
import BubblesBoard, { type Flight, type Ghost } from './BubblesBoard.vue'
import { hold, pushRow, swap, type BubblesRun, type ShotResult } from './logic/engine'
import { centre, type Parity } from './logic/grid'
import { clampAngle } from './logic/trace'
import { BUBBLES_TUTORIAL, shotEvent, tutorialShot, tutorialStart } from './logic/tutorial'
import { chosenAimLine, chosenControls } from './options'
import { bubblesSettings } from './settings'
import SpaceBackdrop from './SpaceBackdrop.vue'

/**
 * The Bubbles tutorial (plan 28): the real board, aiming and shots on a hand-made field with
 * a fixed order of bubbles. A step that waits for a shot lets you aim and shoot; a guided
 * shot that misses goes back to the step's start, and in the practice step a shot that would
 * end the game goes back to the last pop – no game over. Between the steps the field is
 * frozen under a pause sign. Saves nothing (no run, no score, no statistics).
 */
const router = useRouter()
/** How long a missed guided shot stays on the field before it is taken back. */
const RETRY_MS = 900
const GHOST_MS = 1000

const run = shallowRef<BubblesRun>(tutorialStart())
/** What the board shows: the field before a shot until the bubble has landed. */
const view = shallowRef<Pick<BubblesRun, 'cells' | 'parity'>>(run.value)
const tutorial = ref<TutorialState>(startTutorial())
const step = computed(() => currentStep(BUBBLES_TUTORIAL, tutorial.value))
/** The run as the step began or – practising – at its last pop: a miss goes back to it. */
let checkpoint: BubblesRun = run.value
/** Pops in the current step. */
let pops = 0

const angle = ref(90)
const keyboardAim = ref(false)
const flight = shallowRef<Flight | null>(null)
const ghosts = ref<Ghost[]>([])
const pushKey = ref(0)
/** A missed guided shot waits a moment before it is taken back. */
const retrying = ref(false)
let pending: { outcome: ShotResult; parity: Parity } | null = null
let ids = 0

const timers = new Set<ReturnType<typeof setTimeout>>()
function later(fn: () => void, ms: number): void {
  const id = setTimeout(() => {
    timers.delete(id)
    fn()
  }, ms)
  timers.add(id)
}

const frozen = computed(() => step.value?.kind !== 'event')
const locked = computed(() => frozen.value || flight.value !== null || retrying.value)
/** The free practice step (no target): swap and hold work as in the game. */
const practising = computed(() => step.value?.kind === 'event' && !step.value.target)
const coachCells = computed(() => (step.value?.target?.kind === 'cells' ? step.value.target.cells : []))
const coachLine = computed(() => step.value?.target?.kind === 'control' && step.value.target.id === 'line')

function onShoot(at: number): void {
  if (locked.value) return
  const outcome = tutorialShot(run.value, at)
  if (outcome.cell < 0) return
  pending = { outcome, parity: run.value.parity }
  flight.value = { id: ++ids, points: outcome.path, value: outcome.shot }
}

function restore(): void {
  run.value = checkpoint
  view.value = checkpoint
}

function onLanded(): void {
  const done = pending
  pending = null
  flight.value = null
  if (!done) return
  const { outcome, parity } = done
  run.value = outcome.run
  view.value = outcome.run
  const added: Ghost[] = [
    ...outcome.popped.map((b, i) => ({ id: ++ids, ...centre(b.cell, parity), value: b.value, kind: 'pop' as const, delay: i * 22 })),
    ...outcome.fallen.map((b, i) => ({ id: ++ids, ...centre(b.cell, parity), value: b.value, kind: 'fall' as const, delay: 80 + (i % 6) * 30 })),
  ]
  if (added.length > 0 && motionEnabled.value) {
    ghosts.value = [...ghosts.value, ...added]
    const gone = new Set(added.map((g) => g.id))
    later(() => (ghosts.value = ghosts.value.filter((g) => !gone.has(g.id))), GHOST_MS)
  }

  const event = shotEvent(outcome, pops)
  const before = tutorial.value.index
  const guided = step.value?.target !== undefined
  tutorial.value = reportEvent(BUBBLES_TUTORIAL, tutorial.value, event)
  if (tutorial.value.index !== before) return
  if (guided) {
    // Not what the step asked for: a moment to see where it went, then back to the start.
    retrying.value = true
    tutorial.value = { ...tutorial.value, nudge: 'bubbles.tutorial.retry', praised: false }
    later(() => {
      retrying.value = false
      restore()
    }, RETRY_MS)
    return
  }
  if (outcome.run.over) {
    // The field reached the line (or is empty): back to the last pop – no game over here.
    retrying.value = true
    tutorial.value = { ...tutorial.value, nudge: 'bubbles.tutorial.line', praised: false }
    later(() => {
      retrying.value = false
      restore()
    }, RETRY_MS)
    return
  }
  if (outcome.popped.length > 0) {
    pops = event.pops
    checkpoint = outcome.run
    tutorial.value = { ...tutorial.value, nudge: null }
  }
}

// A new step: it starts from the field as it is. The ceiling step shows a row coming in.
watch(
  () => tutorial.value.index,
  () => {
    if (coachLine.value) {
      run.value = pushRow(run.value)
      view.value = run.value
      pushKey.value++
    }
    checkpoint = run.value
    pops = 0
    if (tutorial.value.done) markTutorialDone('bubbles')
  },
)

function onSwap(): void {
  if (!locked.value && practising.value) run.value = swap(run.value)
}

function onHold(): void {
  if (!locked.value && practising.value) run.value = hold(run.value)
}

function onKeydown(event: KeyboardEvent): void {
  const target = event.target instanceof Element ? event.target : null
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key
  const by = event.shiftKey ? 0.5 : 2
  if (key === 'ArrowLeft' || key === 'ArrowRight') {
    event.preventDefault()
    keyboardAim.value = true
    angle.value = clampAngle(angle.value + (key === 'ArrowLeft' ? by : -by))
  } else if (key === ' ' || key === 'Enter' || key === 'ArrowUp') {
    // Space / Enter on a focused button presses that button instead.
    if (key !== 'ArrowUp' && target?.closest('button')) return
    event.preventDefault()
    onShoot(angle.value)
  } else if (key === 'x') onSwap()
  else if (key === 'c') onHold()
}
onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  timers.forEach(clearTimeout)
})

function onNext(): void {
  tutorial.value = nextStep(BUBBLES_TUTORIAL, tutorial.value)
}

function skip(): void {
  markTutorialDone('bubbles')
  void returnTo(router, { name: 'bubbles' })
}
</script>

<template>
  <SpaceBackdrop />
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('bubbles.name') })" :back-to="{ name: 'bubbles' }" />

  <ArcadeMain>
    <section class="hud">
      <div class="hud__stat bx-panel">
        <span class="bx-label">{{ t('common.score') }}</span>
        <strong class="hud__value bx-value tabular">{{ formatNumber(run.score) }}</strong>
      </div>
    </section>
    <div class="board-wrap">
      <BubblesBoard
        v-model:angle="angle"
        :cells="view.cells"
        :parity="view.parity"
        :marked="[]"
        :current="run.current"
        :next="run.next"
        :held="run.held"
        :symbols="bubblesSettings.symbols"
        :aim-mode="chosenAimLine"
        :controls="chosenControls"
        :show-aim="keyboardAim"
        :locked="locked"
        :flight="flight"
        :ghosts="ghosts"
        :push-key="pushKey"
        :danger="false"
        :coach="coachCells"
        :coach-line="coachLine"
        @shoot="onShoot"
        @swap="onSwap"
        @hold="onHold"
        @landed="onLanded"
      />
      <div v-if="frozen && !tutorial.done" class="frozen" role="img" :aria-label="t('common.paused')">
        <AppIcon name="pause" :size="64" />
      </div>
    </div>
    <p class="hint bx-panel">{{ t(`bubbles.play.hint.${chosenControls}`) }} · {{ t('bubbles.play.keys') }}</p>
    <TutorialCoach
      :step="tutorial.index + 1"
      :total="BUBBLES_TUTORIAL.steps.length"
      :text="step ? t(step.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="step?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t('bubbles.variants.endless') })"
      @next="onNext"
      @skip="skip"
      @play="router.replace({ name: 'bubbles-play', params: { variant: 'endless' }, query: { new: '1' } })"
      @menu="returnTo(router, { name: 'bubbles' })"
    />
  </ArcadeMain>
</template>

<style src="./console.css"></style>

<style scoped>
.hud {
  display: flex;
  justify-content: center;
  width: min(100%, 480px);
}

.hud__stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 8rem;
  padding: var(--space-1) var(--space-3);
}

.hud__value {
  font-size: var(--text-lg);
}

.board-wrap {
  position: relative;
  /* Width-bound on phones, height-bound so the coach card fits below the field. */
  width: min(100%, 440px, calc((100dvh - 450px - env(safe-area-inset-top) - env(safe-area-inset-bottom)) * 0.64));
  min-width: min(100%, 220px);
}

/* Frozen between the steps: a large pause sign in the middle, see-through over the field. */
.frozen {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
}

.frozen :deep(svg) {
  box-sizing: content-box;
  width: 22%;
  height: auto;
  padding: 6%;
  border-radius: 50%;
  background: rgb(0 0 0 / 35%);
  color: rgb(255 255 255 / 90%);
}

.hint {
  margin: 0;
  padding: var(--space-1) var(--space-3);
  font-size: var(--text-xs);
  text-align: center;
  color: #bfefff;
}

/* Above the fixed space backdrop, like the console panels. */
:deep(.coach) {
  position: relative;
  z-index: 1;
  max-width: 520px;
}
</style>
