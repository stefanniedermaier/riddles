<script setup lang="ts">
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import ContinueButton from '@/components/ContinueButton.vue'
import PuzzleLobby from '@/components/PuzzleLobby.vue'
import SegmentedControl from '@/components/SegmentedControl.vue'
import { formatDuration } from '@/core/format'
import { t } from '@/core/i18n'
import CratesRules from './CratesRules.vue'
import { DIFFICULTIES, modePrefix, parseVariant, saveSlotOf, sizeLabel, type Difficulty } from './index'
import { isMode, MODES, statVariant, type CratesMode, type CratesSave } from './logic/types'
import { poolOf } from './pool'
import { cratesSettings } from './settings'

/** Selected kind of room (remembered between visits). */
const mode = computed<CratesMode>({
  get: () => (isMode(cratesSettings.value.lastMode) ? cratesSettings.value.lastMode : 'platforms'),
  set: (value) => {
    cratesSettings.value.lastMode = value
  },
})

/** A challenge link names a statistics variant (`hard`, `exit-easy`): switch to its kind of room. */
const route = useRoute()
const challenge = typeof route.query.challenge === 'string' ? parseVariant(route.query.challenge) : null
if (challenge) mode.value = challenge.mode
const challengeHighlight = computed(() => {
  if (!challenge) return undefined
  return challenge.mode === mode.value ? challenge.difficulty : ''
})

const modeOptions = computed(() => MODES.map((value) => ({ value, label: t(`crates.modes.${value}`) })))

const savedLabel = (saved: CratesSave, kind: CratesMode = mode.value): string => {
  const { difficulty } = saved.puzzle
  return modePrefix(kind, `${t(`difficulty.${difficulty}`)} · ${sizeLabel(difficulty, kind)} · ${formatDuration(saved.elapsedMs)}`)
}

/** Running games of both kinds, shown above the switch. */
const router = useRouter()
const running = computed(() =>
  MODES.flatMap((kind) => {
    const saved = saveSlotOf(kind).load()
    return saved ? [{ kind, detail: savedLabel(saved, kind) }] : []
  }),
)

function resume(kind: CratesMode): void {
  void router.push({ name: 'crates-play', query: kind === 'exit' ? { mode: 'exit' } : {} })
}

// Prepare one room per difficulty of the selected kind in the background.
const warm = (): void => poolOf(mode.value).warm(DIFFICULTIES)
watch(mode, warm)
</script>

<template>
  <PuzzleLobby
    game="crates"
    :variants="DIFFICULTIES"
    :save="saveSlotOf(mode)"
    :saved-label="savedLabel"
    :variant-detail="(difficulty: Difficulty) => sizeLabel(difficulty, mode)"
    :stats-variant="(difficulty: Difficulty) => statVariant(mode, difficulty)"
    :play-query="mode === 'exit' ? { mode: 'exit' } : {}"
    :highlight="challengeHighlight"
    :warm="warm"
  >
    <template #continue>
      <ContinueButton v-for="entry in running" :key="entry.kind" :detail="entry.detail" @click="resume(entry.kind)" />
    </template>
    <template #header>
      <SegmentedControl v-model="mode" :options="modeOptions" :label="t('crates.modes.label')" />
    </template>
    <template #rules><CratesRules :mode="mode" /></template>
  </PuzzleLobby>
</template>
