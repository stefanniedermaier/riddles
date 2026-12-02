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
import CrownsBoard from './CrownsBoard.vue'
import { createGeometry } from './logic/geometry'
import { blockedCells, countCrowns } from './logic/rules'
import {
  applyMove,
  CROWNS_TUTORIAL,
  isTutorialSolved,
  tapped,
  tutorialStart,
  type TutorialGame,
  type TutorialMove,
} from './logic/tutorial'
import type { CellState } from './logic/types'
import { crownsSettings } from './settings'

/**
 * The Stars tutorial (plan 28): the real board and rules on a hand-made 5×5 puzzle, guided step
 * by step by the coach. Tap and drag work as in a real game. Saves nothing – no game, no
 * statistics, no time.
 */
const router = useRouter()

const game = ref<TutorialGame>(tutorialStart())
const tutorial = ref<TutorialState>(startTutorial())

const geo = createGeometry(game.value.puzzle.size, game.value.puzzle.regions)
const step = computed(() => currentStep(CROWNS_TUTORIAL, tutorial.value))
const target = computed(() => step.value?.target ?? null)
const mark = computed(() => (target.value?.kind === 'cells' ? target.value.cells : null))
const spot = (id: string) => target.value?.kind === 'control' && target.value.id === id
const blocked = computed(() => (crownsSettings.value.autoMark ? blockedCells(geo, game.value.cells) : null))
const solved = computed(() => isTutorialSolved(game.value))

function play(move: TutorialMove): void {
  const current = game.value
  if (current.cells[move.cell] === move.to) return
  const offer = offerMove(CROWNS_TUTORIAL, tutorial.value, move, current)
  tutorial.value = offer.state
  if (!offer.accept) return
  const next = applyMove(current, move)
  game.value = next
  tutorial.value = afterMove(CROWNS_TUTORIAL, tutorial.value, move, current, next)
  if (tutorial.value.done) markTutorialDone('crowns')
}

const onTap = (cell: number) => play({ cell, to: tapped(game.value.cells[cell]!) })
const onPaint = (cell: number, to: CellState) => play({ cell, to })

function onNext(): void {
  tutorial.value = nextStep(CROWNS_TUTORIAL, tutorial.value)
  if (tutorial.value.done) markTutorialDone('crowns')
}

function skip(): void {
  markTutorialDone('crowns')
  void returnTo(router, { name: 'crowns' })
}
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('crowns.name') })" :back-to="{ name: 'crowns' }" />

  <main class="puzzle-play">
    <GameBackdrop game="crowns" />
    <p class="progress tabular">
      {{ t('crowns.play.crownsPlaced', { placed: countCrowns(game.cells), total: game.puzzle.size }) }}
    </p>

    <div class="board-wrap">
      <CrownsBoard
        :size="game.puzzle.size"
        :regions="game.puzzle.regions"
        :cells="game.cells"
        :blocked="blocked"
        :mark="mark"
        :disabled="step?.kind !== 'act'"
        :solved="solved"
        @tap="onTap"
        @paint="onPaint"
      />
    </div>

    <TutorialCoach
      :step="tutorial.index + 1"
      :total="CROWNS_TUTORIAL.steps.length"
      :text="step ? t(step.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="step?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t('difficulty.easy') })"
      @next="onNext"
      @skip="skip"
      @play="router.replace({ name: 'crowns-play', query: { new: 'easy' } })"
      @menu="returnTo(router, { name: 'crowns' })"
    />
    <!-- Shown, not usable: the last step points at them for real games. -->
    <div v-if="spot('help')" class="toolbar" aria-hidden="true">
      <AppButton icon="inspect" class="toolbar__spot" tabindex="-1">{{ t('common.check') }}</AppButton>
      <AppButton icon="hint" class="toolbar__spot" tabindex="-1">{{ t('common.hint') }}</AppButton>
    </div>
  </main>
</template>

<style scoped>
.progress {
  font-size: var(--text-sm);
  font-weight: 600;
  color: var(--color-text-muted);
}

.board-wrap {
  width: min(100%, 420px, calc(100dvh - 380px - env(safe-area-inset-top) - env(safe-area-inset-bottom)));
  min-width: min(100%, 240px);
}

/* Room for the marks around both buttons. */
.puzzle-play .toolbar {
  gap: var(--space-4);
  padding: 6px;
}

/* A button the coach points at: the shared mark colour, steady (plan 28 §11.1). */
.toolbar__spot {
  outline: 3px solid var(--color-mark);
  outline-offset: 3px;
  pointer-events: none;
}
</style>
