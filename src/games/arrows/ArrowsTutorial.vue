<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppButton from '@/components/AppButton.vue'
import GameBackdrop from '@/components/GameBackdrop.vue'
import TutorialCoach from '@/components/TutorialCoach.vue'
import { t } from '@/core/i18n'
import { motionEnabled } from '@/core/theme'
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
import ArrowsBoard from './ArrowsBoard.vue'
import type { Bump, LeavingArrow } from './boardTypes'
import { arrowAt, tapArrow } from './logic/rules'
import { ARROWS_TUTORIAL, tutorialStart, type TutorialGame } from './logic/tutorial'
import { LIVES } from './logic/types'
import { arrowsSettings } from './settings'

/**
 * The Arrows tutorial (plan 28): the real board and rules on a hand-made puzzle, guided step
 * by step by the coach. Saves nothing – no game, no statistics, no time.
 */
const router = useRouter()
const LEAVE_MS = 420

const game = ref<TutorialGame>(tutorialStart())
const tutorial = ref<TutorialState>(startTutorial())
const leaving = ref<LeavingArrow[]>([])
const bump = ref<Bump | null>(null)
let animationKey = 0
const timers = new Set<ReturnType<typeof setTimeout>>()

function later(fn: () => void, ms: number): void {
  const id = setTimeout(() => {
    timers.delete(id)
    fn()
  }, ms)
  timers.add(id)
}
onBeforeUnmount(() => timers.forEach(clearTimeout))

const step = computed(() => currentStep(ARROWS_TUTORIAL, tutorial.value))
const target = computed(() => step.value?.target ?? null)
const highlight = computed(() => (target.value?.kind === 'item' ? target.value.id : null))
const spot = (id: string) => target.value?.kind === 'control' && target.value.id === id
const arrowsLeft = computed(() => game.value.puzzle.arrows.length - game.value.removed.length)

function onTap(cell: number): void {
  const current = game.value
  const id = arrowAt(current.puzzle, current.removed, cell)
  if (id < 0) return
  const offer = offerMove(ARROWS_TUTORIAL, tutorial.value, id, current)
  tutorial.value = offer.state
  if (!offer.accept) return
  const outcome = tapArrow(current.puzzle, current, id)
  if (outcome.kind === 'none') return
  const next: TutorialGame = { ...current, ...outcome.state }
  if (outcome.kind === 'exit') {
    const key = ++animationKey
    leaving.value = [...leaving.value, { id, key }]
    later(() => (leaving.value = leaving.value.filter((entry) => entry.key !== key)), motionEnabled.value ? LEAVE_MS : 0)
  } else {
    const key = ++animationKey
    bump.value = { arrow: id, blocker: outcome.blocker, key }
    later(() => {
      if (bump.value?.key === key) bump.value = null
    }, 900)
  }
  game.value = next
  tutorial.value = afterMove(ARROWS_TUTORIAL, tutorial.value, id, current, next)
  if (tutorial.value.done) markTutorialDone('arrows')
}

function onNext(): void {
  tutorial.value = nextStep(ARROWS_TUTORIAL, tutorial.value)
  if (tutorial.value.done) markTutorialDone('arrows')
}

function skip(): void {
  markTutorialDone('arrows')
  void returnTo(router, { name: 'arrows' })
}
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('arrows.name') })" back-to="/arrows" />

  <main class="puzzle-play">
    <GameBackdrop game="arrows" />
    <div class="hud tabular">
      <div class="hud__item">
        <span class="hud__label">{{ t('common.difficulty') }}</span>
        <span class="hud__value hud__value--level">{{ t('common.tutorial.title') }}</span>
      </div>
      <div
        class="hud__item"
        :class="{ 'hud__item--spot': spot('lives') }"
        :aria-label="t('arrows.play.livesValue', { lives: game.lives, max: LIVES })"
      >
        <span class="hud__label">{{ t('arrows.play.lives') }}</span>
        <span class="hearts" aria-hidden="true">
          <svg v-for="i in LIVES" :key="i" class="heart" :class="{ 'heart--lost': i > game.lives }" viewBox="0 0 24 24">
            <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 4 4.5 7.2 4.5c2 0 3.6 1.1 4.8 2.8 1.2-1.7 2.8-2.8 4.8-2.8 3.2 0 5.6 3.1 4.4 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" />
          </svg>
        </span>
      </div>
      <div class="hud__item">
        <span class="hud__label">{{ t('arrows.play.left') }}</span>
        <span class="hud__value">{{ arrowsLeft }}</span>
      </div>
    </div>

    <div class="board-wrap">
      <ArrowsBoard
        :size="game.puzzle.size"
        :arrows="game.puzzle.arrows"
        :removed="game.removed"
        :leaving="leaving"
        :bump="bump"
        :highlight="highlight"
        :show-blocked-path="arrowsSettings.showBlockedPath"
        :disabled="step?.kind !== 'act'"
        @tap="onTap"
      />
    </div>

    <TutorialCoach
      :step="tutorial.index + 1"
      :total="ARROWS_TUTORIAL.steps.length"
      :text="step ? t(step.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="step?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t('difficulty.easy') })"
      @next="onNext"
      @skip="skip"
      @play="router.replace({ name: 'arrows-play', query: { new: 'easy' } })"
      @menu="returnTo(router, { name: 'arrows' })"
    />
    <div v-if="spot('hint')" class="toolbar" aria-hidden="true">
      <AppButton icon="hint" class="toolbar__spot" tabindex="-1">{{ t('common.hint') }}</AppButton>
    </div>
  </main>
</template>

<style scoped>
.hud__value--level {
  font-size: var(--text-md);
  color: var(--game-arrows);
}

/* A HUD item the coach points at. */
.hud__item--spot {
  outline: 3px solid var(--color-accent);
  outline-offset: 4px;
}

:root:not([data-motion='reduced']) .hud__item--spot,
:root:not([data-motion='reduced']) .toolbar__spot {
  animation: coach-pulse 1.2s ease-in-out infinite;
}

.toolbar__spot {
  outline: 3px solid var(--color-accent);
  outline-offset: 3px;
  pointer-events: none;
}

@keyframes coach-pulse {
  50% {
    outline-color: transparent;
  }
}

.hearts {
  display: flex;
  gap: 2px;
  height: 28px;
  align-items: center;
}

.heart {
  width: 22px;
  height: 22px;
  fill: var(--color-error);
  transition:
    opacity var(--dur-med),
    transform var(--dur-med) var(--ease-out);
}

.heart--lost {
  fill: var(--color-surface-3);
  transform: scale(0.85);
}

.board-wrap {
  width: min(100%, 420px, calc(100dvh - 360px - env(safe-area-inset-top) - env(safe-area-inset-bottom)));
  min-width: min(100%, 240px);
}
</style>
