<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue'

import { t } from '@/core/i18n'
import { isApplePlatform } from '@/core/share'
import { useRecordsShare } from '@/core/useRecordsShare'
import type { GameDescriptor, GameId } from '@/games/types'
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'
import GameArt from './GameArt.vue'

/**
 * Shares the personal records of a game (best time / high score per difficulty or mode) as an
 * image in the game's look, with "Can you beat them?" and a link to the game. Renders nothing
 * before the first record.
 *
 * - `icon` (lobby app bar): a trophy, which tells it apart from sharing a single result; the
 *   image is drawn right away.
 * - `text` (statistics view, one per game): a text button; the image is drawn once the button
 *   scrolls into view, so the statistics do not draw an image for every game at once.
 */
const props = withDefaults(defineProps<{ game: GameId; look?: 'icon' | 'text' }>(), { look: 'icon' })

/** Loaded lazily: the registry imports the game modules, which import the lobbies. */
const descriptor = shallowRef<GameDescriptor | null>(null)
const visible = ref(props.look === 'icon')
const root = useTemplateRef<HTMLElement>('root')
let observer: IntersectionObserver | null = null

onMounted(async () => {
  if (props.look === 'text' && typeof IntersectionObserver === 'function') {
    observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      visible.value = true
      observer?.disconnect()
    })
  }
  const { games } = await import('@/games/registry')
  descriptor.value = games.find((candidate) => candidate?.id === props.game) ?? null
})
// The button appears once the descriptor is loaded and there are records.
watch(root, (element) => {
  if (element) observer?.observe(element)
})
onBeforeUnmount(() => observer?.disconnect())

const sharing = useRecordsShare({
  game: () => descriptor.value,
  artSource: useTemplateRef<HTMLElement>('artSource'),
  active: () => visible.value,
})
const hasRecords = computed(() => sharing.records.value.length > 0)
const label = computed(() => t('records.shareGame', { game: t(`${props.game}.name`) }))
const shareIcon = isApplePlatform() ? 'share' : 'shareNodes'
</script>

<template>
  <span v-if="hasRecords" ref="root" class="share-records">
    <button
      v-if="look === 'icon'"
      type="button"
      class="icon-btn"
      :aria-label="label"
      :title="label"
      @click="sharing.send"
    >
      <AppIcon name="trophy" />
    </button>
    <AppButton v-else variant="ghost" :icon="shareIcon" @click="sharing.send">{{ t('records.share') }}</AppButton>
    <!-- Source of the game logo for the image (drawn from the rendered SVG). -->
    <span ref="artSource" class="share-records__art theme-light" aria-hidden="true">
      <GameArt :game="game" />
    </span>
  </span>
</template>

<style scoped>
.share-records {
  position: relative;
  display: inline-flex;
}

.share-records__art {
  position: absolute;
  left: -9999px;
  width: 64px;
  height: 64px;
  overflow: hidden;
}
</style>
