<script setup lang="ts">
import { computed } from 'vue'

import SegmentedControl from '@/components/SegmentedControl.vue'
import ToggleRow from '@/components/ToggleRow.vue'
import { t } from '@/core/i18n'
import { cratesSettings, STUCK_OPTIONS, WALK_OPTIONS } from './settings'

type Stuck = (typeof STUCK_OPTIONS)[number]
type Walk = (typeof WALK_OPTIONS)[number]

const STUCK_LABEL = { auto: 'stuckAuto', on: 'stuckOn', off: 'stuckOff' } as const
const WALK_LABEL = { normal: 'walkNormal', fast: 'walkFast' } as const

const stuckOptions = computed(() => STUCK_OPTIONS.map((value) => ({ value, label: t(`crates.settings.${STUCK_LABEL[value]}`) })))
const walkOptions = computed(() => WALK_OPTIONS.map((value) => ({ value, label: t(`crates.settings.${WALK_LABEL[value]}`) })))

const stuck = computed<Stuck>({
  get: () => ((STUCK_OPTIONS as readonly string[]).includes(cratesSettings.value.showStuck) ? (cratesSettings.value.showStuck as Stuck) : 'auto'),
  set: (value) => (cratesSettings.value.showStuck = value),
})
const walk = computed<Walk>({
  get: () => (cratesSettings.value.walk === 'fast' ? 'fast' : 'normal'),
  set: (value) => (cratesSettings.value.walk = value),
})
</script>

<template>
  <div class="crates-settings">
    <div class="field">
      <span class="field__label">{{ t('crates.settings.showStuck') }}</span>
      <span class="field__desc">{{ t('crates.settings.showStuckDesc') }}</span>
      <SegmentedControl v-model="stuck" :options="stuckOptions" :label="t('crates.settings.showStuck')" />
    </div>
    <div class="field">
      <span class="field__label">{{ t('crates.settings.walk') }}</span>
      <SegmentedControl v-model="walk" :options="walkOptions" :label="t('crates.settings.walk')" />
    </div>
    <ToggleRow v-model="cratesSettings.pad" :label="t('crates.settings.pad')" :description="t('crates.settings.padDesc')" />
  </div>
</template>

<style scoped>
.crates-settings {
  display: flex;
  flex-direction: column;
}

.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-3) var(--space-4) var(--space-1);
}

.field__label {
  font-weight: 500;
}

.field__desc {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}
</style>
