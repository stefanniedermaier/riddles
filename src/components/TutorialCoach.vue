<script setup lang="ts">
import { t } from '@/core/i18n'
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'

/**
 * The coach of a tutorial (plan 28): one card under the board with the step counter, the
 * step's text and – on explanation steps – *Next*. A refused move adds a short nudge, a step
 * done by an action a word of praise. At the end: *Play* (the game's first variant) and *Back
 * to the menu*. Read out as it changes (`aria-live`).
 */
defineProps<{
  /** 1-based step number, total steps. */
  step: number
  total: number
  /** The step's text (already translated), or null at the end. */
  text: string | null
  nudge?: string | null
  praised?: boolean
  /** An explanation step: *Next* moves on. */
  canNext?: boolean
  /** The label of the *Play* button at the end. */
  playLabel: string
}>()

const emit = defineEmits<{ next: []; skip: []; play: []; menu: [] }>()
</script>

<template>
  <section class="coach card" role="status" aria-live="polite">
    <template v-if="text !== null">
      <header class="coach__header">
        <AppIcon name="info" :size="20" class="coach__icon" />
        <h2 class="coach__title">{{ t('common.tutorial.title') }}</h2>
        <span class="coach__count tabular">{{ t('common.tutorial.step', { n: step, total }) }}</span>
      </header>
      <p v-if="praised" class="coach__praise">{{ t('common.tutorial.praise') }}</p>
      <p class="coach__text">{{ text }}</p>
      <p v-if="nudge" class="coach__nudge">{{ nudge }}</p>
      <div class="coach__actions">
        <button type="button" class="coach__skip" @click="emit('skip')">{{ t('common.tutorial.skip') }}</button>
        <AppButton v-if="canNext" variant="primary" @click="emit('next')">{{ t('common.tutorial.next') }}</AppButton>
      </div>
    </template>
    <template v-else>
      <header class="coach__header">
        <AppIcon name="check" :size="20" class="coach__icon" />
        <h2 class="coach__title">{{ t('common.tutorial.doneTitle') }}</h2>
      </header>
      <p class="coach__text">{{ t('common.tutorial.doneText') }}</p>
      <div class="coach__actions coach__actions--end">
        <AppButton @click="emit('menu')">{{ t('common.tutorial.menu') }}</AppButton>
        <AppButton variant="primary" @click="emit('play')">{{ playLabel }}</AppButton>
      </div>
    </template>
  </section>
</template>

<style scoped>
.coach {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  width: 100%;
  padding: var(--space-3) var(--space-4) var(--space-3);
  border-left: 4px solid var(--color-accent);
}

.coach__header {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.coach__icon {
  color: var(--color-accent);
}

.coach__title {
  flex: 1;
  font-size: var(--text-md);
  font-weight: 700;
}

.coach__count {
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.coach__text {
  font-size: var(--text-sm);
  line-height: 1.45;
}

.coach__praise {
  font-weight: 700;
  color: var(--color-accent);
}

.coach__nudge {
  padding-left: var(--space-2);
  border-left: 2px solid var(--color-accent);
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.coach__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2);
}

.coach__actions--end {
  justify-content: flex-end;
}

.coach__skip {
  min-height: var(--tap-min);
  padding: 0 var(--space-1);
  border: 0;
  background: none;
  color: var(--color-text-muted);
  font: inherit;
  font-size: var(--text-sm);
  text-decoration: underline;
  cursor: pointer;
}
</style>
