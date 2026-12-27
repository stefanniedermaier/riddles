<script setup lang="ts">
import PuzzleLobby from '@/components/PuzzleLobby.vue'
import { formatDuration } from '@/core/format'
import { t } from '@/core/i18n'
import NonogramRules from './NonogramRules.vue'
import { solvedPictures } from './album'
import { DIFFICULTIES, saveSlot, sizeLabel, VARIANTS, variantName, type Variant } from './index'
import { PICTURE_COUNT, type NonogramSave } from './logic/types'
import { nonogramPool } from './pool'

function savedLabel(saved: NonogramSave): string {
  const { difficulty, width, height } = saved.puzzle
  return `${variantName(difficulty)} · ${t('nonogram.sizeLabel', { width, height })} · ${formatDuration(saved.elapsedMs)}`
}

/** The size – for *Pictures* also how many of them have been found. */
const found = solvedPictures().size
const detail = (variant: Variant): string =>
  variant === 'pictures'
    ? `${sizeLabel(variant)} · ${t('nonogram.picturesFound', { found, total: PICTURE_COUNT })}`
    : sizeLabel(variant)

// Pictures need no generating: only the generated difficulties are prefetched.
const warm = (): void => nonogramPool.warm(DIFFICULTIES)
</script>

<template>
  <PuzzleLobby
    game="nonogram"
    :variants="VARIANTS"
    :save="saveSlot"
    :saved-label="savedLabel"
    :variant-name="variantName"
    :variant-detail="detail"
    :warm="warm"
  >
    <template #rules><NonogramRules /></template>
  </PuzzleLobby>
</template>
