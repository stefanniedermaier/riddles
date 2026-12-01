<script setup lang="ts">
import { t } from '@/core/i18n'

/** How to play Tilt Maze (lobby card and in-game rules dialog). */
</script>

<template>
  <p class="rules-text">{{ t('tiltmaze.rules.goal') }}</p>
  <p class="rules-text">{{ t('tiltmaze.rules.tilt') }}</p>
  <p class="rules-text">{{ t('tiltmaze.rules.holes') }}</p>
  <p class="rules-text">{{ t('tiltmaze.rules.controls') }}</p>
</template>

<style scoped>
.rules-text {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.rules-text + .rules-text {
  margin-top: var(--space-2);
}
</style>
