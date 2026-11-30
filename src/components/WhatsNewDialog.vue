<script setup lang="ts">
/**
 * Shows the release notes of the versions released since the player's last visit
 * (`core/whatsNew`); closing it marks them as seen.
 */
import { computed } from 'vue'

import { formatDate } from '@/core/format'
import { locale, t } from '@/core/i18n'
import { dismissWhatsNew, pendingNotes } from '@/core/whatsNew'
import AppButton from './AppButton.vue'
import AppDialog from './AppDialog.vue'

const versions = computed(() =>
  pendingNotes.value.map((note) => ({
    version: note.version,
    // Midday, so the day does not shift in time zones west of UTC.
    date: formatDate(`${note.date}T12:00:00`),
    items: note[locale.value].length > 0 ? note[locale.value] : note.en,
  })),
)
</script>

<template>
  <AppDialog :open="versions.length > 0" :title="t('whatsNew.title')" @close="dismissWhatsNew()">
    <div class="whats-new">
      <section v-for="entry in versions" :key="entry.version" class="whats-new__version">
        <h3 class="whats-new__heading">
          {{ t('settings.version', { version: entry.version }) }}
          <span class="muted"> · {{ entry.date }}</span>
        </h3>
        <ul class="whats-new__list">
          <li v-for="(item, index) in entry.items" :key="index">{{ item }}</li>
        </ul>
      </section>
    </div>
    <template #actions>
      <AppButton variant="primary" block @click="dismissWhatsNew()">{{ t('whatsNew.ok') }}</AppButton>
    </template>
  </AppDialog>
</template>

<style scoped>
.whats-new {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.whats-new__heading {
  margin-bottom: var(--space-2);
  font-size: var(--text-md);
  font-weight: 700;
}

.whats-new__heading .muted {
  font-weight: 400;
}

.whats-new__list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
  padding-left: var(--space-5);
  font-size: var(--text-sm);
  line-height: 1.45;
}
</style>
