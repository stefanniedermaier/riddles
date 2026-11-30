<script setup lang="ts">
import { computed } from 'vue'

import { isDailyOnHome, setDailyOnHome } from '@/core/daily'
import { t } from '@/core/i18n'
import { visibleGames } from '@/games/layout'
import GameArt from './GameArt.vue'
import SwitchControl from './SwitchControl.vue'

/**
 * Settings list: which games' daily puzzles the home screen lists under *Today's puzzles*
 * (plan 19). Only shown games with a daily puzzle; the daily stays in each game's lobby.
 */
const games = computed(() => visibleGames.value.filter((game) => game.seeded))
</script>

<template>
  <div v-if="games.length" class="daily-home">
    <p class="daily-home__hint">{{ t('settings.dailyHomeHint') }}</p>
    <ul class="daily-home__list">
      <li v-for="game in games" :key="game.id" class="daily-home__row" :class="{ 'daily-home__row--off': !isDailyOnHome(game.id) }">
        <GameArt :game="game.id" class="daily-home__art" />
        <span class="daily-home__name">{{ t(`${game.id}.name`) }}</span>
        <SwitchControl
          :model-value="isDailyOnHome(game.id)"
          :aria-label="t('settings.dailyShow', { game: t(`${game.id}.name`) })"
          @update:model-value="setDailyOnHome(game.id, $event)"
        />
      </li>
    </ul>
  </div>
</template>

<style scoped>
.daily-home__hint {
  padding: var(--space-3) var(--space-4) var(--space-2);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.daily-home__list {
  margin: 0;
  padding: 0 0 var(--space-2);
  list-style: none;
}

.daily-home__row {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 60px;
  padding: 0 var(--space-4);
}

.daily-home__row + .daily-home__row {
  border-top: 1px solid var(--color-border);
}

.daily-home__row :deep(.game-art) {
  width: 40px;
  height: 40px;
}

.daily-home__row--off .daily-home__art,
.daily-home__row--off .daily-home__name {
  opacity: 0.45;
}

.daily-home__name {
  flex: 1;
  min-width: 0;
  font-weight: 700;
}
</style>
