<script setup lang="ts" generic="S, M, V extends string">
import { computed, onBeforeUnmount, ref, shallowRef } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppButton from '@/components/AppButton.vue'
import GameBackdrop from '@/components/GameBackdrop.vue'
import TutorialCoach from '@/components/TutorialCoach.vue'
import { gameName, t } from '@/core/i18n'
import { returnTo } from '@/core/navigation'
import { motionEnabled } from '@/core/theme'
import {
  afterMove,
  currentStep,
  markTutorialDone,
  nextStep,
  offerMove,
  startTutorial,
  type TutorialScript,
  type TutorialState,
} from '@/core/tutorial'
import CardTable from './CardTable.vue'
import type { CardGameDef } from './types'

/**
 * A card game's tutorial (plan 28): the shared card table on a stacked deal, guided by the
 * coach. Saves nothing – no game, no statistics, no time. Tapping a card plays the move the
 * step asks for when that card can make it (a plain tap would often prefer the foundation);
 * otherwise the game's usual tap move.
 */
const props = defineProps<{
  game: CardGameDef<S, M, V>
  script: TutorialScript<S, M>
  start: () => S
  /** The variant *Play* starts at the end. */
  playVariant: V
}>()

const router = useRouter()
const state = shallowRef<S>(props.start())
const tutorial = ref<TutorialState>(startTutorial())
const step = computed(() => currentStep(props.script, tutorial.value))
const piles = computed(() => props.game.layout(state.value, false))
const deck = computed(() => props.game.deck(props.playVariant))
const target = computed(() => (step.value?.target?.kind === 'piles' ? step.value.target : null))

function finish(): void {
  if (tutorial.value.done) markTutorialDone(props.game.id)
}

function play(move: M): void {
  const before = state.value
  const offer = offerMove(props.script, tutorial.value, move, before)
  tutorial.value = offer.state
  if (!offer.accept) return
  const applied = props.game.rules.apply(before, move)
  if (!applied) return
  state.value = applied.state
  tutorial.value = afterMove(props.script, tutorial.value, move, before, applied.state)
  finish()
}

/** The move the current step expects from a tap on this card, if it can make it. */
function expectedFrom(pile: string, index: number): M | null {
  const current = step.value
  if (current?.kind !== 'act') return null
  for (const to of piles.value.map((p) => p.id)) {
    const move = props.game.dropMove(state.value, pile, index, to)
    if (move && current.expects(move, state.value)) return move
  }
  const tap = props.game.tapMove(state.value, pile, index)
  return tap && current.expects(tap, state.value) ? tap : null
}

function onTap(pile: string, index: number): void {
  const move = expectedFrom(pile, index) ?? props.game.tapMove(state.value, pile, index)
  if (move) play(move)
}

function onDrop(from: string, index: number, to: string): void {
  const move = props.game.dropMove(state.value, from, index, to)
  if (move) play(move)
}

/** All cards uncovered: the game's own *Finish* plays the rest onto the foundations. */
const finishMoves = computed(() =>
  step.value?.kind === 'act' && props.game.autoFinish ? props.game.autoFinish(state.value) : null,
)
let finishTimer: ReturnType<typeof setTimeout> | undefined

function autoFinish(): void {
  const moves = finishMoves.value
  if (!moves) return
  const next = (i: number) => {
    if (i >= moves.length || step.value?.kind !== 'act') return
    play(moves[i]!)
    finishTimer = setTimeout(() => next(i + 1), motionEnabled.value ? 110 : 0)
  }
  next(0)
}
onBeforeUnmount(() => clearTimeout(finishTimer))

function onNext(): void {
  tutorial.value = nextStep(props.script, tutorial.value)
  finish()
}

function skip(): void {
  markTutorialDone(props.game.id)
  void returnTo(router, { name: props.game.id })
}
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: gameName(game.id) })" :back-to="{ name: game.id }" />

  <main class="play" :style="{ '--card-back': `var(--game-${game.id})`, '--game-text': `var(--game-${game.id})`, '--card-mark': `var(--mark-${game.id}, var(--color-mark))` }">
    <GameBackdrop :game="game.id" />
    <div class="table-area">
      <CardTable
        :piles="piles"
        :deck="deck"
        :columns="game.columns"
        :can-pick="(pile: string, index: number) => step?.kind === 'act' && game.canPick(state, pile, index)"
        :hint="target?.ids ?? null"
        :hint-moved="target?.moved ?? null"
        :disabled="step?.kind !== 'act'"
        @tap="onTap"
        @drop="onDrop"
      />
    </div>
    <AppButton v-if="finishMoves" class="finish" variant="primary" icon="check" @click="autoFinish">
      {{ t('cards.play.autoFinish') }}
    </AppButton>
    <TutorialCoach
      :step="tutorial.index + 1"
      :total="script.steps.length"
      :text="step ? t(step.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="step?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: game.variantLabel(playVariant) })"
      @next="onNext"
      @skip="skip"
      @play="router.replace({ name: `${game.id}-play`, query: { new: playVariant } })"
      @menu="returnTo(router, { name: game.id })"
    />
  </main>
</template>

<style scoped>
.play {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  gap: var(--space-2);
  width: 100%;
  max-width: 1200px;
  height: calc(100dvh - var(--appbar-height));
  min-height: 0;
  margin: 0 auto;
  padding: var(--space-2) max(var(--space-3), env(safe-area-inset-right))
    max(var(--space-3), env(safe-area-inset-bottom)) max(var(--space-3), env(safe-area-inset-left));
}

.table-area {
  flex: 1 1 0;
  width: 100%;
  min-height: 260px;
  overflow-y: auto;
}

.finish {
  flex: none;
}

.play > :deep(.coach) {
  flex: none;
  max-width: 640px;
}
</style>
