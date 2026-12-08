<script setup lang="ts">
import { t } from '@/core/i18n'
import type { CratesMode } from './logic/types'

/** The kind of room whose rules to show. */
const { mode = 'platforms' } = defineProps<{ mode?: CratesMode }>()
</script>

<template>
  <ul class="crates-rules">
    <li>{{ t(mode === 'exit' ? 'crates.rules.exitGoal' : 'crates.rules.goal') }}</li>
    <li>{{ t('crates.rules.move') }}</li>
    <li>{{ t('crates.rules.push') }}</li>
    <li>{{ t(mode === 'exit' ? 'crates.rules.exitTapCrate' : 'crates.rules.tapCrate') }}</li>
    <li>{{ t('crates.rules.undo') }}</li>
  </ul>
</template>

<style scoped>
.crates-rules {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
  padding-left: var(--space-5);
  font-size: var(--text-sm);
}

.crates-rules li::marker {
  color: var(--game-crates);
}
</style>
