<script setup lang="ts">
import { computed, ref } from 'vue'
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
import type { Pour } from './boardTypes'
import { isComplete, pour } from './logic/rules'
import { solve } from './logic/solver'
import { TUTORIAL_PUZZLE, tutorialStart, undoLast, WATERSORT_TUTORIAL, type TutorialGame, type TutorialMove } from './logic/tutorial'
import { CAPACITY } from './logic/types'
import { waterSortSettings } from './settings'
import WaterSortBoard from './WaterSortBoard.vue'

/**
 * The Water Sort tutorial (plan 28): the real tubes and rules on a hand-made position, guided
 * step by step by the coach. Picking up a tube is a selection on the board; only the pour is
 * checked by the script. Saves nothing – no game, no statistics, no time.
 */
const router = useRouter()

const game = ref<TutorialGame>(tutorialStart())
const tutorial = ref<TutorialState>(startTutorial())
const selected = ref<number | null>(null)
const hint = ref<{ from: number; to: number } | null>(null)
const poured = ref<Pour | null>(null)
const refused = ref<{ tube: number; key: number } | null>(null)
let animationKey = 0

const step = computed(() => currentStep(WATERSORT_TUTORIAL, tutorial.value))
const acting = computed(() => step.value?.kind === 'act')
const target = computed(() => step.value?.target ?? null)
/** The tubes of the step's pour, or of a hint. */
const marked = computed(() => {
  const tubes = target.value?.kind === 'cells' ? [...target.value.cells] : []
  if (hint.value) tubes.push(hint.value.from, hint.value.to)
  return tubes
})
const spot = (id: string) => target.value?.kind === 'control' && target.value.id === id
const sorted = computed(() => game.value.tubes.filter(isComplete).length)

/** Offers a move to the script; applies it when accepted. */
function play(move: TutorialMove): boolean {
  const current = game.value
  const offer = offerMove(WATERSORT_TUTORIAL, tutorial.value, move, current)
  tutorial.value = offer.state
  if (!offer.accept) return false
  let next: TutorialGame
  if (move === 'undo') {
    const last = current.history[current.history.length - 1]!
    next = undoLast(current)
    poured.value = { to: last.from, amount: last.amount, key: ++animationKey }
  } else {
    const step = pour(current.tubes, move)
    if (!step) return false
    next = { tubes: step.tubes, history: [...current.history, step.move] }
    poured.value = { from: move.from, to: move.to, amount: step.move.amount, key: ++animationKey }
  }
  game.value = next
  selected.value = null
  hint.value = null
  tutorial.value = afterMove(WATERSORT_TUTORIAL, tutorial.value, move, current, next)
  if (tutorial.value.done) markTutorialDone('watersort')
  return true
}

/** The same taps as in a real game: pick up a tube, then tap where to pour. */
function onSelect(tube: number): void {
  if (!acting.value) return
  const tubes = game.value.tubes
  const from = selected.value
  if (from === null) {
    if (tubes[tube]!.length > 0) selected.value = tube
    return
  }
  if (from === tube) {
    selected.value = null
    return
  }
  const legal = pour(tubes, { from, to: tube }) !== null
  if (legal) {
    // A pour the rules allow but the step does not: the coach says why, the tube is put down.
    if (!play({ from, to: tube })) selected.value = null
    return
  }
  if (tubes[tube]!.length > 0 && tubes[tube]!.length < CAPACITY && !isComplete(tubes[tube]!)) {
    // Not allowed onto this tube – but the player probably wants to pick it up instead.
    selected.value = tube
    return
  }
  refused.value = { tube, key: ++animationKey }
  play({ from, to: tube })
}

const canUndo = computed(() => {
  const current = step.value
  return current?.kind === 'act' && !!current.allows?.('undo', game.value)
})
const canHint = computed(() => spot('toolbar'))

function requestHint(): void {
  selected.value = null
  const moves = solve(game.value.tubes)
  hint.value = moves?.[0] ?? null
  if (!hint.value) tutorial.value = { ...tutorial.value, nudge: 'watersort.tutorial.deadEnd' }
}

function onNext(): void {
  tutorial.value = nextStep(WATERSORT_TUTORIAL, tutorial.value)
  if (tutorial.value.done) markTutorialDone('watersort')
}

function skip(): void {
  markTutorialDone('watersort')
  void returnTo(router, { name: 'watersort' })
}
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('watersort.name') })" back-to="/watersort" />

  <main class="puzzle-play">
    <GameBackdrop game="watersort" />
    <div class="info" aria-live="polite">
      <p v-if="hint" class="info__hint">
        <strong>{{ t('watersort.play.hint') }}:</strong>
        {{ t('watersort.play.hintMove', { from: hint.from + 1, to: hint.to + 1 }) }}
      </p>
      <div v-else class="hud tabular">
        <div class="hud__item">
          <span class="hud__label">{{ t('common.difficulty') }}</span>
          <span class="hud__value hud__value--level">{{ t('common.tutorial.title') }}</span>
        </div>
        <div class="hud__item">
          <span class="hud__label">{{ t('watersort.play.sorted') }}</span>
          <span class="hud__value">{{ sorted }} / {{ TUTORIAL_PUZZLE.colors }}</span>
        </div>
      </div>
    </div>

    <div class="board-wrap">
      <WaterSortBoard
        :tubes="game.tubes"
        :selected="selected"
        :mark="marked"
        :poured="poured"
        :refused="refused"
        :symbols="waterSortSettings.showSymbols"
        :disabled="!acting"
        @select="onSelect"
      />
    </div>

    <TutorialCoach
      :step="tutorial.index + 1"
      :total="WATERSORT_TUTORIAL.steps.length"
      :text="step ? t(step.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="step?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t('difficulty.easy') })"
      @next="onNext"
      @skip="skip"
      @play="router.replace({ name: 'watersort-play', query: { new: 'easy' } })"
      @menu="returnTo(router, { name: 'watersort' })"
    />

    <div v-if="step" class="toolbar" :class="{ 'toolbar--spot': spot('toolbar') }">
      <AppButton icon="undo" :disabled="!canUndo" @click="play('undo')">{{ t('watersort.play.undo') }}</AppButton>
      <AppButton icon="hint" :disabled="!canHint" @click="requestHint">{{ t('common.hint') }}</AppButton>
    </div>
  </main>
</template>

<style scoped>
.info {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 52px;
  flex: none;
}

.info__hint {
  font-size: var(--text-sm);
  text-align: center;
}

.hud__value--level {
  font-size: var(--text-md);
  color: var(--game-watersort);
}

.board-wrap {
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 460px;
}

/* The buttons the coach points at: the shared mark colour, steady (plan 28 §11.1). */
.toolbar--spot > * {
  outline: 3px solid var(--color-mark);
  outline-offset: 3px;
}
</style>
