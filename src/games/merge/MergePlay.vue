<script setup lang="ts">
import { computed, onBeforeUnmount, ref, shallowRef, type ShallowRef } from 'vue'

import AppButton from '@/components/AppButton.vue'
import AppDialog from '@/components/AppDialog.vue'
import ArcadeBar from '@/components/ArcadeBar.vue'
import ArcadeHud from '@/components/ArcadeHud.vue'
import ArcadeMain from '@/components/ArcadeMain.vue'
import DirectionPad from '@/components/DirectionPad.vue'
import PauseMenu from '@/components/PauseMenu.vue'
import ResultDialog from '@/components/ResultDialog.vue'
import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { directionFromKey } from '@/core/input'
import { randomSeed } from '@/core/rng'
import { motionEnabled } from '@/core/theme'
import { useArcadeSession } from '@/core/useArcadeSession'
import type { PlayRouteProps } from '../routes'
import type { Variant } from './index'
import { highestTile, newRun, slide, targetOf, type Direction, type MergeRun } from './logic/engine'
import MergeBoard from './MergeBoard.vue'
import type { DisplayTile } from './boardTypes'
import { recordHighestTile, runSlot } from './store'
import MergeRules from './MergeRules.vue'

const props = defineProps<PlayRouteProps & { variant: Variant }>()

/** Duration of the slide phase; matches `--dur-fast` used by the board's transition. */
const SLIDE_MS = 120

interface GameOverResult {
  score: number
  best: number
  highest: number
  moves: number
  newBest: boolean
  newTile: boolean
}

// ---------------------------------------------------------------------------
// Session: a new run (`?new=1`) or the saved one of this variant; saved after every move.

const slot = runSlot(props.variant)
const session = useArcadeSession<MergeRun, GameOverResult>({
  gameId: 'merge',
  variant: props.variant,
  slot,
  newGame: props.newGame,
  params: { variant: props.variant },
  create: () => newRun(props.variant, randomSeed()),
  snapshot: (): MergeRun | null => (run.value && !run.value.over ? run.value : null),
  hasMoves: (current) => current.moves > 0,
  abandon: () => recordRun(run.value!),
  restart,
  onKeydown,
})
const { menuOpen, showRules, confirmNew, result } = session

const run: ShallowRef<MergeRun | null> = shallowRef(session.initial)

function toDisplay(current: MergeRun | null): DisplayTile[] {
  return (current?.tiles ?? []).map((tile) => ({ ...tile, state: 'normal' }))
}

const display = shallowRef<DisplayTile[]>(toDisplay(session.initial))

const targetOpen = ref(false)

const blocked = computed(
  () =>
    !run.value ||
    run.value.over ||
    menuOpen.value ||
    showRules.value ||
    confirmNew.value ||
    targetOpen.value ||
    result.value !== null,
)

const bestScore = session.best(() => run.value?.score ?? 0)

const title = t('common.arcade.title', { game: t('merge.name'), variant: t(`merge.variants.${props.variant}`) })

// ---------------------------------------------------------------------------
// Screen readers: the board after every move, row by row, and the score (polite).

const summary = ref('')

function describe(current: MergeRun): string {
  const size = current.size
  const grid = Array.from({ length: size * size }, () => 0)
  for (const tile of current.tiles) grid[tile.cell] = tile.value
  const rows = Array.from({ length: size }, (_, r) =>
    t('merge.play.row', {
      n: r + 1,
      cells: grid
        .slice(r * size, r * size + size)
        .map((value) => (value > 0 ? formatNumber(value) : t('merge.play.empty')))
        .join(', '),
    }),
  )
  return t('merge.play.summary', { rows: rows.join(' '), score: formatNumber(current.score) })
}

// ---------------------------------------------------------------------------
// Moves (with a queue of at most one direction while an animation runs)

let animating = false
let queued: Direction | null = null
let alive = true

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

async function move(direction: Direction): Promise<void> {
  if (blocked.value) return
  if (animating) {
    queued = direction
    return
  }
  const current = run.value!
  const outcome = slide(current, direction)
  if (!outcome.moved) {
    summary.value = t('merge.play.noMove')
    return
  }

  animating = true
  session.countStart(current)
  run.value = outcome.run
  session.persist()
  summary.value = describe(outcome.run)

  if (motionEnabled.value) {
    // Phase 1: every old tile slides to its destination (merging tiles onto their partner).
    display.value = display.value.map((tile) => ({
      ...tile,
      cell: outcome.destinations.get(tile.id) ?? tile.cell,
      state: 'normal',
    }))
    await wait(SLIDE_MS)
    if (!alive) return
  }
  // Phase 2: merged tiles pop, the new tile appears.
  display.value = outcome.run.tiles.map((tile) => ({
    ...tile,
    state: outcome.mergedIds.has(tile.id)
      ? 'merged'
      : tile.id === outcome.spawned?.id
        ? 'new'
        : 'normal',
  }))

  if (outcome.run.over) finishRun()
  else if (outcome.reachedTarget) targetOpen.value = true

  animating = false
  const next = queued
  queued = null
  if (next) void move(next)
}

