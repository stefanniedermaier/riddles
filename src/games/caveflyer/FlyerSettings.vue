<script setup lang="ts">
import SegmentedControl from '@/components/SegmentedControl.vue'
import { t } from '@/core/i18n'
import { chosenSpeed, speedOptions } from './speeds'
</script>

<template>
  <div class="flyer-settings">
    <div class="field">
      <span class="field__label">{{ t('caveflyer.settings.speed') }}</span>
      <SegmentedControl v-model="chosenSpeed" :options="speedOptions" :label="t('caveflyer.settings.speed')" />
    </div>
  </div>
</template>

<style scoped>
.flyer-settings {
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
</style>
