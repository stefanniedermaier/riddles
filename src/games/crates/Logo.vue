<script setup lang="ts">
import type { LogoIds } from '@/components/logoIds'

/** Logo motif of this game, drawn into `GameArt`'s 64×64 frame (shared gradients: `ids`). */
defineProps<{ ids: LogoIds }>()
</script>

<template>
  <g>
    <rect x="4" y="4" width="56" height="56" fill="var(--color-surface)" />
    <!-- A banded ore crate on a loading platform, the platform's lantern burning. -->
    <circle cx="50" cy="15" r="12" fill="#ffd76a" opacity=".45" />
    <rect x="8" y="40" width="48" height="16" rx="2.5" fill="#4a4f57" />
    <rect x="10" y="42" width="44" height="12" rx="1.5" fill="#d9b27a" />
    <path d="M10 48h44" stroke="#8a6438" stroke-width="1.2" />
    <rect x="47" y="14" width="3.5" height="28" rx="1" fill="#4a4f57" />
    <circle cx="48.75" cy="15" r="5" fill="#ffd34d" stroke="#3b2a1a" stroke-width="1.6" />
    <ellipse cx="29" cy="51" rx="18" ry="3.2" fill="rgb(30 20 10 / 30%)" />
    <rect x="12" y="18" width="34" height="32" rx="3" fill="#a86a32" />
    <rect x="12" y="18" width="34" height="14" rx="3" fill="#c98a4b" />
    <rect x="12" y="23" width="34" height="4.5" fill="#4a4f57" />
    <rect x="12" y="40" width="34" height="4.5" fill="#4a4f57" />
    <g fill="#c9ced6">
      <circle cx="15.5" cy="25.2" r="1.3" /><circle cx="42.5" cy="25.2" r="1.3" />
      <circle cx="15.5" cy="42.2" r="1.3" /><circle cx="42.5" cy="42.2" r="1.3" />
    </g>
    <rect x="12" y="18" width="34" height="32" rx="3" fill="none" stroke="#3b2a1a" stroke-width="1.8" />
    <path d="M15.5 20.5h12" stroke="#fff" stroke-opacity=".6" stroke-width="1.6" stroke-linecap="round" />
  </g>
</template>