onBeforeUnmount(() => {
  alive = false
})

/** Records score and top tile of a run that had moves. */
function recordRun(current: MergeRun): { newBest: boolean; newTile: boolean } {
  const { newBest } = session.finish(current.score)
  const newTile = recordHighestTile(props.variant, highestTile(current.tiles))
  return { newBest, newTile }
}

function finishRun(): void {
  const current = run.value
  if (!current) return
  slot.clear()
  const { newBest, newTile } = recordRun(current)
  result.value = {
    score: current.score,
    best: bestScore.value,
    highest: highestTile(current.tiles),
    moves: current.moves,
    newBest,
    newTile,
  }
}

// ---------------------------------------------------------------------------
// New run, target dialog

function restart(next: MergeRun): void {
  targetOpen.value = false
  queued = null
  summary.value = ''
  run.value = next
  display.value = toDisplay(next)
}

function keepPlaying(): void {
  if (!run.value) return
  run.value = { ...run.value, keepPlaying: true }
  targetOpen.value = false
  session.persist()
}

const resultRows = computed(() => {
  const r = result.value
  if (!r) return []
  return [
    { label: t('common.score'), value: formatNumber(r.score), highlight: r.newBest },
    { label: t('common.best'), value: formatNumber(r.best) },
    { label: t('merge.result.highestTile'), value: formatNumber(r.highest), highlight: r.newTile },
    { label: t('merge.result.moves'), value: formatNumber(r.moves) },
  ]
})

const resultBadge = computed(() => {
  if (result.value?.newBest) return t('common.newBest')
  if (result.value?.newTile) return t('merge.result.newRecordTile')
  return undefined
})

const hud = computed(() =>
  run.value
    ? [
        { label: t('common.score'), value: formatNumber(run.value.score) },
        { label: t('merge.play.best'), value: formatNumber(bestScore.value) },
        { label: t('merge.play.target'), value: formatNumber(targetOf(props.variant)), accent: true },
      ]
    : [],
)

// ---------------------------------------------------------------------------
// Keyboard

function onKeydown(event: KeyboardEvent): void {
  const direction = directionFromKey(event.key)
  if (!direction) return
  event.preventDefault()
  void move(direction)
}
</script>

<template>
  <ArcadeBar
    v-model:rules-open="showRules"
    :title="title"
    :back-to="{ name: 'merge' }"
    :tutorial="{ name: 'merge-tutorial' }"
    :can-pause="run !== null"
    :pause-disabled="result !== null"
    @pause="menuOpen = true"
  >
    <MergeRules />
  </ArcadeBar>

  <ArcadeMain v-if="run" backdrop="merge">
    <ArcadeHud game="merge" :stats="hud" />

    <div class="board-wrap">
      <MergeBoard :size="run.size" :tiles="display" @move="move" />
    </div>
    <DirectionPad game="merge" @turn="move" />
    <p class="hint muted">{{ t('merge.play.swipeHint') }}</p>
    <p class="visually-hidden" aria-live="polite">{{ summary }}</p>
  </ArcadeMain>

  <PauseMenu
    v-model:open="menuOpen"
    v-model:confirm="confirmNew"
    :confirm-message="t('merge.pause.confirmNew')"
    @new="session.requestNew"
    @confirmed="session.startNew"
    @quit="session.toMenu"
  />

  <AppDialog
    :open="targetOpen"
    :title="t('merge.target.title', { target: formatNumber(targetOf(variant)) })"
    :dismissible="false"
    @close="keepPlaying"
  >
    <p>{{ t('merge.target.text') }}</p>
    <template #actions>
      <AppButton variant="primary" block @click="keepPlaying">{{ t('merge.target.keepPlaying') }}</AppButton>
      <AppButton block @click="session.startNew">{{ t('merge.target.newGame') }}</AppButton>
    </template>
  </AppDialog>

  <ResultDialog
    :on-menu="session.toMenu"
    :menu-label="t('merge.result.menu')"
    :on-home="session.toHome"
    :open="result !== null"
    :title="t('merge.result.gameOver')"
    :share="result ? { game: 'merge', variant, result: formatNumber(result.score), kind: 'score', newBest: result.newBest } : undefined"
    :celebrate="result?.newBest ?? false"
    :rows="resultRows"
    :badge="resultBadge"
  >
    <template #actions>
      <AppButton variant="primary" block @click="session.startNew">{{ t('common.arcade.playAgain') }}</AppButton>
    </template>
  </ResultDialog>
</template>

<style scoped>
.board-wrap {
  /* Width-bound on phones, height-bound on short screens (room for the direction buttons). */
  width: min(100%, 520px, calc(100dvh - 380px - env(safe-area-inset-top) - env(safe-area-inset-bottom)));
  min-width: min(100%, 260px);
}

.hint {
  font-size: var(--text-sm);
}
</style>
