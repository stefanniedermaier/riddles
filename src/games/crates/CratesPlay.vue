<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'

import AppButton from '@/components/AppButton.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import DirectionPad from '@/components/DirectionPad.vue'
import GameBackdrop from '@/components/GameBackdrop.vue'
import PlayBar from '@/components/PlayBar.vue'
import ResultDialog from '@/components/ResultDialog.vue'
import { dialogOpen } from '@/core/dialogs'
import { formatDuration } from '@/core/format'
import { t } from '@/core/i18n'
import { directionFromKey, isTypingTarget, type Direction } from '@/core/input'
import { motionEnabled } from '@/core/theme'
import { showToast } from '@/core/toast'
import { usePuzzleSession } from '@/core/usePuzzleSession'
import CratesBoard from './CratesBoard.vue'
import CratesRules from './CratesRules.vue'
import { cellName, describeCell, rowCells } from './cells'
import { descriptor, DIFFICULTIES, modePrefix, saveSlotOf, sizeLabel } from './index'
import { cratePath } from './logic/cratePath'
import { analyse, stuckCrates } from './logic/deadlocks'
import { neighbour } from './logic/room'
import {
  countPushes,
  cratesHome,
  exitOpen,
  isSolved,
  MAX_MOVES,
  move,
  replay,
  startPosition,
  undoMove,
  undoPushLength,
  walkPath,
} from './logic/rules'
import {
  DIRS,
  isMode,
  statVariant,
  type CratesMode,
  type CratesPuzzle,
  type CratesSave,
  type Dir,
  type MoveLetter,
  type Position,
} from './logic/types'
import { poolOf, requestHint } from './pool'
import { cratesSettings, showsStuck, stepMs } from './settings'
import type { PlayRouteProps } from '../routes'

const props = defineProps<PlayRouteProps & { requestedMode?: string }>()

/** Kind of room requested by the route (`?mode=exit`, the `requestedMode` prop); platforms otherwise. */
const mode = computed<CratesMode>(() => (isMode(props.requestedMode) ? props.requestedMode : 'platforms'))

const position = shallowRef<Position>({ player: 0, crates: [] })
const facing = ref<Dir>('d')
const bump = ref(0)
const selected = ref<number | null>(null)
/** Duration of one step of the current walk (0 without motion). */
const stepDuration = ref(0)
/** The live region: pushes, blocked moves, rows read out. */
const announcement = ref('')

/** The rest of a solution from the current position (the last hint's plan). */
const plan = ref('')
const hintShown = ref(false)
const thinking = ref(false)
const deadEnd = ref<{ undoTo: number | null } | null>(null)
let hintToken = 0

function fresh(puzzle: CratesPuzzle): CratesSave {
  return { puzzle, moves: '', elapsedMs: 0, hintsUsed: 0, undos: 0 }
}

const dirOf = (letter: string) => letter.toLowerCase() as Dir

const session = usePuzzleSession({
  gameId: 'crates',
  slot: () => saveSlotOf(mode.value),
  variants: DIFFICULTIES,
  newGame: () => props.newGame,
  seed: () => props.seed,
  seedOf: (save) => save.puzzle.seed,
  version: descriptor.seeded?.version,
  variantOf: (save) => save.puzzle.difficulty,
  statsVariantOf: (save) => statVariant(mode.value, save.puzzle.difficulty),
  playQuery: (): Record<string, string> => (mode.value === 'exit' ? { mode: 'exit' } : {}),
  create: async (difficulty, seed) => {
    const pool = poolOf(mode.value)
    return fresh(await (seed === undefined ? pool.take(difficulty) : pool.make(difficulty, seed)))
  },
  onShow: (save) => {
    cancelWalk()
    const replayed = replay(save.puzzle, save.moves)
    // Moves that do not fit the room (a damaged save): the room starts over.
    if (!replayed) game.value = { ...save, moves: '' }
    position.value = replayed ?? startPosition(save.puzzle)
    facing.value = replayed && save.moves ? dirOf(save.moves[save.moves.length - 1]!) : 'd'
    selected.value = null
    resetHint()
    announcement.value = ''
  },
  onUndo: () => undo(),
  // Let the last lantern light up before the dialog opens.
  resultDelayMs: 1400,
})
const { status, game, stopwatch, result, showResult, showRules, markStarted, persist, saveProgress } = session

