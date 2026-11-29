<script setup lang="ts">
import type { LogoIds } from '@/components/logoIds'

/** Logo motif of this game, drawn into `GameArt`'s 64×64 frame (shared gradients: `ids`). */
defineProps<{ ids: LogoIds }>()
</script>

<template>
  <g>
    <!-- A blue, hand-inked grotto: rim-lit ceiling and floor, a thorny bramble, glow drops
         and the round firefly with big eyes and a glowing lantern. -->
    <defs>
      <linearGradient id="caveflyer-logo-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1b3a58" />
        <stop offset="1" stop-color="#0d1d2f" />
      </linearGradient>
      <radialGradient id="caveflyer-logo-glow">
        <stop offset="0" stop-color="#e6f46a" stop-opacity=".8" />
        <stop offset=".45" stop-color="#e6f46a" stop-opacity=".25" />
        <stop offset="1" stop-color="#e6f46a" stop-opacity="0" />
      </radialGradient>
      <radialGradient id="caveflyer-logo-drop">
        <stop offset="0" stop-color="#8ff3ff" stop-opacity=".6" />
        <stop offset="1" stop-color="#8ff3ff" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect x="4" y="4" width="56" height="56" fill="url(#caveflyer-logo-sky)" />
    <!-- Far silhouettes and a light shaft. -->
    <path d="M14 4 L17 24 L20 4 Z M44 4 L46 18 L49 4 Z" fill="#244666" />
    <path d="M30 4 H36 L46 60 H36 Z" fill="#c8e6ff" opacity=".07" />
    <!-- Ceiling and floor: ink outline with a pale rim. -->
    <path d="M4 4 H60 V13 C52 16 46 11 38 14 C30 17 22 12 14 15 C9 17 6 14 4 15 Z" fill="#050b13" />
    <path d="M4 15 C6 14 9 17 14 15 C22 12 30 17 38 14 C46 11 52 16 60 13" fill="none" stroke="#04090f" stroke-width="2.4" />
    <path d="M4 16.2 C6 15.2 9 18.2 14 16.2 C22 13.2 30 18.2 38 15.2 C46 12.2 52 17.2 60 14.2" fill="none" stroke="#aae1ff" stroke-width=".9" opacity=".85" />
    <path d="M4 60 V49 C10 51 16 46 24 48 C32 50 40 45 48 47 C54 48 57 46 60 46 V60 Z" fill="#050b13" />
    <path d="M4 49 C10 51 16 46 24 48 C32 50 40 45 48 47 C54 48 57 46 60 46" fill="none" stroke="#04090f" stroke-width="2.4" />
    <path d="M4 47.8 C10 49.8 16 44.8 24 46.8 C32 48.8 40 43.8 48 45.8 C54 46.8 57 44.8 60 44.8" fill="none" stroke="#aae1ff" stroke-width=".9" opacity=".85" />
    <!-- A little glowing mushroom and grass. -->
    <path d="M51 46 V42.5" stroke="#0c1c2c" stroke-width="1.2" />
    <path d="M48.6 43 A2.4 1.6 0 0 1 53.4 43 Z" fill="#9af7ff" stroke="#04090f" stroke-width=".6" />
    <path d="M12 49 Q12.5 46 13.5 45 M15 49 Q15 46.5 16 45.6" fill="none" stroke="#5f9fc4" stroke-width=".8" stroke-linecap="round" />
    <!-- A thorny bramble from the ceiling. -->
    <path d="M40 13 C40.5 19 41.5 24 42.5 28 C43.5 24 44.5 19 45 13 Z" fill="#0b1620" stroke="#04090f" stroke-width="1" stroke-linejoin="round" />
    <path d="M40.6 18 L38.8 19.2 L40.9 20 Z M44.4 18 L46.2 19.2 L44.1 20 Z M41.4 23 L39.8 24 L41.7 24.7 Z" fill="#081019" />
    <path d="M41 15 C41.3 20 42 24 42.4 26.5" fill="none" stroke="#bee9ff" stroke-width=".6" opacity=".9" />
    <!-- Glow drops. -->
    <circle cx="51" cy="31" r="5" fill="url(#caveflyer-logo-drop)" />
    <path d="M51 27.6 C52 29.4 53.2 30.6 53.2 32 A2.2 2.2 0 0 1 48.8 32 C48.8 30.6 50 29.4 51 27.6 Z" fill="#8ff3ff" stroke="#04090f" stroke-width=".6" />
    <circle cx="50.3" cy="32" r=".8" fill="#effcff" />
    <!-- The firefly: light, wings, lantern, round body, big eyes, antennae. -->
    <circle cx="22" cy="33" r="13" fill="url(#caveflyer-logo-glow)" />
    <path d="M24 27 C22 21 15 20 14.5 24 C14 27 19 28.5 24 27 Z" fill="#cde8ff" fill-opacity=".45" stroke="#e1f5ff" stroke-width=".6" />
    <ellipse cx="18.5" cy="35" rx="4.6" ry="3.9" fill="#e6f46a" stroke="#04090f" stroke-width="1.1" />
    <ellipse cx="17.8" cy="34.4" rx="2.1" ry="1.6" fill="#fbffdc" />
    <circle cx="26" cy="32" r="6.2" fill="#1d2740" stroke="#04090f" stroke-width="1.1" />
    <path d="M24.5 26.5 Q24.8 22 27.6 21.4 M27.6 26.5 Q28.4 22.4 31 22.4" fill="none" stroke="#04090f" stroke-width=".8" stroke-linecap="round" />
    <circle cx="27.6" cy="21.4" r=".9" fill="#fbffdc" />
    <circle cx="31" cy="22.4" r=".9" fill="#fbffdc" />
    <ellipse cx="26.4" cy="31.4" rx="1.6" ry="2.2" fill="#f6f9ff" />
    <ellipse cx="29.4" cy="31.4" rx="1.6" ry="2.2" fill="#f6f9ff" />
    <ellipse cx="26.9" cy="31.6" rx="1" ry="1.4" fill="#0a0f1c" />
    <ellipse cx="29.9" cy="31.6" rx="1" ry="1.4" fill="#0a0f1c" />
    <circle cx="27.2" cy="30.8" r=".4" fill="#f6f9ff" />
    <circle cx="30.2" cy="30.8" r=".4" fill="#f6f9ff" />
    <ellipse cx="30.6" cy="34.2" rx="1" ry=".55" fill="#ff96b4" opacity=".6" />
  </g>
</template>
