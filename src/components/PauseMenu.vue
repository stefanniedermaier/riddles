<script setup lang="ts">
import AppButton from '@/components/AppButton.vue'
import AppDialog from '@/components/AppDialog.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { t } from '@/core/i18n'

/**
 * The pause menu of an arcade game: resume, a new game, further actions (default slot) and
 * back to the game's menu – plus the confirm shown before a running game is replaced
 * (`confirm`, only when `confirmMessage` is given).
 */
const props = defineProps<{
  /** Label of the new-game action (default "New game"), e.g. "Restart level". */
  newLabel?: string
  /** The question before a running game is replaced. */
  confirmMessage?: string
}>()

const emit = defineEmits<{
  /** The menu closes to play on (also on Escape / the scrim). */
  resume: []
  /** "New game" was chosen (decide here whether to confirm first). */
  new: []
  /** The replacement was confirmed. */
  confirmed: []
  quit: []
}>()

const open = defineModel<boolean>('open', { required: true })
const confirm = defineModel<boolean>('confirm', { default: false })

function resume(): void {
  open.value = false
  emit('resume')
}

const label = (): string => props.newLabel ?? t('common.newGame')
</script>

<template>
  <AppDialog :open="open" :title="t('common.arcade.paused')" @close="resume">
    <div class="menu">
      <AppButton variant="primary" icon="play" block @click="resume">{{ t('common.resume') }}</AppButton>
      <AppButton icon="restart" block @click="emit('new')">{{ label() }}</AppButton>
      <slot />
      <AppButton variant="ghost" icon="back" block @click="emit('quit')">{{ t('common.arcade.backToMenu') }}</AppButton>
    </div>
  </AppDialog>

  <ConfirmDialog
    v-if="confirmMessage"
    :open="confirm"
    :message="confirmMessage"
    :confirm-label="label()"
    @confirm="emit('confirmed')"
    @cancel="confirm = false"
  />
</template>

<style scoped>
.menu {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
</style>
