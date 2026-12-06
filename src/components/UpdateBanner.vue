<script setup lang="ts">
/**
 * Starts the service-worker update check (`core/update`), shows a toast once the app works offline
 * and a banner with a reload button when a new version is waiting. The banner can be closed
 * (it may cover a game's controls); the update then stays waiting in *Settings*.
 */
import { ref, watch } from 'vue'

import { t } from '@/core/i18n'
import { showToast } from '@/core/toast'
import { applyUpdate, initUpdates, offlineReady, updateAvailable } from '@/core/update'
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'

initUpdates()

/** Closed by the player for this session. */
const dismissed = ref(false)

watch(offlineReady, (ready) => {
  if (ready) showToast(t('pwa.offlineReady'))
})
</script>

<template>
  <Transition name="banner">
    <div v-if="updateAvailable && !dismissed" class="update-banner" role="status">
      <span>{{ t('pwa.updateAvailable') }}</span>
      <AppButton variant="primary" @click="applyUpdate">{{ t('pwa.reload') }}</AppButton>
      <button type="button" class="icon-btn" :aria-label="t('common.close')" :title="t('common.close')" @click="dismissed = true">
        <AppIcon name="close" :size="18" />
      </button>
    </div>
  </Transition>
</template>

<style scoped>
.update-banner {
  position: fixed;
  left: 50%;
  bottom: max(var(--space-4), env(safe-area-inset-bottom));
  z-index: var(--z-banner);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  width: min(calc(100% - 2 * var(--space-4)), 440px);
  padding: var(--space-2) var(--space-2) var(--space-2) var(--space-4);
  border-radius: 0;
  background: var(--color-surface);
  box-shadow: var(--shadow-lg);
  transform: translateX(-50%);
}

.update-banner span {
  flex: 1;
  font-size: var(--text-sm);
  font-weight: 600;
}

.update-banner .icon-btn {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: var(--tap-min);
  height: var(--tap-min);
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--color-text);
  cursor: pointer;
}

.banner-enter-active,
.banner-leave-active {
  transition: opacity var(--dur-med);
}

.banner-enter-from,
.banner-leave-to {
  opacity: 0;
}
</style>
