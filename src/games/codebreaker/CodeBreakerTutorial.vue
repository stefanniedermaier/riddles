<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppButton from '@/components/AppButton.vue'
import GameBackdrop from '@/components/GameBackdrop.vue'
import TutorialCoach from '@/components/TutorialCoach.vue'
import { t } from '@/core/i18n'
import { returnTo } from '@/core/navigation'
import { randomSeed } from '@/core/rng'
import { showToast } from '@/core/toast'
import {
  afterMove,
  currentStep,
  markTutorialDone,
  nextStep,
  offerMove,
  startTutorial,
  type TutorialState,
} from '@/core/tutorial'
import CodeBreakerBoard from './CodeBreakerBoard.vue'
import { consistentGuess, isConsistent, isValidGuess, possibleCodes, score } from './logic/logic'
import {
  CODEBREAKER_TUTORIAL,
  finishIfSolved,
  isCracked,
  isRevealed,
  tutorialStart,
  type TutorialGame,
} from './logic/tutorial'
import { PARAMS } from './logic/types'

/**
 * The Code Breaker tutorial (plan 28): the real board and scoring on a fixed code, guided step
 * by step by the coach. Entering colours is the row being filled; only a submitted guess is
 * checked by the script. Saves nothing – no game, no statistics, no time.
 */
const router = useRouter()

const game = ref<TutorialGame>(tutorialStart())
const tutorial = ref<TutorialState>(startTutorial())
const params = PARAMS[game.value.puzzle.difficulty]
const current = ref<(number | null)[]>(new Array<number | null>(params.positions).fill(null))
const selectedSlot = ref<number | null>(0)

const step = computed(() => currentStep(CODEBREAKER_TUTORIAL, tutorial.value))
const acting = computed(() => step.value?.kind === 'act' && !isCracked(game.value))
const target = computed(() => step.value?.target ?? null)
const spot = (id: string) => target.value?.kind === 'control' && target.value.id === id
const mark = computed(() => ({
  secret: spot('secret'),
  entry: spot('entry'),
  dots: target.value?.kind === 'item' ? target.value.id : null,
}))

const guessesLeft = computed(() => Math.max(0, params.guesses - game.value.guesses.length))
const possible = computed(() => possibleCodes(game.value.puzzle, game.value.guesses))
const complete = computed(() => current.value.every((color) => color !== null))
/** The tutorial always warns about a guess that contradicts the dots (a setting in real games). */
const contradicts = computed(
  () => complete.value && !isConsistent(current.value as number[], game.value.guesses, game.value.puzzle.code),
)

const coachText = computed(() => {
  const s = step.value
  if (!s) return null
  if (s.kind === 'act' && isRevealed(game.value) && !isCracked(game.value)) return t('codebreaker.tutorial.revealed')
  const first = game.value.guesses[0]
  return t(s.text, first ? { ...score(game.value.puzzle.code, first) } : {})
})

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => window.removeEventListener('keydown', onKeydown))

// --- Entering a guess (as in a real game) ----------------------------------------------

function pickColor(color: number): void {
  if (!acting.value) return
  const slot = selectedSlot.value ?? current.value.indexOf(null)
  if (slot < 0) return
  current.value = current.value.map((c, i) => (i === slot ? color : c))
  const after = current.value.findIndex((c, i) => i > slot && c === null)
  const next = after >= 0 ? after : current.value.indexOf(null)
  selectedSlot.value = next >= 0 ? next : null
}

function tapSlot(slot: number): void {
  if (!acting.value) return
  if (selectedSlot.value === slot && current.value[slot] !== null) {
    current.value = current.value.map((c, i) => (i === slot ? null : c))
  }
  selectedSlot.value = slot
}

function clear(): void {
  current.value = current.value.map(() => null)
  selectedSlot.value = 0
}

function clearLast(): void {
  let last = current.value.length - 1
  while (last >= 0 && current.value[last] === null) last--
  if (last < 0) return
  current.value = current.value.map((c, i) => (i === last ? null : c))
  selectedSlot.value = last
}

function submit(): void {
  if (!acting.value || !complete.value) return
  if (!isValidGuess(current.value, game.value.puzzle.difficulty)) {
    showToast(t('codebreaker.play.repeatsNotAllowed'))
    return
  }
  const guess = [...current.value] as number[]
  const before = game.value
  const offer = offerMove(CODEBREAKER_TUTORIAL, tutorial.value, guess, before)
  tutorial.value = offer.state
  if (!offer.accept) return
  const next: TutorialGame = { ...before, guesses: [...before.guesses, guess] }
  game.value = next
  clear()
  tutorial.value = finishIfSolved(afterMove(CODEBREAKER_TUTORIAL, tutorial.value, guess, before, next), next)
  if (tutorial.value.done) markTutorialDone('codebreaker')
}

