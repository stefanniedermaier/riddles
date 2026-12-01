<script setup lang="ts">
import ArcadeLobby from '@/components/ArcadeLobby.vue'
import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { getVariantStats } from '@/core/stats'
import GardenBackdrop from './GardenBackdrop.vue'
import type { ShapesRun } from './logic/modes'
import { MODES, type Mode } from './logic/types'
import ShapesRules from './ShapesRules.vue'
import { levelProgress, loadRun } from './store'

function item(mode: Mode, run: ShapesRun | null) {
  if (mode === 'levels') {
    const level = run?.level?.n ?? levelProgress.value.level
    return {
      label: t('shapes.lobby.level', { level }),
      detail: run ? t('shapes.lobby.continueLevel', { level }) : t('shapes.modeInfo.levels'),
    }
  }
  const best = getVariantStats('shapes', mode).bestScore
  return {
    label: t(`shapes.modes.${mode}`),
    detail: run ? t('shapes.lobby.continue', { score: formatNumber(run.score) }) : t(`shapes.modeInfo.${mode}`),
    meta: best !== undefined ? t('shapes.lobby.best', { score: formatNumber(best) }) : undefined,
  }
}
</script>

<template>
  <ArcadeLobby
    game="shapes"
    :variants="MODES"
    :load="loadRun"
    :item="item"
    :played="levelProgress.level > 1"
    :tint="false"
    param="mode"
  >
    <template #backdrop><GardenBackdrop /></template>
    <template #rules><ShapesRules /></template>
  </ArcadeLobby>
</template>
