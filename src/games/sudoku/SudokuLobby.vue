<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute } from 'vue-router'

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

const savedLabel = (saved: SudokuSave) =>
  t('sudoku.lobby.continueDetail', {
    difficulty: t(`difficulty.${saved.puzzle.difficulty}`),
    time: formatDuration(saved.elapsedMs),
  })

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
    <template #header>
      <SegmentedControl v-model="mode" :options="modeOptions" :label="t('sudoku.modes.label')" />
    </template>
    <template #rules>
      <SudokuRules :mode="mode" />
    </template>
  </PuzzleLobby>
</template>
