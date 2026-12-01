<script setup lang="ts">
import AppButton from '@/components/AppButton.vue'
import AppDialog from '@/components/AppDialog.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { t } from '@/core/i18n'

/**
 * The in-game menu of a play view (arcade games, Sudoku, Tilt Maze): resume, further actions
 * before (`before` slot) and after (default slot) the new-game action, and back to the game's
 * menu – plus the confirm shown before a running game is replaced (`confirm`, only when
 * `confirmMessage` is given; a game with several confirms renders its own).
 */
const props = defineProps<{
  /** Dialog title (default "Paused"). */
  title?: string
  /** Label of the new-game action (default "New game"), e.g. "Restart level". */
  newLabel?: string
  /** Icon of the new-game action (default `restart`). */
  newIcon?: 'restart' | 'plus'
  /** Label of the last action (default "Back to menu"). */
  quitLabel?: string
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
  <AppDialog :open="open" :title="title ?? t('common.arcade.paused')" @close="resume">
    <div class="menu">
      <AppButton variant="primary" icon="play" block @click="resume">{{ t('common.resume') }}</AppButton>
      <slot name="before" />
      <AppButton :icon="newIcon ?? 'restart'" block @click="emit('new')">{{ label() }}</AppButton>
      <slot />
      <AppButton variant="ghost" icon="back" block @click="emit('quit')">
        {{ quitLabel ?? t('common.arcade.backToMenu') }}
      </AppButton>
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
