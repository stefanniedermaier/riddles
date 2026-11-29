<script setup lang="ts">
import type { LogoIds } from '@/components/logoIds'

/** Logo motif of this game, drawn into `GameArt`'s 64×64 frame (shared gradients: `ids`). */
defineProps<{ ids: LogoIds }>()
</script>

<template>
  <g>
    <!-- A night grotto: mossy ceiling and floor, a firefly with its glow and a light trail. -->
    <defs>
      <radialGradient id="caveflyer-logo-glow">
        <stop offset="0" stop-color="#ffcd6e" stop-opacity=".7" />
        <stop offset="1" stop-color="#ffcd6e" stop-opacity="0" />
      </radialGradient>
    </defs>
    <rect x="4" y="4" width="56" height="56" fill="#0b1d16" />
    <path d="M4 4 H60 V14 C52 18 48 12 42 17 C36 22 30 14 24 16 C18 18 12 12 4 17 Z" fill="#183323" />
    <path d="M4 17 C12 12 18 18 24 16 C30 14 36 22 42 17 C48 12 52 18 60 14" fill="none" stroke="#7fd36a" stroke-width="1.6" />
    <path d="M38 17 L41 28 L44 17 Z" fill="#5c3d24" stroke="#c08a55" stroke-width="0.8" />
    <path d="M4 60 V48 C12 52 18 44 26 47 C34 50 40 42 48 45 C54 47 57 44 60 45 V60 Z" fill="#183323" />
    <path d="M4 48 C12 52 18 44 26 47 C34 50 40 42 48 45 C54 47 57 44 60 45" fill="none" stroke="#7fd36a" stroke-width="1.6" />
    <circle cx="10" cy="36" r="1" fill="#ffcd6e" opacity=".35" />
    <circle cx="14.5" cy="34" r="1.3" fill="#ffcd6e" opacity=".5" />
    <circle cx="19.5" cy="32.5" r="1.6" fill="#ffcd6e" opacity=".7" />
    <circle cx="28" cy="31" r="11" fill="url(#caveflyer-logo-glow)" />
    <ellipse cx="27" cy="26.5" rx="5" ry="2.4" fill="#e1f0ff" opacity=".65" transform="rotate(-25 27 26.5)" />
    <ellipse cx="25" cy="32" rx="4" ry="3" fill="#eaff7c" />
    <ellipse cx="30" cy="30.5" rx="3.2" ry="2.5" fill="#2a2a1f" />
    <circle cx="33.5" cy="30" r="2" fill="#2a2a1f" />
    <circle cx="34.3" cy="29.4" r=".7" fill="#fff6d6" />
    <path d="M34 28.2 Q35.5 25 37.5 25.3" fill="none" stroke="#2a2a1f" stroke-width=".7" />
    <circle cx="50" cy="31" r="1.8" fill="#e6fffa" />
    <circle cx="50" cy="31" r="3.6" fill="#7fffe0" opacity=".25" />
  </g>
</template>
