<script setup lang="ts">
import ArcadeLobby from '@/components/ArcadeLobby.vue'
import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { getVariantStats } from '@/core/stats'
import BlocksRules from './BlocksRules.vue'
import type { BlocksRun } from './logic/engine'
import { loadRun } from './store'

/** The only mode; its entry is "New game" (continuing has its own button). */
const VARIANTS = ['classic'] as const

function item() {
  const best = getVariantStats('blocks', 'classic').bestScore
  return {
    label: t('common.newGame'),
    detail: t('blocks.lobby.newGameDetail'),
    meta: best !== undefined ? t('blocks.lobby.best', { score: formatNumber(best) }) : undefined,
  }
}

function resume(saved: Readonly<Record<'classic', BlocksRun | null>>) {
  const run = saved.classic
  if (!run) return null
  return {
    variant: 'classic' as const,
    label: t('blocks.lobby.continue'),
    detail: t('blocks.lobby.continueDetail', { score: formatNumber(run.score) }),
  }
}
</script>

<template>
  <ArcadeLobby
    game="blocks"
    :variants="VARIANTS"
    :load="loadRun"
    :item="item"
    :continue-with="resume"
    :param="null"
    replace-saved
  >
    <template #rules><BlocksRules /></template>
  </ArcadeLobby>
</template>
