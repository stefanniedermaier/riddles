<script setup lang="ts">
import { computed } from 'vue'

import SegmentedControl from '@/components/SegmentedControl.vue'
import ToggleRow from '@/components/ToggleRow.vue'
import { t } from '@/core/i18n'
import { CONTROLS, controlOf, mazeSettings, SENSITIVITIES, sensitivityOf, type Control, type Sensitivity } from './settings'

const controlOptions = computed(() => CONTROLS.map((value) => ({ value, label: t(`tiltmaze.settings.controls.${value}`) })))
const sensitivityOptions = computed(() =>
  SENSITIVITIES.map((value) => ({ value, label: t(`tiltmaze.settings.sensitivities.${value}`) })),
)

const control = computed<Control>({
  get: () => controlOf(mazeSettings.value.control),
  set: (value) => (mazeSettings.value = { ...mazeSettings.value, control: value }),
})

const sensitivity = computed<Sensitivity>({
  get: () => sensitivityOf(mazeSettings.value.sensitivity),
  set: (value) => (mazeSettings.value = { ...mazeSettings.value, sensitivity: value }),
})
</script>

<template>
  <div class="maze-settings">
    <div class="field">
      <span class="field__label">{{ t('tiltmaze.settings.control') }}</span>
      <SegmentedControl v-model="control" :options="controlOptions" :label="t('tiltmaze.settings.control')" />
      <span class="field__desc">{{ t('tiltmaze.settings.controlDesc') }}</span>
    </div>
    <div class="field">
      <span class="field__label">{{ t('tiltmaze.settings.sensitivity') }}</span>
      <SegmentedControl v-model="sensitivity" :options="sensitivityOptions" :label="t('tiltmaze.settings.sensitivity')" />
    </div>
    <ToggleRow
      v-model="mazeSettings.vibration"
      :label="t('tiltmaze.settings.vibration')"
      :description="t('tiltmaze.settings.vibrationDesc')"
    />
  </div>
</template>

<style scoped>
.maze-settings {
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
