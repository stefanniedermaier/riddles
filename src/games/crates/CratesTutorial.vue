<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppButton from '@/components/AppButton.vue'
import DirectionPad from '@/components/DirectionPad.vue'
import GameBackdrop from '@/components/GameBackdrop.vue'
import TutorialCoach from '@/components/TutorialCoach.vue'
import { dialogOpen } from '@/core/dialogs'
import { t } from '@/core/i18n'
import { directionFromKey, isTypingTarget, type Direction } from '@/core/input'
import { returnTo } from '@/core/navigation'
import { motionEnabled } from '@/core/theme'
import {
  afterMove,
  currentStep,
  markTutorialDone,
  nextStep,
  offerMove,
  startTutorial,
  type TutorialState,
} from '@/core/tutorial'
import CratesBoard from './CratesBoard.vue'
import { analyse, stuckCrates } from './logic/deadlocks'
import { neighbour } from './logic/room'
import { cratesHome, move, walkPath } from './logic/rules'
import { solve } from './logic/solver'
import {
  applyTutorialMove,
  CRATES_TUTORIAL,
  positionOf,
  TUTORIAL_ROOM,
  tutorialStart,
  type TutorialGame,
  type TutorialMove,
} from './logic/tutorial'
import { DIRS, type Dir } from './logic/types'
import { cratesSettings, stepMs } from './settings'

/**
 * The Crates tutorial (plan 29 §10): the real room, rules and controls on a hand-made room,
 * guided step by step by the coach. Saves nothing – no game, no statistics, no time.
 */
const router = useRouter()

const game = ref<TutorialGame>(tutorialStart())
const tutorial = ref<TutorialState>(startTutorial())
const facing = ref<Dir>('d')
const bump = ref(0)
const hint = ref<{ walk: number[]; crate: number; dir: Dir; moves: string } | null>(null)

const position = computed(() => positionOf(game.value))
const step = computed(() => currentStep(CRATES_TUTORIAL, tutorial.value))
const acting = computed(() => step.value?.kind === 'act')
const target = computed(() => step.value?.target ?? null)
const marked = computed(() => (target.value?.kind === 'cells' ? target.value.cells : []))
const spot = (id: string) => target.value?.kind === 'control' && target.value.id === id
const home = computed(() => cratesHome(TUTORIAL_ROOM, position.value.crates))
const info = analyse(TUTORIAL_ROOM)
/** The tutorial always shows stuck crates – one of its steps is about them. */
const stuck = computed(() => stuckCrates(info, position.value.crates))
const stepDuration = computed(() => (motionEnabled.value ? stepMs.value : 0))

/** Offers a move to the script; applies it when accepted. */
function play(m: TutorialMove): boolean {
  const current = game.value
  const offer = offerMove(CRATES_TUTORIAL, tutorial.value, m, current)
  tutorial.value = offer.state
  if (!offer.accept) return false
  const next = applyTutorialMove(current, m)
  if (next === current) return false
  if (m !== 'undo' && m !== 'undoPush') facing.value = m.toLowerCase() as Dir
  game.value = next
  hint.value = null
  tutorial.value = afterMove(CRATES_TUTORIAL, tutorial.value, m, current, next)
  if (tutorial.value.done) markTutorialDone('crates')
  return true
}

function stepTo(dir: Dir): boolean {
  if (!acting.value) return false
  facing.value = dir
  const done = move(TUTORIAL_ROOM, position.value, dir)
  if (!done) {
    bump.value++
    tutorial.value = { ...tutorial.value, nudge: 'crates.tutorial.blocked' }
    return false
  }
  return play(done.letter)
}

let walkTimer: ReturnType<typeof setTimeout> | undefined

function runMoves(letters: string): void {
  clearTimeout(walkTimer)
  const list = [...letters]
  const next = (): void => {
    const letter = list.shift()
    if (!letter || !stepTo(letter.toLowerCase() as Dir)) return
    if (list.length === 0) return
    if (stepDuration.value === 0) next()
    else walkTimer = setTimeout(next, stepDuration.value)
  }
  next()
}

function onTap(cell: number): void {
  if (!acting.value) return
  const pos = position.value
  if (pos.crates.includes(cell)) {
    const dir = DIRS.find((d) => neighbour(TUTORIAL_ROOM, pos.player, d) === cell)
    if (dir) stepTo(dir)
    return
  }
  const path = walkPath(TUTORIAL_ROOM, pos, cell)
  if (path) runMoves(path)
}

const DIR_OF: Record<Direction, Dir> = { left: 'l', up: 'u', right: 'r', down: 'd' }

