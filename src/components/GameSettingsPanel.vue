<script setup lang="ts">
import { computed } from 'vue'

import { isDailyOnHome, setDailyOnHome } from '@/core/daily'
import { t } from '@/core/i18n'
import { getGame } from '@/games/registry'
import { ownSettingsPanelOf } from '@/games/settingsPanels'
import type { GameId } from '@/games/types'
import ToggleRow from './ToggleRow.vue'

/**
 * All settings of one game: its own options, then – for games with a daily puzzle – whether
 * the daily appears on the home screen under *Today's puzzles* (plan 19). Shown in the
 * settings view and in the settings dialog of the game's menu.
 */
const props = defineProps<{ game: GameId }>()

const ownPanel = computed(() => ownSettingsPanelOf(props.game))
const seeded = computed(() => getGame(props.game).seeded !== undefined)
const dailyOnHome = computed({
  get: () => isDailyOnHome(props.game),
  set: (shown: boolean) => setDailyOnHome(props.game, shown),
})
</script>

<template>
  <div class="game-settings-panel">
    <component :is="ownPanel" v-if="ownPanel" />
    <ToggleRow
      v-if="seeded"
      v-model="dailyOnHome"
      class="game-settings-panel__daily"
      :class="{ 'game-settings-panel__daily--below': ownPanel }"
      :label="t('settings.dailyShow')"
      :description="t('settings.dailyShowHint')"
    />
  </div>
</template>

<style scoped>
.game-settings-panel__daily--below {
  border-top: 1px solid var(--color-border);
}
</style>
