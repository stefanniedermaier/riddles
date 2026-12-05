<script setup lang="ts">
import { watch } from 'vue'

import { t } from '@/core/i18n'
import { usePortraitOnly } from '@/core/orientation'

/**
 * Cave Flyer is flown upright on a phone: held sideways, the field would be a thin strip under
 * the browser's bars. The view asks for portrait; where the browser refuses, this note covers
 * the screen until the phone is turned (`change` tells the view, which pauses the flight).
 */
const emit = defineEmits<{ change: [sideways: boolean] }>()

const sideways = usePortraitOnly()
watch(sideways, (on) => emit('change', on))
</script>

<template>
  <div v-if="sideways" class="upright" role="alert">
    <svg class="upright__icon" viewBox="0 0 64 64" aria-hidden="true">
      <!-- A phone standing upright and an arrow turning it there. -->
      <rect x="20" y="8" width="24" height="44" rx="4" />
      <line x1="28" y1="46" x2="36" y2="46" />
      <path d="M10 30 A22 22 0 0 1 22 10" />
      <path d="M15 9 L22 10 L20 17" />
    </svg>
    <p>{{ t('caveflyer.play.upright') }}</p>
  </div>
</template>

<style scoped>
.upright {
  position: fixed;
  inset: 0;
  z-index: var(--z-flight);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-3);
  padding: max(var(--space-4), env(safe-area-inset-top)) max(var(--space-4), env(safe-area-inset-right))
    max(var(--space-4), env(safe-area-inset-bottom)) max(var(--space-4), env(safe-area-inset-left));
  background: radial-gradient(circle at 50% 40%, #12304a, #060e18 70%);
  color: #fff6d6;
  text-align: center;
}

.upright p {
  max-width: 22em;
  margin: 0;
  font-size: var(--text-md);
  font-weight: 700;
}

.upright__icon {
  width: 72px;
  height: 72px;
  fill: none;
  stroke: #8ff3ff;
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}
</style>
