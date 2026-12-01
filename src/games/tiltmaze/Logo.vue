<script setup lang="ts">
import type { LogoIds } from '@/components/logoIds'

/** Logo motif of this game, drawn into `GameArt`'s 64×64 frame (shared gradients: `ids`). */
defineProps<{ ids: LogoIds }>()
</script>

<template>
  <g>
    <!-- A wooden box seen from above: frame, floor, a few walls, a hole, the goal and the ball. -->
    <rect x="4" y="4" width="56" height="56" rx="6" fill="#6e4421" />
    <rect x="9" y="9" width="46" height="46" rx="2" fill="#e2bd86" />
    <g stroke="#c89a5e" stroke-width="0.8" fill="none" opacity=".7">
      <path d="M9 18c12-3 24 3 46-1M9 31c14 2 28-3 46 1M9 45c10-2 30 3 46-1" />
    </g>
    <circle cx="44" cy="44" r="5" fill="#120b06" />
    <circle cx="44" cy="44" r="6.6" fill="none" stroke="#ffcf3f" stroke-width="1.8" />
    <circle cx="28" cy="49" r="4" fill="#120b06" />
    <g stroke="rgb(60 30 5 / 30%)" stroke-width="4.4" stroke-linecap="round" fill="none" transform="translate(0.8 1.2)">
      <path d="M9 24h22M33 9v15M44 24v12M20 34v12M33 34h11" />
    </g>
    <g stroke="#7b4a22" stroke-width="3.4" stroke-linecap="round" fill="none">
      <path d="M9 24h22M33 9v15M44 24v12M20 34v12M33 34h11" />
    </g>
    <g stroke="#b07c43" stroke-width="1.1" stroke-linecap="round" fill="none">
      <path d="M9 23.2h22M32.2 9v15M43.2 24v12M19.2 34v12M33 33.2h11" />
    </g>
    <ellipse cx="19.2" cy="17.6" rx="5.4" ry="5" fill="rgb(40 20 0 / 30%)" />
    <circle cx="18" cy="16" r="5" fill="#9aa5b1" />
    <circle cx="18" cy="16" r="5" :fill="`url(#${ids.glaze})`" />
    <circle cx="16.2" cy="14.1" r="1.6" fill="#fff" />
    <circle cx="18" cy="16" r="5" fill="none" stroke="#3a434d" stroke-width=".8" />
  </g>
</template>
