<script setup lang="ts">
import GameBackdrop from '@/components/GameBackdrop.vue'
import type { GameId } from '@/games/types'

/**
 * The content area of an arcade game's play view: a centred column (HUD, board, controls)
 * with room for the safe areas, optionally over the game's backdrop.
 */
defineProps<{ backdrop?: GameId }>()
</script>

<template>
  <main class="arcade-main">
    <GameBackdrop v-if="backdrop" :game="backdrop" />
    <slot />
  </main>
</template>

<style scoped>
.arcade-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
  width: 100%;
  max-width: var(--content-max);
  margin: 0 auto;
  padding: var(--space-2) max(var(--space-3), env(safe-area-inset-right))
    max(var(--space-4), env(safe-area-inset-bottom)) max(var(--space-3), env(safe-area-inset-left));
}
</style>
