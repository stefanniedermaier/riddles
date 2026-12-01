<script setup lang="ts">
import type { GameId } from '@/games/types'

/** One number of the HUD. */
interface HudStat {
  label: string
  value: string
  /** Tinted in the game's colour (the best score, the target …). */
  accent?: boolean
  /** Changing it replays a short "bump" of the value (e.g. a counter of scoring moves). */
  bump?: number
}

/**
 * The row of numbers above the board of an arcade game (score, best, length …): plain panels
 * with a small caption, one of them optionally tinted in the game's colour.
 */
withDefaults(defineProps<{ game: GameId; stats: readonly HudStat[]; maxWidth?: string }>(), { maxWidth: '520px' })
</script>

<template>
  <section class="hud" :style="{ '--hud-accent': `var(--game-${game})`, '--hud-width': maxWidth }">
    <div v-for="stat in stats" :key="stat.label" class="hud__stat" :class="{ 'hud__stat--accent': stat.accent }">
      <span class="hud__label">{{ stat.label }}</span>
      <strong
        :key="stat.bump"
        class="hud__value tabular"
        :class="{ 'hud__value--bump': stat.bump !== undefined && stat.bump > 0 }"
      >
        {{ stat.value }}
      </strong>
    </div>
  </section>
</template>

<style scoped>
.hud {
  display: flex;
  gap: var(--space-2);
  width: min(100%, var(--hud-width));
}

.hud__stat {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: center;
  padding: var(--space-2);
  border-radius: 0;
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
}

.hud__stat--accent {
  background: color-mix(in srgb, var(--hud-accent) 14%, var(--color-surface));
}

.hud__label {
  font-size: var(--text-xs);
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-text-muted);
}

.hud__value {
  font-size: var(--text-xl);
  font-weight: 800;
}

.hud__value--bump {
  animation: hud-bump 0.3s var(--ease-out);
}

@keyframes hud-bump {
  40% {
    transform: scale(1.18);
    color: var(--hud-accent);
  }
}

:root[data-motion='reduced'] .hud__value--bump {
  animation: none;
}
</style>
