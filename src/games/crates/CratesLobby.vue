<script setup lang="ts">
import PuzzleLobby from '@/components/PuzzleLobby.vue'
import { formatDuration } from '@/core/format'
import { t } from '@/core/i18n'
import CratesRules from './CratesRules.vue'
import { DIFFICULTIES, saveSlot, sizeLabel } from './index'
import type { CratesSave } from './logic/types'
import { cratesPool } from './pool'

function savedLabel(saved: CratesSave): string {
  const { difficulty } = saved.puzzle
  return `${t(`difficulty.${difficulty}`)} · ${sizeLabel(difficulty)} · ${formatDuration(saved.elapsedMs)}`
}

const warm = (): void => cratesPool.warm(DIFFICULTIES)
</script>

<template>
  <PuzzleLobby
    game="crates"
    :variants="DIFFICULTIES"
    :save="saveSlot"
    :saved-label="savedLabel"
    :variant-detail="sizeLabel"
    :warm="warm"
  >
    <template #rules><CratesRules /></template>
  </PuzzleLobby>
</template>