const puzzle = computed(() => game.value?.puzzle ?? null)
const info = computed(() => (puzzle.value ? analyse(puzzle.value) : null))
const total = computed(() => puzzle.value?.crates.length ?? 0)
const home = computed(() => (puzzle.value ? cratesHome(puzzle.value, position.value.crates) : 0))
const pushes = computed(() => countPushes(game.value?.moves ?? ''))
/** Stuck crates only matter in platform rooms: in a *Way out* room any crate may stay anywhere. */
const stuck = computed(() =>
  mode.value === 'platforms' && puzzle.value && info.value && showsStuck(puzzle.value.difficulty)
    ? stuckCrates(info.value, position.value.crates)
    : [],
)
const levelLabel = computed(() =>
  puzzle.value
    ? mode.value === 'exit'
      ? modePrefix('exit', t(`difficulty.${puzzle.value.difficulty}`))
      : t('common.variantLabel', { difficulty: t(`difficulty.${puzzle.value.difficulty}`), size: sizeLabel(puzzle.value.difficulty) })
    : '',
)
const playing = computed(() => status.value === 'playing')

/** One step of the walking animation (none with reduced motion). */
const baseStep = () => (motionEnabled.value ? stepMs.value : 0)

function resetHint(): void {
  hintToken++
  plan.value = ''
  hintShown.value = false
  thinking.value = false
  deadEnd.value = null
}

// --- Moving ----------------------------------------------------------------------------

/** Makes one move; false if it is blocked. */
function step(dir: Dir): boolean {
  const g = game.value
  if (!g || !playing.value) return false
  facing.value = dir
  const done = g.moves.length < MAX_MOVES ? move(g.puzzle, position.value, dir) : null
  if (!done) {
    bump.value++
    announcement.value = t('crates.play.announce.blocked')
    return false
  }
  markStarted()
  const wayWasOpen = exitOpen(g.puzzle, position.value)
  g.moves += done.letter
  position.value = done.position
  // Following the plan keeps it; anything else drops it.
  plan.value = plan.value[0] === done.letter ? plan.value.slice(1) : ''
  hintToken++
  thinking.value = false
  deadEnd.value = null
  if (done.letter !== dir) {
    hintShown.value = false
    selected.value = null
    const pushedTo = neighbour(g.puzzle, done.position.player, dir)
    const onTarget = g.puzzle.targets.includes(pushedTo)
    const cell = cellName(g.puzzle, pushedTo)
    if (onTarget) announcement.value = t('crates.play.announce.pushHome', { cell, home: home.value, total: total.value })
    else if (!wayWasOpen && exitOpen(g.puzzle, done.position)) {
      announcement.value = t('crates.play.announce.wayOpen', { cell })
    } else announcement.value = t('crates.play.announce.push', { cell })
  }
  if (isSolved(g.puzzle, done.position)) {
    cancelWalk()
    session.win()
    return true
  }
  if (!plan.value) hintShown.value = false
  return true
}

let walkToken = 0
let walkTimer: ReturnType<typeof setTimeout> | undefined

function cancelWalk(): void {
  walkToken++
  clearTimeout(walkTimer)
}

/** Plays moves one after another; a long walk is shown quickly (at most ≈ 600 ms). */
function runMoves(letters: string): void {
  cancelWalk()
  if (!letters) return
  const per = baseStep() === 0 ? 0 : Math.min(baseStep(), Math.max(25, Math.round(600 / letters.length)))
  stepDuration.value = per
  if (per === 0) {
    for (const letter of letters) if (!step(dirOf(letter))) break
    persist()
    return
  }
  const token = walkToken
  let i = 0
  const next = (): void => {
    if (token !== walkToken) return
    const ok = step(dirOf(letters[i]!))
    i++
    if (!ok || i >= letters.length || !playing.value) {
      persist()
      return
    }
    walkTimer = setTimeout(next, per)
  }
  next()
}

