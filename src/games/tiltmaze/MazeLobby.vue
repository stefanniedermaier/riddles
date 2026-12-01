<script setup lang="ts">
import PuzzleLobby from '@/components/PuzzleLobby.vue'
import { formatDuration } from '@/core/format'
import { t } from '@/core/i18n'
import MazeRules from './MazeRules.vue'
import { DIFFICULTIES, saveSlot, sizeLabel, type TiltMazeSave } from './index'

function savedLabel(saved: TiltMazeSave): string {
  return `${t(`difficulty.${saved.run.difficulty}`)} · ${formatDuration(saved.elapsedMs)}`
}
</script>

<template>
  <PuzzleLobby game="tiltmaze" :variants="DIFFICULTIES" :save="saveSlot" :saved-label="savedLabel" :variant-detail="sizeLabel">
    <template #rules><MazeRules /></template>
  </PuzzleLobby>
</template>
