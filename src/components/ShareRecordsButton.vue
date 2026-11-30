<script setup lang="ts">
import { computed, onMounted, shallowRef } from 'vue'

import { t } from '@/core/i18n'
import { personalRecords, shareRecords } from '@/core/records'
import type { GameDescriptor, GameId } from '@/games/types'
import AppIcon from './AppIcon.vue'

/**
 * App bar button of a game's lobby: shares the personal records (best time / high score per
 * difficulty or mode) as a text with a link to the game. Renders nothing before the first
 * record. The trophy tells it apart from the share buttons for a single result.
 */
const props = defineProps<{ game: GameId }>()

/** Loaded lazily: the registry imports the game modules, which import the lobbies. */
const descriptor = shallowRef<GameDescriptor | null>(null)
onMounted(async () => {
  const { games } = await import('@/games/registry')
  descriptor.value = games.find((candidate) => candidate?.id === props.game) ?? null
})

const hasRecords = computed(() => descriptor.value !== null && personalRecords(descriptor.value).length > 0)
const label = computed(() => t('records.shareGame', { game: t(`${props.game}.name`) }))

function share(): void {
  if (descriptor.value) void shareRecords(descriptor.value)
}
</script>

<template>
  <button v-if="hasRecords" type="button" class="icon-btn" :aria-label="label" :title="label" @click="share">
    <AppIcon name="trophy" />
  </button>
</template>