/** A single step from a swipe, a key or an arrow button. */
function singleStep(dir: Dir): void {
  cancelWalk()
  selected.value = null
  stepDuration.value = baseStep()
  if (step(dir)) persist()
}

const DIR_OF: Record<Direction, Dir> = { left: 'l', up: 'u', right: 'r', down: 'd' }

function onTap(cell: number): void {
  const g = game.value
  if (!g || !playing.value) return
  cancelWalk()
  const room = g.puzzle
  const pos = position.value
  if (pos.crates.includes(cell)) {
    const dir = DIRS.find((d) => neighbour(room, pos.player, d) === cell)
    if (dir && selected.value === null) {
      singleStep(dir)
      return
    }
    selected.value = selected.value === cell ? null : cell
    if (selected.value !== null) announcement.value = t('crates.play.selectedCrate', { cell: cellName(room, cell) })
    return
  }
  if (selected.value !== null) {
    const crate = selected.value
    selected.value = null
    if (room.walls[cell]) return
    const path = cratePath(room, pos, crate, cell)
    if (path === null) showToast(t('crates.play.cantReach'))
    else runMoves(path)
    return
  }
  if (room.walls[cell]) return
  const path = walkPath(room, pos, cell)
  if (path) runMoves(path)
}

// --- Undo ----------------------------------------------------------------------------------

const canUndo = computed(() => playing.value && (game.value?.moves.length ?? 0) > 0)
const canUndoPush = computed(() => playing.value && /[LURD]/.test(game.value?.moves ?? ''))

function undo(): void {
  const g = game.value
  if (!g || !canUndo.value) return
  cancelWalk()
  stepDuration.value = baseStep()
  const letter = g.moves[g.moves.length - 1] as MoveLetter
  position.value = undoMove(g.puzzle, position.value, letter)
  g.moves = g.moves.slice(0, -1)
  g.undos += 1
  facing.value = dirOf(letter)
  selected.value = null
  resetHint()
  persist()
}

function undoTo(length: number): void {
  const g = game.value
  if (!g || length >= g.moves.length) return
  cancelWalk()
  stepDuration.value = baseStep()
  g.moves = g.moves.slice(0, length)
  position.value = replay(g.puzzle, g.moves) ?? startPosition(g.puzzle)
  facing.value = g.moves ? dirOf(g.moves[g.moves.length - 1]!) : facing.value
  g.undos += 1
  selected.value = null
  resetHint()
  persist()
}

function undoPush(): void {
  const g = game.value
  if (g && canUndoPush.value) undoTo(undoPushLength(g.moves))
}

// --- Hints ---------------------------------------------------------------------------------

/** The next push of the plan: the walk to it (cells), the crate and the direction. */
const hintView = computed(() => {
  const g = game.value
  if (!g || !hintShown.value || !plan.value) return null
  const found = plan.value.search(/[LURD]/)
  // No push left (a *Way out* room with the way clear): the footprints lead out, no crate.
  const at = found < 0 ? plan.value.length : found
  const walk: number[] = []
  let cell = position.value.player
  for (const letter of plan.value.slice(0, at)) {
    cell = neighbour(g.puzzle, cell, dirOf(letter))
    walk.push(cell)
  }
  if (found < 0) return { walk, crate: -1, dir: dirOf(plan.value[at - 1]!), moves: plan.value }
  const dir = dirOf(plan.value[at]!)
  return { walk, crate: neighbour(g.puzzle, cell, dir), dir, moves: plan.value.slice(0, at + 1) }
})

async function askHint(): Promise<void> {
  const g = game.value
  if (!g || !playing.value || thinking.value) return
  cancelWalk()
  selected.value = null
  deadEnd.value = null
  g.hintsUsed += 1
  saveProgress()
  if (plan.value) {
    hintShown.value = true
    return
  }
  if (g.moves === '') {
    plan.value = g.puzzle.solution
    hintShown.value = true
    return
  }
  const token = ++hintToken
  thinking.value = true
  const answer = await requestHint(g.puzzle, g.moves).catch(() => ({ kind: 'unknown' as const }))
  if (token !== hintToken || game.value !== g) return
  thinking.value = false
  if (answer.kind === 'plan') {
    plan.value = answer.moves
    hintShown.value = true
  } else if (answer.kind === 'dead') {
    deadEnd.value = { undoTo: answer.undoTo }
  } else {
    showToast(t('crates.play.noHint'))
  }
}

