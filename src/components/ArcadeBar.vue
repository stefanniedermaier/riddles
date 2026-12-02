<script setup lang="ts">
import { useRouter, type RouteLocationRaw } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import AppButton from '@/components/AppButton.vue'
import AppDialog from '@/components/AppDialog.vue'
import AppIcon from '@/components/AppIcon.vue'
import { t } from '@/core/i18n'

/**
 * App bar of an arcade game's play view: the title (game and mode), back to the lobby, a
 * rules button that opens the rules (default slot) in a dialog – with the game's tutorial – and
 * the pause button.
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
    /** The game's tutorial (plan 28), offered in the rules dialog. */
    tutorial?: RouteLocationRaw
  }>(),
  { canPause: true, pauseDisabled: false, tutorial: undefined },
)

const router = useRouter()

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
    <template v-if="tutorial" #actions>
      <AppButton icon="play" block @click="router.push(tutorial)">{{ t('common.tutorial.start') }}</AppButton>
    </template>
  </AppDialog>
</template>