function onKeydown(event: KeyboardEvent): void {
  if (event.ctrlKey || event.metaKey || event.altKey || !acting.value) return
  const el = event.target as HTMLElement | null
  if (el?.closest('dialog, input, textarea')) return
  const n = Number(event.key)
  if (Number.isInteger(n) && n >= 1 && n <= params.colors) {
    event.preventDefault()
    pickColor(n - 1)
  } else if (event.key === 'Backspace') {
    event.preventDefault()
    clearLast()
  } else if (event.key === 'Enter' && complete.value && !el?.closest('button')) {
    event.preventDefault()
    submit()
  }
}

/** The game's Hint: fills in a code that fits every dot so far (after the first guess). */
const canHint = computed(() => acting.value && game.value.guesses.length > 0)

function requestHint(): void {
  if (!canHint.value) return
  current.value = consistentGuess(game.value.puzzle, game.value.guesses, randomSeed())
  selectedSlot.value = null
  showToast(t('codebreaker.play.hintFilled'))
}

function onNext(): void {
  tutorial.value = nextStep(CODEBREAKER_TUTORIAL, tutorial.value)
  if (tutorial.value.done) markTutorialDone('codebreaker')
}

function skip(): void {
  markTutorialDone('codebreaker')
  void returnTo(router, { name: 'codebreaker' })
}
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('codebreaker.name') })" back-to="/codebreaker" />

  <main class="puzzle-play">
    <GameBackdrop game="codebreaker" />
    <div class="hud tabular">
      <div class="hud__item">
        <span class="hud__label">{{ t('common.difficulty') }}</span>
        <span class="hud__value hud__value--level">{{ t('common.tutorial.title') }}</span>
      </div>
      <div class="hud__item">
        <span class="hud__label">{{ t('codebreaker.play.guessesLeft') }}</span>
        <span class="hud__value">{{ guessesLeft }}</span>
      </div>
      <div class="hud__item" :class="{ 'spot': spot('possible') }">
        <span class="hud__label">{{ t('codebreaker.play.possible') }}</span>
        <span class="hud__value">{{ possible }}</span>
      </div>
    </div>

    <CodeBreakerBoard
      :params="params"
      :code="game.puzzle.code"
      :revealed="isRevealed(game)"
      :guesses="game.guesses"
      :current="current"
      :selected-slot="selectedSlot"
      :playing="!isCracked(game)"
      :contradicts="contradicts"
      :mark="mark"
      @tap-slot="tapSlot"
      @pick="pickColor"
    />

    <div class="toolbar">
      <AppButton class="toolbar__icon" icon="eraser" :disabled="!acting" :label="t('codebreaker.play.clear')" @click="clear" />
      <AppButton
        class="toolbar__icon"
        :class="{ 'spot': spot('hint') }"
        icon="hint"
        :disabled="!canHint"
        :label="t('common.hint')"
        @click="requestHint"
      />
      <AppButton variant="primary" icon="check" :disabled="!acting || !complete" @click="submit">
        {{ t('codebreaker.play.guess') }}
      </AppButton>
    </div>

    <TutorialCoach
      :step="tutorial.index + 1"
      :total="CODEBREAKER_TUTORIAL.steps.length"
      :text="coachText"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="step?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t('difficulty.easy') })"
      @next="onNext"
      @skip="skip"
      @play="router.replace({ name: 'codebreaker-play', query: { new: 'easy' } })"
      @menu="returnTo(router, { name: 'codebreaker' })"
    />
  </main>
</template>

<style scoped>
.puzzle-play {
  gap: var(--space-2);
  min-height: 0;
  padding: var(--space-1) max(var(--space-3), env(safe-area-inset-right))
    max(var(--space-3), env(safe-area-inset-bottom)) max(var(--space-3), env(safe-area-inset-left));
}

.hud__value--level {
  font-size: var(--text-md);
  color: var(--game-codebreaker);
}

/* A HUD item or button the coach points at: the shared mark colour, steady (plan 28 §11.1). */
.spot {
  outline: 3px solid var(--color-mark);
  outline-offset: 3px;
}
</style>
