<script setup lang="ts">
import { gameName, t } from '@/core/i18n'
import type { GameId } from '@/games/types'
import AppButton from './AppButton.vue'
import AppDialog from './AppDialog.vue'

/** The one-time offer of a game's tutorial before the first game (plan 28). */
defineProps<{ open: boolean; game: GameId }>()

const emit = defineEmits<{ start: []; skip: [] }>()
</script>

<template>
  <AppDialog :open="open" :title="t('common.tutorial.offerTitle', { game: gameName(game) })" @close="emit('skip')">
    <p>{{ t('common.tutorial.offerText') }}</p>
    <template #actions>
      <AppButton variant="primary" icon="play" block @click="emit('start')">{{ t('common.tutorial.offerStart') }}</AppButton>
      <AppButton variant="ghost" block @click="emit('skip')">{{ t('common.tutorial.offerSkip') }}</AppButton>
    </template>
  </AppDialog>
</template>
