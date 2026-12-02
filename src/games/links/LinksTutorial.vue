<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, triggerRef } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppButton from '@/components/AppButton.vue'
import GameBackdrop from '@/components/GameBackdrop.vue'
import TutorialCoach from '@/components/TutorialCoach.vue'
import { t } from '@/core/i18n'
import { returnTo } from '@/core/navigation'
import {
  afterMove,
  currentStep,
  markTutorialDone,
  nextStep,
  offerMove,
  startTutorial,
  type TutorialState,
} from '@/core/tutorial'
import LinksBoard from './LinksBoard.vue'
import { beginStroke, coveredCells, extendStroke, isConnected, samePath, strokePaths, type Stroke } from './logic/rules'
import { LINKS_TUTORIAL, tutorialStart, type TutorialGame, type TutorialMove } from './logic/tutorial'
import { linksSettings } from './settings'

/**
 * The Links tutorial (plan 28): the real board and drawing rules on a hand-made puzzle, guided
 * step by step by the coach. A stroke is offered when it starts (a stroke on another colour is
 * refused at once, `startable`) and when it ends; a refused stroke is taken back. Saves nothing – no game,
 * no statistics, no time.
 */
const router = useRouter()

const game = ref<TutorialGame>(tutorialStart())
const tutorial = ref<TutorialState>(startTutorial())
const stroke = shallowRef<Stroke | null>(null)
const flash = ref<number | null>(null)
let flashTimer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(flashTimer))

const step = computed(() => currentStep(LINKS_TUTORIAL, tutorial.value))
const target = computed(() => step.value?.target ?? null)
const mark = computed(() => (target.value?.kind === 'cells' ? target.value.cells : null))
const spot = (id: string) => target.value?.kind === 'control' && target.value.id === id

const puzzle = computed(() => game.value.puzzle)
const shownPaths = computed<number[][]>(() => (stroke.value ? strokePaths(stroke.value) : game.value.paths))
const connected = computed(() => shownPaths.value.map((path, color) => isConnected(puzzle.value, color, path)))
const connectedCount = computed(() => connected.value.filter(Boolean).length)
const filledPercent = computed(() => Math.round((coveredCells(shownPaths.value) / (puzzle.value.size * puzzle.value.size)) * 100))

const moveOf = (current: Stroke): TutorialMove => ({ color: current.color, path: current.path.slice() })

/**
 * May a stroke start on `cell`? A tap on an empty cell starts nothing (and is no mistake); a
 * stroke on a colour the step does not ask for is refused with the nudge.
 */
function startable(cell: number): boolean {
  if (step.value?.kind !== 'act') return false
  const next = beginStroke(puzzle.value, game.value.paths, cell)
  if (!next) return true
  const offer = offerMove(LINKS_TUTORIAL, tutorial.value, moveOf(next), game.value)
  tutorial.value = offer.state
  return offer.accept
}

function onStart(cell: number): void {
  stroke.value = beginStroke(puzzle.value, game.value.paths, cell)
}

function onMove(cell: number): void {
  if (stroke.value && extendStroke(puzzle.value, stroke.value, cell)) triggerRef(stroke)
}

function pulse(color: number): void {
  flash.value = color
  clearTimeout(flashTimer)
  flashTimer = setTimeout(() => (flash.value = null), 700)
}

function onEnd(): void {
  const current = stroke.value
  stroke.value = null
  if (!current) return
  const before = game.value
  const paths = strokePaths(current)
  if (paths.every((path, color) => samePath(path, before.paths[color]!))) return
  const move = moveOf(current)
  const offer = offerMove(LINKS_TUTORIAL, tutorial.value, move, before)
  tutorial.value = offer.state
  // A refused stroke is taken back: the lines are as before it.
  if (!offer.accept) return
  const next: TutorialGame = { ...before, paths }
  game.value = next
  const wasConnected = isConnected(puzzle.value, current.color, before.paths[current.color]!)
  if (!wasConnected && isConnected(puzzle.value, current.color, paths[current.color]!)) pulse(current.color)
  tutorial.value = afterMove(LINKS_TUTORIAL, tutorial.value, move, before, next)
  if (tutorial.value.done) markTutorialDone('links')
}

function onNext(): void {
  tutorial.value = nextStep(LINKS_TUTORIAL, tutorial.value)
  if (tutorial.value.done) markTutorialDone('links')
}

function skip(): void {
  markTutorialDone('links')
  void returnTo(router, { name: 'links' })
}
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('links.name') })" back-to="/links" />

  <main class="puzzle-play">
    <GameBackdrop game="links" />
    <dl class="hud tabular">
      <div>
        <dt>{{ t('common.difficulty') }}</dt>
        <dd class="hud__level">{{ t('common.tutorial.title') }}</dd>
      </div>
      <div>
        <dt>{{ t('links.play.connected') }}</dt>
        <dd>{{ connectedCount }} / {{ puzzle.endpoints.length }}</dd>
      </div>
      <div>
        <dt>{{ t('links.play.filled') }}</dt>
        <dd>{{ filledPercent }} %</dd>
      </div>
    </dl>

    <div class="board-wrap">
      <LinksBoard
        :size="puzzle.size"
        :endpoints="puzzle.endpoints"
        :paths="shownPaths"
        :connected="connected"
        :show-labels="linksSettings.showLabels"
        :flash="flash"
        :mark="mark"
        :startable="startable"
        :disabled="step?.kind !== 'act'"
        @start="onStart"
        @move="onMove"
        @end="onEnd"
      />
    </div>

    <TutorialCoach
      :step="tutorial.index + 1"
      :total="LINKS_TUTORIAL.steps.length"
      :text="step ? t(step.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="step?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t('difficulty.easy') })"
      @next="onNext"
      @skip="skip"
      @play="router.replace({ name: 'links-play', query: { new: 'easy' } })"
      @menu="returnTo(router, { name: 'links' })"
    />
    <div v-if="spot('tools')" class="toolbar toolbar--spot" aria-hidden="true">
      <AppButton class="toolbar__undo" icon="undo" tabindex="-1" :label="t('links.play.undo')" />
      <AppButton icon="hint" tabindex="-1">{{ t('common.hint') }}</AppButton>
    </div>
  </main>
</template>

<style scoped>
.hud {
  gap: var(--space-5);
  margin: 0;
}

.hud div {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.hud dt {
  font-size: var(--text-xs);
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.hud dd {
  margin: 0;
  font-size: var(--text-lg);
  font-weight: 800;
}

.hud .hud__level {
  font-size: var(--text-md);
  line-height: 1.6;
  color: var(--game-links);
}

.board-wrap {
  width: min(100%, 420px, calc(100dvh - 380px - env(safe-area-inset-top) - env(safe-area-inset-bottom)));
  min-width: min(100%, 240px);
}

/* The buttons the coach points at: the shared mark colour, steady (plan 28 §11.1). */
.toolbar--spot > * {
  outline: 3px solid var(--color-mark);
  outline-offset: 3px;
  pointer-events: none;
}

.toolbar > .toolbar__undo {
  flex: none;
  width: var(--tap-min);
  padding: 0;
}
</style>
