<script setup lang="ts">
import type { LogoIds } from '@/components/logoIds'

/** Logo motif of this game, drawn into `GameArt`'s 64×64 frame (shared gradients: `ids`). */
defineProps<{ ids: LogoIds }>()

/*
 * A real 4 × 4 maze (cells of 11.5 on the floor from 9 to 55): the ball in the top left
 * corner, the goal in the bottom right one. The way winds right along the top, back through
 * the middle and along the bottom; the dead end above the goal holds a hole.
 */
const WALLS = 'M20.5 9V20.5M43.5 20.5H32V32M9 32H32M43.5 32V43.5M20.5 43.5H55'
</script>

<template>
  <g>
    <!-- A wooden box seen from above: frame, floor, the maze's walls, a hole, the goal and the ball. -->
    <rect x="4" y="4" width="56" height="56" rx="6" fill="#6e4421" />
    <rect x="9" y="9" width="46" height="46" rx="2" fill="#e2bd86" />
    <g stroke="#c89a5e" stroke-width="0.8" fill="none" opacity=".7">
      <path d="M9 15c12-3 24 3 46-1M9 27c14 2 28-3 46 1M9 39c10-2 30 3 46-1M9 51c12 1 26-2 46 0" />
    </g>
    <!-- Goal (bottom right) and the hole in the dead end above it. -->
    <circle cx="49.25" cy="49.25" r="3.6" fill="#120b06" />
    <circle cx="49.25" cy="49.25" r="4.7" fill="none" stroke="#ffcf3f" stroke-width="1.6" />
    <circle cx="49.25" cy="37.75" r="3" fill="#120b06" />
    <g stroke="rgb(60 30 5 / 30%)" stroke-width="3.6" stroke-linecap="round" fill="none" transform="translate(0.7 1)">
      <path :d="WALLS" />
    </g>
    <g stroke="#7b4a22" stroke-width="2.8" stroke-linecap="round" fill="none">
      <path :d="WALLS" />
    </g>
    <g stroke="#b07c43" stroke-width="0.9" stroke-linecap="round" fill="none" transform="translate(-0.6 -0.6)">
      <path :d="WALLS" />
    </g>
    <!-- The ball (top left). -->
    <ellipse cx="15.6" cy="16.2" rx="4" ry="3.7" fill="rgb(40 20 0 / 30%)" />
    <circle cx="14.75" cy="14.75" r="3.8" fill="#9aa5b1" />
    <circle cx="14.75" cy="14.75" r="3.8" :fill="`url(#${ids.glaze})`" />
    <circle cx="13.4" cy="13.3" r="1.2" fill="#fff" />
    <circle cx="14.75" cy="14.75" r="3.8" fill="none" stroke="#3a434d" stroke-width=".7" />
  </g>
</template>
