<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import ChoiceList from '@/components/ChoiceList.vue'
import ContinueButton from '@/components/ContinueButton.vue'
import GameSettingsButton from '@/components/GameSettingsButton.vue'
import ShareRecordsButton from '@/components/ShareRecordsButton.vue'
import LobbyHero from '@/components/LobbyHero.vue'
import RulesCard from '@/components/RulesCard.vue'
import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { useChallengeVariant } from '@/core/share'
import { getVariantStats } from '@/core/stats'
import BubblesRules from './BubblesRules.vue'
import SpaceBackdrop from './SpaceBackdrop.vue'
import { VARIANTS, type Variant } from './index'
import { bestTimeSpeed, levelProgress, loadRun } from './store'

const router = useRouter()
const challenge = useChallengeVariant()

// Storage is not reactive; the lobby remounts on every visit, so reading once is enough.
const saved = Object.fromEntries(VARIANTS.map((variant) => [variant, loadRun(variant)])) as Record<
  Variant,
  ReturnType<typeof loadRun>
>

/** Players who already played see the instructions below the list instead of above. */
const hasPlayed =
  VARIANTS.some((variant) => getVariantStats('bubbles', variant).started > 0 || saved[variant] !== null) ||
  levelProgress.value.level > 1

const items = computed(() =>
  VARIANTS.map((variant) => {
    const run = saved[variant]
    const best = getVariantStats('bubbles', variant).bestScore
    if (variant === 'levels') {
      const level = run?.level ?? levelProgress.value.level
      return {
        id: variant,
        label: t('bubbles.lobby.level', { level }),
        detail: run ? t('bubbles.lobby.continueLevel', { level }) : t('bubbles.variantDetails.levels'),
        meta: best !== undefined ? t('bubbles.lobby.best', { score: formatNumber(best) }) : undefined,
      }
    }
    const score = best !== undefined ? formatNumber(best) : ''
    const speed = variant === 'time' ? bestTimeSpeed.value.speed : null
    return {
      id: variant,
      label: t(`bubbles.variants.${variant}`),
      detail: run ? t('bubbles.lobby.continue', { score: formatNumber(run.score) }) : t(`bubbles.variantDetails.${variant}`),
      meta:
        best === undefined
          ? undefined
          : speed
            ? t('bubbles.lobby.bestSpeed', { score, speed: t(`bubbles.speeds.${speed}`) })
            : t('bubbles.lobby.best', { score }),
    }
  }),
)

/** The running game played last (by the statistics' last start or finish), for "Continue". */
const latest = computed(() => {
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
})

function select(id: string): void {
  const variant = id as Variant
  void router.push({
    name: 'bubbles-play',
    params: { variant },
    query: saved[variant] ? {} : { new: '1' },
  })
}
</script>

<template>
  <SpaceBackdrop />
  <AppBar :title="t('bubbles.name')" back-to="/">
    <template #actions>
      <ShareRecordsButton game="bubbles" />
      <GameSettingsButton game="bubbles" />
    </template>
  </AppBar>
  <main class="page lobby" style="--lobby-accent: var(--game-bubbles)" :class="{ 'lobby--played': hasPlayed }">
    <LobbyHero game="bubbles" :tint="false" />
    <RulesCard class="intro" :title="t('bubbles.lobby.howToTitle')" accent="var(--game-bubbles)">
      <BubblesRules />
    </RulesCard>
    <div class="choices-group variants">
      <ContinueButton v-if="latest" :detail="latest.detail" @click="select(latest.variant)" />
      <ChoiceList :items="items" :highlight="challenge" @select="select" />
    </div>
  </main>
</template>

<style scoped>
.lobby {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

/* Returning players: modes first, instructions at the bottom. */
.lobby--played .intro {
  order: 2;
}

.choices-group {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
</style>
