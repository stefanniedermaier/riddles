<script setup lang="ts">
import ArcadeLobby from '@/components/ArcadeLobby.vue'
import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { getVariantStats } from '@/core/stats'
import { VARIANTS, type Variant } from './index'
import type { SnakeRun } from './logic/engine'
import SnakeRules from './SnakeRules.vue'
import { bestSpeeds, loadRun } from './store'

function item(variant: Variant, run: SnakeRun | null) {
  const best = getVariantStats('snake', variant).bestScore
  const bestSpeed = bestSpeeds.value[variant]
  const score = best !== undefined ? formatNumber(best) : ''
  return {
    label: t(`snake.variants.${variant}`),
    detail: run
      ? t('snake.lobby.continue', { score: formatNumber(run.score), speed: t(`snake.speeds.${run.speed}`) })
      : t(`snake.variantDetails.${variant}`),
    meta:
      best === undefined
        ? undefined
        : bestSpeed
          ? t('snake.lobby.best', { score, speed: t(`snake.speeds.${bestSpeed}`) })
          : t('snake.lobby.bestPlain', { score }),
  }
}
</script>

<template>
  <ArcadeLobby game="snake" :variants="VARIANTS" :load="loadRun" :item="item">
    <template #rules><SnakeRules /></template>
  </ArcadeLobby>
</template>
