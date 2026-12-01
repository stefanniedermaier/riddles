<script setup lang="ts">
import ArcadeLobby from '@/components/ArcadeLobby.vue'
import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { getVariantStats } from '@/core/stats'
import { VARIANTS, type Variant } from './index'
import { targetOf, type MergeRun } from './logic/engine'
import MergeRules from './MergeRules.vue'
import { loadRun, records } from './store'

function item(variant: Variant, run: MergeRun | null) {
  const best = getVariantStats('merge', variant).bestScore
  const highest = records.value[variant]
  const meta = [
    best !== undefined ? t('merge.lobby.best', { score: formatNumber(best) }) : null,
    highest > 0 ? t('merge.lobby.highest', { value: formatNumber(highest) }) : null,
  ]
    .filter(Boolean)
    .join(' · ')
  return {
    label: t(`merge.variants.${variant}`),
    detail: run
      ? t('merge.lobby.continue', { score: formatNumber(run.score) })
      : t('merge.lobby.target', { target: formatNumber(targetOf(variant)) }),
    meta: meta || undefined,
  }
}
</script>

<template>
  <ArcadeLobby game="merge" :variants="VARIANTS" :load="loadRun" :item="item">
    <template #rules><MergeRules /></template>
  </ArcadeLobby>
</template>