function onKeydown(event: KeyboardEvent): void {
  if (event.ctrlKey || event.metaKey || event.altKey || isTypingTarget(event.target) || dialogOpen.value) return
  const direction = directionFromKey(event.key)
  if (direction) {
    event.preventDefault()
    stepTo(DIR_OF[direction])
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  clearTimeout(walkTimer)
  window.removeEventListener('keydown', onKeydown)
})

const canUndo = computed(() => {
  const current = step.value
  return current?.kind === 'act' && !!(current.expects('undo', game.value) || current.allows?.('undo', game.value))
})
const canUndoPush = computed(() => {
  const current = step.value
  return current?.kind === 'act' && !!(current.expects('undoPush', game.value) || current.allows?.('undoPush', game.value))
})
const canHint = computed(() => spot('toolbar'))

function requestHint(): void {
  const result = solve(TUTORIAL_ROOM, position.value)
  if (result.status !== 'solved') {
    tutorial.value = { ...tutorial.value, nudge: 'crates.tutorial.undoPush' }
    return
  }
  const at = result.moves.search(/[LURD]/)
  const walk: number[] = []
  let cell = position.value.player
  for (const letter of result.moves.slice(0, at)) {
    cell = neighbour(TUTORIAL_ROOM, cell, letter as Dir)
    walk.push(cell)
  }
  const dir = result.moves[at]!.toLowerCase() as Dir
  hint.value = { walk, crate: neighbour(TUTORIAL_ROOM, cell, dir), dir, moves: result.moves.slice(0, at + 1) }
}

function onNext(): void {
  tutorial.value = nextStep(CRATES_TUTORIAL, tutorial.value)
  if (tutorial.value.done) markTutorialDone('crates')
}

function skip(): void {
  markTutorialDone('crates')
  void returnTo(router, { name: 'crates' })
}
</script>

<template>
  <AppBar :title="t('common.tutorial.pageTitle', { game: t('crates.name') })" back-to="/crates" />

  <main class="puzzle-play">
    <GameBackdrop game="crates" />
    <div class="info">
      <div class="hud tabular">
        <div class="hud__item">
          <span class="hud__label">{{ t('common.difficulty') }}</span>
          <span class="hud__value hud__value--level">{{ t('common.tutorial.title') }}</span>
        </div>
        <div class="hud__item">
          <span class="hud__label">{{ t('crates.play.home') }}</span>
          <span class="hud__value">{{ home }} / {{ TUTORIAL_ROOM.crates.length }}</span>
        </div>
      </div>
    </div>

    <div class="board-wrap">
      <CratesBoard
        :room="TUTORIAL_ROOM"
        :position="position"
        :facing="facing"
        :step-ms="stepDuration"
        :hint="hint"
        :stuck="stuck"
        :bump="bump"
        :mark="marked"
        :won="tutorial.done"
        :disabled="!acting"
        @step="stepTo"
        @tap="onTap"
      />
    </div>

    <DirectionPad v-if="cratesSettings.pad" game="crates" @turn="(d) => stepTo(DIR_OF[d])" />

    <TutorialCoach
      :step="tutorial.index + 1"
      :total="CRATES_TUTORIAL.steps.length"
      :text="step ? t(step.text) : null"
      :nudge="tutorial.nudge ? t(tutorial.nudge) : null"
      :praised="tutorial.praised"
      :can-next="step?.kind === 'explain'"
      :play-label="t('common.tutorial.play', { variant: t('difficulty.easy') })"
      @next="onNext"
      @skip="skip"
      @play="router.replace({ name: 'crates-play', query: { new: 'easy' } })"
      @menu="returnTo(router, { name: 'crates' })"
    />

    <div v-if="step" class="toolbar" :class="{ 'toolbar--spot': spot('toolbar') }">
      <AppButton class="toolbar__icon" icon="undo" :disabled="!canUndo" :label="t('crates.play.undo')" @click="play('undo')" />
      <AppButton icon="undo" :class="{ spot: spot('undoPush') }" :disabled="!canUndoPush" @click="play('undoPush')">
        {{ t('crates.play.undoPush') }}
      </AppButton>
      <AppButton v-if="hint" variant="primary" @click="runMoves(hint.moves)">{{ t('common.apply') }}</AppButton>
      <AppButton v-else icon="hint" :disabled="!canHint" @click="requestHint">{{ t('common.hint') }}</AppButton>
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

.hud__value--level {
  font-size: var(--text-md);
  color: var(--game-crates);
}

.board-wrap {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 160px;
  max-width: 460px;
}

/* The buttons the coach points at: the shared mark colour, steady (plan 28 §11.1). */
.toolbar--spot > *,
.toolbar > .spot {
  outline: 3px solid var(--color-mark);
  outline-offset: 3px;
}
</style>
