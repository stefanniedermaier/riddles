<script setup lang="ts">
/**
 * A yes/no dialog (`AppDialog`) for actions that need confirmation; `danger` styles the confirm
 * button as destructive. Emits `confirm` and `cancel`.
 */
import { t } from '@/core/i18n'
import AppButton from './AppButton.vue'
import AppDialog from './AppDialog.vue'

withDefaults(
  defineProps<{
    open: boolean
    title?: string
    message: string
    confirmLabel?: string
    danger?: boolean
  }>(),
  { title: undefined, confirmLabel: undefined, danger: false },
)

const emit = defineEmits<{ confirm: []; cancel: [] }>()
</script>

<template>
  <AppDialog :open="open" :title="title" :label="title ? undefined : message" @close="emit('cancel')">
    <p>{{ message }}</p>
    <template #actions>
      <AppButton :variant="danger ? 'danger' : 'primary'" block @click="emit('confirm')">
        {{ confirmLabel ?? t('common.ok') }}
      </AppButton>
      <AppButton variant="ghost" block @click="emit('cancel')">{{ t('common.cancel') }}</AppButton>
    </template>
  </AppDialog>
</template>
