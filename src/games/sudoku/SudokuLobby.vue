<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import ContinueButton from '@/components/ContinueButton.vue'
import PuzzleLobby from '@/components/PuzzleLobby.vue'
import SegmentedControl from '@/components/SegmentedControl.vue'
import { formatDuration } from '@/core/format'
import { t } from '@/core/i18n'

import { poolOf } from './generate'
import { saveSlotOf } from './index'
import { difficultiesOf, isMode, statVariant, type Difficulty, type SudokuMode, type SudokuSave } from './logic/types'
import { sudokuSettings } from './settings'
import SudokuRules from './SudokuRules.vue'

/** Selected grid (remembered between visits). */
const mode = computed<SudokuMode>({
  get: () => (isMode(sudokuSettings.value.lastMode) ? sudokuSettings.value.lastMode : 'classic'),
  set: (value) => {
    sudokuSettings.value.lastMode = value
  },
})

/**
 * A challenge link names a statistics variant (`hard`, `mini-easy`): switch to its grid and
 * mark its difficulty.
 */
const route = useRoute()
const challenge = typeof route.query.challenge === 'string' ? route.query.challenge : undefined
if (challenge?.startsWith('mini-')) mode.value = 'mini'
else if (challenge) mode.value = 'classic'
const challengeHighlight = computed(() => {
  if (!challenge) return undefined
  const mini = challenge.startsWith('mini-')
  if (mini !== (mode.value === 'mini')) return ''
  return mini ? challenge.slice(5) : challenge
})

const modeOptions = computed(() => [
  { value: 'classic', label: t('sudoku.modes.classic') },
  { value: 'mini', label: t('sudoku.modes.mini') },
])

const gridOf = (grid: SudokuMode) => (grid === 'mini' ? '6×6' : '9×9')

const savedLabel = (saved: SudokuSave, grid: SudokuMode = mode.value) =>
  t('sudoku.lobby.continueDetail', {
    grid: gridOf(grid),
    difficulty: t(`difficulty.${saved.puzzle.difficulty}`),
    time: formatDuration(saved.elapsedMs),
  })

/** Running games of both grids, shown above the grid switch (each with its size). */
const router = useRouter()
const running = computed(() =>
  (['classic', 'mini'] as const).flatMap((grid) => {
    const saved = saveSlotOf(grid).load()
    return saved ? [{ grid, detail: savedLabel(saved, grid) }] : []
  }),
)

function resume(grid: SudokuMode): void {
  void router.push({ name: 'sudoku-play', query: grid === 'mini' ? { mode: 'mini' } : {} })
}

const bestLabel = (_: Difficulty, best: number | undefined) =>
  best !== undefined ? t('sudoku.lobby.best', { time: formatDuration(best) }) : t('sudoku.lobby.noBest')

// Prepare one puzzle per difficulty of the selected grid in the background.
watch(mode, (current) => poolOf(current).warm(difficultiesOf(current)), { immediate: true })
</script>

<template>
  <PuzzleLobby
    game="sudoku"
    :variants="difficultiesOf(mode)"
    :save="saveSlotOf(mode)"
    :saved-label="savedLabel"
    :variant-detail="bestLabel"
    :best-meta="false"
    :stats-variant="(difficulty: Difficulty) => statVariant(mode, difficulty)"
    :play-query="mode === 'mini' ? { mode: 'mini' } : {}"
    :highlight="challengeHighlight"
  >
    <template #continue>
      <ContinueButton v-for="entry in running" :key="entry.grid" :detail="entry.detail" @click="resume(entry.grid)" />
    </template>
    <template #header>
      <SegmentedControl v-model="mode" :options="modeOptions" :label="t('sudoku.modes.label')" />
    </template>
    <template #rules>
      <SudokuRules :mode="mode" />
    </template>
  </PuzzleLobby>
</template>