function applyHint(): void {
  if (hintView.value) runMoves(hintView.value.moves)
}

const hintText = computed(() => {
  const h = hintView.value
  if (!h || !puzzle.value) return ''
  if (h.crate < 0) return t('crates.play.hintWalkOut')
  return t('crates.play.hintPush', { cell: cellName(puzzle.value, h.crate), dir: t(`crates.play.dirs.${h.dir}`) })
})

// --- Keyboard --------------------------------------------------------------------------------

function readRow(): void {
  const room = puzzle.value
  if (!room) return
  const row = Math.floor(position.value.player / room.cols)
  const stuckSet = new Set(stuck.value)
  const cells = rowCells(room, row).map((cell) => describeCell(room, position.value, stuckSet, cell))
  announcement.value = t('crates.play.announce.row', { row, cells: cells.join(', ') })
}

function onKeydown(event: KeyboardEvent): void {
  // Ctrl/⌘+Z is the session's (`onUndo`).
  if (event.ctrlKey || event.metaKey || event.altKey) return
  if (isTypingTarget(event.target) || !playing.value || dialogOpen.value || showRules.value) return
  const direction = directionFromKey(event.key)
  if (direction) {
    event.preventDefault()
    singleStep(DIR_OF[direction])
    return
  }
  const actions: Record<string, () => void> = {
    z: undo,
    x: undoPush,
    h: () => void askHint(),
    l: readRow,
    r: () => (confirmRestart.value = true),
  }
  const action = actions[event.key.toLowerCase()]
  if (action) {
    event.preventDefault()
    action()
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onBeforeUnmount(() => {
  cancelWalk()
  window.removeEventListener('keydown', onKeydown)
})

// --- Restart ---------------------------------------------------------------------------------

const confirmRestart = ref(false)

function confirmedRestart(): void {
  confirmRestart.value = false
  if (game.value) session.restart(fresh(game.value.puzzle))
}

// --- Result ----------------------------------------------------------------------------------

const resultRows = computed(() => {
  const g = game.value
  if (!g || !result.value) return []
  return [
    { label: t('common.difficulty'), value: t(`difficulty.${g.puzzle.difficulty}`) },
    ...(mode.value === 'exit' ? [{ label: t('crates.modes.label'), value: t('crates.modes.exit') }] : []),
    { label: t('common.size'), value: sizeLabel(g.puzzle.difficulty, mode.value) },
    { label: t('common.time'), value: formatDuration(result.value.timeMs), highlight: result.value.newBest },
    { label: t('crates.play.moves'), value: String(g.moves.length) },
    { label: t('crates.play.pushes'), value: String(pushes.value) },
    { label: t('common.hints'), value: String(g.hintsUsed) },
  ]
})

session.init()
</script>

<template>
  <PlayBar
    v-model:rules-open="showRules"
    :title="t('crates.name')"
    back-to="/crates"
    :elapsed-ms="status === 'loading' ? null : stopwatch.elapsedMs.value"
    :rules-label="t('common.rules')"
    :rules-title="t('crates.rules.title')"
    :tutorial="{ name: 'crates-tutorial' }"
  >
    <CratesRules :mode="mode" />
  </PlayBar>

  <main v-if="game && puzzle" class="puzzle-play" :class="{ 'play--pad': cratesSettings.pad }">
    <GameBackdrop game="crates" />
    <div class="info">
      <p v-if="thinking" class="info__hint">{{ t('crates.play.thinking') }}</p>
      <p v-else-if="deadEnd" class="info__hint">{{ t('crates.play.deadEnd') }}</p>
      <p v-else-if="hintView" class="info__hint">
        <strong>{{ t('crates.play.hint') }}:</strong> {{ hintText }}
      </p>
      <div v-else class="hud tabular">
        <div class="hud__item">
          <span class="hud__label">{{ t('common.difficulty') }}</span>
          <span class="hud__value hud__value--level">{{ levelLabel }}</span>
        </div>
        <div class="hud__item">
          <span class="hud__label">{{ t('crates.play.moves') }}</span>
          <span class="hud__value">{{ game.moves.length }}</span>
        </div>
        <div class="hud__item">
          <span class="hud__label">{{ t('crates.play.pushes') }}</span>
          <span class="hud__value">{{ pushes }}</span>
        </div>
        <div v-if="mode === 'platforms'" class="hud__item">
          <span class="hud__label">{{ t('crates.play.home') }}</span>
          <span class="hud__value">{{ home }} / {{ total }}</span>
        </div>
      </div>
    </div>
    <p class="visually-hidden" aria-live="polite">{{ hintView ? hintText : announcement }}</p>

    <div class="board-wrap">
      <CratesBoard
        :room="puzzle"
        :position="position"
        :facing="facing"
        :step-ms="stepDuration"
        :stuck="stuck"
        :hint="hintView"
        :selected="selected"
        :bump="bump"
        :won="status === 'won'"
        :disabled="!playing"
        @step="singleStep"
        @tap="onTap"
      />
    </div>

    <DirectionPad v-if="cratesSettings.pad" game="crates" @turn="(d) => singleStep(DIR_OF[d])" />

    <div v-if="hintView" class="toolbar">
      <AppButton class="toolbar__icon" icon="close" :label="t('common.close')" @click="hintShown = false" />
      <AppButton variant="primary" @click="applyHint">{{ t('common.apply') }}</AppButton>
    </div>
    <div v-else-if="deadEnd" class="toolbar">
      <AppButton class="toolbar__icon" icon="close" :label="t('common.close')" @click="deadEnd = null" />
      <AppButton
        v-if="deadEnd.undoTo !== null"
        variant="primary"
        icon="undo"
        @click="undoTo(deadEnd.undoTo)"
      >
        {{ t('crates.play.deadEndUndo') }}
      </AppButton>
      <AppButton v-else icon="undo" :disabled="!canUndoPush" @click="undoPush">{{ t('crates.play.undoPush') }}</AppButton>
    </div>
    <div v-else class="toolbar">
      <AppButton class="toolbar__icon" icon="undo" :disabled="!canUndo" :label="t('crates.play.undo')" @click="undo" />
      <AppButton icon="undo" :disabled="!canUndoPush" @click="undoPush">{{ t('crates.play.undoPush') }}</AppButton>
      <AppButton icon="hint" :disabled="!playing || thinking" @click="askHint">{{ t('common.hint') }}</AppButton>
      <AppButton
        class="toolbar__icon"
        icon="restart"
        :disabled="!playing"
        :label="t('crates.play.restart')"
        @click="confirmRestart = true"
      />
    </div>
  </main>

  <ConfirmDialog
    :open="confirmRestart"
    :message="t('crates.play.restartConfirm')"
    :confirm-label="t('crates.play.restart')"
    danger
    @confirm="confirmedRestart"
    @cancel="confirmRestart = false"
  />

  <ResultDialog
    :on-menu="session.goToMenu"
    :menu-label="t('crates.play.toMenu')"
    :on-home="session.goHome"
    :open="showResult"
    :title="t('common.solved')"
    :share="result && game ? { game: 'crates', variant: statVariant(mode, game.puzzle.difficulty), seed: game.puzzle.seed, result: formatDuration(result.timeMs), kind: 'time', newBest: result.newBest } : undefined"
    :subtitle="t(mode === 'exit' ? 'crates.result.exitText' : 'crates.result.solvedText')"
    :rows="resultRows"
    :badge="result?.newBest ? t('common.newBest') : undefined"
  >
    <template #actions>
      <AppButton variant="primary" block @click="session.playAgain">{{ t('common.newGame') }}</AppButton>
    </template>
  </ResultDialog>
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
  color: var(--game-crates);
}

.board-wrap {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  width: 100%;
  min-height: 0;
  max-width: 560px;
  border-radius: var(--radius-sm, 4px);
}
</style>
