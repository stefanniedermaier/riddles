<script setup lang="ts">
import ArcadeLobby from '@/components/ArcadeLobby.vue'
import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { getVariantStats } from '@/core/stats'
import BubblesRules from './BubblesRules.vue'
import SpaceBackdrop from './SpaceBackdrop.vue'
import { VARIANTS, type Variant } from './index'
import type { BubblesRun } from './logic/engine'
import { bestTimeSpeed, levelProgress, loadRun } from './store'

function item(variant: Variant, run: BubblesRun | null) {
  const best = getVariantStats('bubbles', variant).bestScore
  if (variant === 'levels') {
    const level = run?.level ?? levelProgress.value.level
    return {
      label: t('bubbles.lobby.level', { level }),
      detail: run ? t('bubbles.lobby.continueLevel', { level }) : t('bubbles.variantDetails.levels'),
      meta: best !== undefined ? t('bubbles.lobby.best', { score: formatNumber(best) }) : undefined,
    }
  }
  const score = best !== undefined ? formatNumber(best) : ''
  const speed = variant === 'time' ? bestTimeSpeed.value.speed : null
  return {
    label: t(`bubbles.variants.${variant}`),
    detail: run ? t('bubbles.lobby.continue', { score: formatNumber(run.score) }) : t(`bubbles.variantDetails.${variant}`),
    meta:
      best === undefined
        ? undefined
        : speed
          ? t('bubbles.lobby.bestSpeed', { score, speed: t(`bubbles.speeds.${speed}`) })
          : t('bubbles.lobby.best', { score }),
  }
}

/** The running game played last (by the statistics' last start or finish), for "Continue". */
function latest(saved: Readonly<Record<Variant, BubblesRun | null>>) {
  const running = VARIANTS.filter((variant) => saved[variant] !== null)
  const playedAt = (variant: Variant) => getVariantStats('bubbles', variant).lastPlayedAt ?? ''
  const variant = running.sort((a, b) => playedAt(b).localeCompare(playedAt(a)))[0]
  const run = variant ? saved[variant] : null
  if (!variant || !run) return null
  return {
    variant,
    detail:
      variant === 'levels'
        ? t('bubbles.lobby.level', { level: run.level })
        : t('bubbles.lobby.continueDetail', { mode: t(`bubbles.variants.${variant}`), score: formatNumber(run.score) }),
  }
}
</script>

<template>
  <ArcadeLobby
    game="bubbles"
    :variants="VARIANTS"
    :load="loadRun"
    :item="item"
    :continue-with="latest"
    :played="levelProgress.level > 1"
    :tint="false"
  >
    <template #backdrop><SpaceBackdrop /></template>
    <template #rules><BubblesRules /></template>
  </ArcadeLobby>
</template>
