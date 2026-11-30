<script setup lang="ts">
import type { PlayRouteProps } from '../routes'
import FlyerPlay from './FlyerPlay.vue'
import type { Variant } from './index'

// The route's values as props (`playProps`). Keyed by mode so switching modes creates a
// fresh play view (Vue Router would otherwise reuse the component instance).
defineProps<PlayRouteProps & { variant: Variant }>()
</script>

<template>
  <FlyerPlay :key="variant" :variant="variant" :new-game="newGame" :seed="seed" />
</template>
