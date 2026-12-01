<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppDialog from '@/components/AppDialog.vue'
import AppIcon from '@/components/AppIcon.vue'
import { t } from '@/core/i18n'

/**
 * App bar of an arcade game's play view: the title (game and mode), back to the lobby, a
 * rules button that opens the rules (default slot) in a dialog and the pause button.
 * Attributes (e.g. a class) go to the bar.
 */
defineOptions({ inheritAttrs: false })

withDefaults(
  defineProps<{
    title: string
    backTo: RouteLocationRaw
    /** Shows the pause button (there is a game on screen). */
    canPause?: boolean
    /** The pause button is shown but disabled (e.g. at the end of a game). */
    pauseDisabled?: boolean
  }>(),
  { canPause: true, pauseDisabled: false },
)

const emit = defineEmits<{ pause: [] }>()

const rulesOpen = defineModel<boolean>('rulesOpen', { default: false })
</script>

<template>
  <AppBar v-bind="$attrs" :title="title" :back-to="backTo">
    <template #actions>
      <button type="button" class="icon-btn" :aria-label="t('common.rules')" @click="rulesOpen = true">
        <AppIcon name="info" />
      </button>
      <button
        v-if="canPause"
        type="button"
        class="icon-btn"
        :aria-label="t('common.pause')"
        :disabled="pauseDisabled"
        @click="emit('pause')"
      >
        <AppIcon name="pause" />
      </button>
    </template>
  </AppBar>

  <AppDialog :open="rulesOpen" :title="t('common.arcade.howToPlay')" @close="rulesOpen = false">
    <slot />
  </AppDialog>
</template>
