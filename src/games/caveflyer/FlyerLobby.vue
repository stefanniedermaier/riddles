<script setup lang="ts">
import ArcadeLobby from '@/components/ArcadeLobby.vue'
import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { getVariantStats } from '@/core/stats'
import FlyerRules from './FlyerRules.vue'
import { VARIANTS, type Variant } from './index'
import type { FlyerRun } from './logic/engine'
import { bestSpeeds, loadRun } from './store'

function item(variant: Variant, run: FlyerRun | null) {
  const best = getVariantStats('caveflyer', variant).bestScore
  const bestSpeed = bestSpeeds.value[variant]
  const score = best !== undefined ? formatNumber(best) : ''
  return {
    label: t(`caveflyer.variants.${variant}`),
    detail: run
      ? t('caveflyer.lobby.continue', { score: formatNumber(run.score), speed: t(`caveflyer.speeds.${run.speed}`) })
      : t(`caveflyer.variantDetails.${variant}`),
    meta:
      best === undefined
        ? undefined
        : bestSpeed
          ? t('caveflyer.lobby.best', { score, speed: t(`caveflyer.speeds.${bestSpeed}`) })
          : t('caveflyer.lobby.bestPlain', { score }),
  }
}
</script>

<template>
  <ArcadeLobby game="caveflyer" :variants="VARIANTS" :load="loadRun" :item="item">
    <template #rules><FlyerRules /></template>
  </ArcadeLobby>
</template>
