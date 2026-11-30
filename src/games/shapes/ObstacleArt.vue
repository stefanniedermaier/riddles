<script setup lang="ts">
import { ensureSvgDefs } from '@/core/svgDefs'

/**
 * Original artwork for level obstacles (viewBox 0–100), used on the board and in the HUD.
 * - `target`: a patch of garden soil with grass tufts under a piece (clear it to "plant" it)
 * - `crate`:  wooden crate; `hp = 2` is reinforced with metal corners and bands
 * - `chain`:  two crossed steel chains with a small golden padlock lying over a piece
 * - `frost`:  a garden bed under a cracked ice crust (two layers: the ice goes first)
 * - `pot`:    a clay flower pot with a band in the colour of the kind that breaks it
 *             (`PotArt.vue` adds that kind's fruit growing out of it)
 * - `weed`:   a thistle rosette with a dandelion flower
 * - `hive`:   a straw beehive; honeycomb pips show the fills still needed (`hp`)
 * - `belt`:   conveyor slats with chevrons pointing the way (`dir`, see `BELT`)
 * - `basket`: a small wicker basket marking where drop items are collected
 */
const props = defineProps<{
  type: 'target' | 'crate' | 'chain' | 'frost' | 'pot' | 'weed' | 'hive' | 'belt' | 'basket'
  hp?: number
  /** Pot: kind (0 … 5) of the matches that break it. */
  kind?: number
  /** Belt: direction (1 up, 2 right, 3 down, 4 left). */
  dir?: number
}>()

/** Band colours of the pots (the fruit colours of `ShapePiece`). */
const KIND_COLOURS = ['#f0213f', '#ff8a00', '#ffd21a', '#22b34c', '#2f7dff', '#9b40f2']
const BELT_ROTATION = [0, -90, 0, 90, 180]
const beltRotation = () => BELT_ROTATION[props.dir ?? 2] ?? 0
/** Honeycomb pips of a hive (at most five). */
const hivePips = () => {
  const count = Math.min(5, props.hp ?? 0)
  return Array.from({ length: count }, (_, i) => 50 + (i - (count - 1) / 2) * 14)
}

const LINKS = [10, 30, 50, 70, 90]
const soilId = 'ob-soil'
const steelId = 'ob-steel'
const goldId = 'ob-gold'
const woodId = 'ob-wood'
const frameId = 'ob-frame'
const metalId = 'ob-metal'

/** Light specks in the soil. */
const SPECKS: [number, number, number][] = [
  [18, 30, 2.2],
  [30, 80, 1.8],
  [74, 20, 2],
  [84, 62, 2.4],
  [62, 86, 1.6],
  [14, 58, 1.6],
  [44, 14, 1.4],
]

/** Metal corner brackets of a reinforced crate. */
const CORNERS = [
  'M3 28V11a8 8 0 0 1 8-8h17v10H13v15z',
  'M72 3h17a8 8 0 0 1 8 8v17H87V13H72z',
  'M97 72v17a8 8 0 0 1-8 8H72V87h15V72z',
  'M28 97H11a8 8 0 0 1-8-8V72h10v15h15z',
]

/** Gradients shared by every instance on the page (core/svgDefs.ts). */
ensureSvgDefs('obstacle-defs', `
<radialGradient id="ob-soil" cx="0.4" cy="0.35" r="0.8">
<stop offset="0" stop-color="#9a6a3e" />
<stop offset="0.6" stop-color="#7a4d26" />
<stop offset="1" stop-color="#55331a" />
</radialGradient>
<linearGradient id="ob-wood" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#d9994f" />
<stop offset="0.5" stop-color="#c07a35" />
<stop offset="1" stop-color="#9c5d24" />
</linearGradient>
<linearGradient id="ob-frame" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#b06a2a" />
<stop offset="1" stop-color="#7a4518" />
</linearGradient>
<linearGradient id="ob-metal" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#d7dde7" />
<stop offset="0.45" stop-color="#8d96a6" />
<stop offset="1" stop-color="#555d6c" />
</linearGradient>
<linearGradient id="ob-steel" x1="0" y1="0" x2="0" y2="1">
<stop offset="0" stop-color="#ffffff" />
<stop offset="0.45" stop-color="#c3cad6" />
<stop offset="1" stop-color="#7c8698" />
</linearGradient>
<linearGradient id="ob-clay" x1="0" y1="0" x2="1" y2="0">
<stop offset="0" stop-color="#b5562c" />
<stop offset="0.35" stop-color="#e0804a" />
<stop offset="1" stop-color="#9a4220" />
</linearGradient>
<radialGradient id="ob-straw" cx="0.4" cy="0.3" r="0.8">
<stop offset="0" stop-color="#ffe38a" />
<stop offset="0.6" stop-color="#e9b440" />
<stop offset="1" stop-color="#b9801c" />
</radialGradient>
<linearGradient id="ob-ice" x1="0" y1="0" x2="1" y2="1">
<stop offset="0" stop-color="#f4fdff" stop-opacity="0.95" />
<stop offset="0.5" stop-color="#b8e6fb" stop-opacity="0.85" />
<stop offset="1" stop-color="#7cc4ea" stop-opacity="0.9" />
</linearGradient>
<radialGradient id="ob-gold" cx="0.35" cy="0.3" r="0.8">
<stop offset="0" stop-color="#fff3a8" />
<stop offset="0.5" stop-color="#ffbf1f" />
<stop offset="1" stop-color="#c77800" />
</radialGradient>`)
</script>

<template>
  <svg class="obstacle" :class="`obstacle--${type}`" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
    <template v-if="type === 'target' || type === 'frost'">
      <rect x="3" y="3" width="94" height="94" rx="18" :fill="`url(#${soilId})`" class="soil" />
      <circle v-for="([x, y, r], i) in SPECKS" :key="i" :cx="x" :cy="y" :r="r" class="soil__speck" />
      <rect x="3" y="3" width="94" height="94" rx="18" class="soil__rim" />
      <!-- Grass tufts on the corners. -->
      <path d="M6 22Q8 10 12 6Q13 14 16 8Q16 16 22 6Q20 16 24 14Q16 22 6 22Z" class="tuft" />
      <path d="M94 78Q92 90 88 94Q87 86 84 92Q84 84 78 94Q80 84 76 86Q84 78 94 78Z" class="tuft" />
      <path d="M78 6Q86 4 94 8Q88 10 92 16Q86 12 84 18Q82 10 78 6Z" class="tuft tuft--light" />
      <path d="M22 94Q14 96 6 92Q12 90 8 84Q14 88 16 82Q18 90 22 94Z" class="tuft tuft--light" />
      <circle cx="12" cy="9" r="2.6" class="daisy" />
      <circle cx="88" cy="91" r="2.6" class="daisy" />
      <!-- Frost bed: an ice crust over the soil, cracked, with snowflakes in two corners. -->
      <g v-if="type === 'frost'">
        <rect x="2" y="2" width="96" height="96" rx="18" fill="url(#ob-ice)" class="ice" />
        <path d="M14 30L26 38L22 52M86 70L74 62L78 48M60 10L56 22L66 28M40 90L44 78L34 72" class="ice__crack" />
        <path d="M10 80h12M16 74v12M11.8 75.8l8.4 8.4M20.2 75.8l-8.4 8.4" class="ice__flake" />
        <path d="M78 20h12M84 14v12M79.8 15.8l8.4 8.4M88.2 15.8l-8.4 8.4" class="ice__flake" />
        <rect x="2" y="2" width="96" height="96" rx="18" class="ice__rim" />
        <path d="M14 8H52" class="ice__shine" />
      </g>
    </template>

    <template v-else-if="type === 'pot'">
      <ellipse cx="50" cy="93" rx="30" ry="5" class="pot__shadow" />
      <path d="M22 44H78L70 90Q50 95 30 90Z" fill="url(#ob-clay)" class="pot__body" />
      <path d="M25 60H75L73.6 70H26.4Z" :fill="KIND_COLOURS[kind ?? 0]" class="pot__band" />
      <path d="M30 50L33 84" class="pot__shine" />
      <rect x="14" y="32" width="72" height="15" rx="5" fill="url(#ob-clay)" class="pot__rim" />
      <path d="M20 36.5H60" class="pot__shine" />
      <ellipse cx="50" cy="33" rx="31" ry="4.5" class="pot__soil" />
    </template>

    <template v-else-if="type === 'weed'">
      <rect x="4" y="4" width="92" height="92" rx="16" class="weed__ground" />
      <g class="weed__leaves">
        <path d="M50 58L14 38Q22 46 12 50Q24 52 18 60Q30 58 28 68Q38 62 50 58Z" />
        <path d="M50 58L86 38Q78 46 88 50Q76 52 82 60Q70 58 72 68Q62 62 50 58Z" />
        <path d="M50 60L24 86Q34 82 34 92Q40 82 48 90Q48 78 50 60Z" />
        <path d="M50 60L76 86Q66 82 66 92Q60 82 52 90Q52 78 50 60Z" />
      </g>
      <path d="M50 58V30" class="weed__stem" />
      <g class="weed__flower">
        <circle v-for="a in [0, 40, 80, 120, 160, 200, 240, 280, 320]" :key="a" cx="50" cy="15" r="7" :transform="`rotate(${a} 50 26)`" />
        <circle cx="50" cy="26" r="7.5" class="weed__heart" />
      </g>
    </template>

    <template v-else-if="type === 'hive'">
      <ellipse cx="50" cy="93" rx="38" ry="5" class="hive__shadow" />
      <path d="M12 90Q10 44 50 10Q90 44 88 90Z" fill="url(#ob-straw)" class="hive__body" />
      <path d="M20 76H80M16 62H84M20 48H80M30 34H70M40 22H60" class="hive__band" />
      <path d="M38 90V80a12 12 0 0 1 24 0v10Z" class="hive__door" />
      <path d="M66 25Q72 34 70 44Q74 50 70 54Q66 50 68 44Q64 34 66 25Z" class="hive__honey" />
      <g class="hive__pips">
        <path v-for="(x, i) in hivePips()" :key="i" :transform="`translate(${x} 66)`" d="M0 -6.5L5.6 -3.25V3.25L0 6.5L-5.6 3.25V-3.25Z" />
      </g>
    </template>

    <template v-else-if="type === 'belt'">
      <rect x="2" y="2" width="96" height="96" rx="10" class="belt__base" />
      <g :transform="`rotate(${beltRotation()} 50 50)`">
        <!-- Rails along the direction of travel, with moving hazard stripes. -->
        <rect x="2" y="2" width="96" height="13" class="belt__rail" />
        <rect x="2" y="85" width="96" height="13" class="belt__rail" />
        <g class="belt__stripes">
          <path d="M-20 15L-10 2M-4 15L6 2M12 15L22 2M28 15L38 2M44 15L54 2M60 15L70 2M76 15L86 2M92 15L102 2" />
          <path d="M-20 98L-10 85M-4 98L6 85M12 98L22 85M28 98L38 85M44 98L54 85M60 98L70 85M76 98L86 85M92 98L102 85" />
        </g>
        <rect x="2" y="2" width="96" height="96" rx="10" class="belt__outline" />
        <!-- Arrow heads at the leading edge (visible beside the round pieces). -->
        <path d="M84 36L98 50L84 64Z" class="belt__arrow" />
      </g>
    </template>

    <template v-else-if="type === 'basket'">
      <!-- A woven basket bottom under the piece: drop items are collected here. -->
      <rect x="3" y="3" width="94" height="94" rx="14" class="basket__body" />
      <path d="M3 22H97M3 41H97M3 60H97M3 79H97" class="basket__weave" />
      <path d="M22 3V97M41 3V97M60 3V97M79 3V97" class="basket__weave basket__weave--light" />
      <rect x="3" y="3" width="94" height="94" rx="14" class="basket__rim" />
      <path d="M38 84L50 94L62 84" class="basket__arrow" />
    </template>

    <template v-else-if="type === 'crate'">
      <!-- Back panel: three planks with dark gaps and a little grain. -->
      <rect x="5" y="5" width="90" height="90" rx="7" class="crate__shadow" />
      <rect x="5" y="5" width="90" height="90" rx="7" :fill="`url(#${woodId})`" />
      <path d="M17 37H83M17 63H83" class="crate__gap" />
      <path d="M22 24Q40 20 58 25T80 23M24 50Q44 46 62 51T78 49M20 76Q38 72 56 77T82 75" class="crate__grain" />
      <!-- Diagonal brace. -->
      <path d="M20 26L74 80" class="crate__brace-shadow" />
      <path d="M26 20L80 74" class="crate__brace" />
      <path d="M26 20L80 74" :stroke="`url(#${frameId})`" class="crate__brace-wood" />
      <!-- Frame boards. -->
      <path
        d="M5 12a7 7 0 0 1 7-7h76a7 7 0 0 1 7 7v76a7 7 0 0 1-7 7H12a7 7 0 0 1-7-7zM17 17v66h66V17z"
        :fill="`url(#${frameId})`"
        fill-rule="evenodd"
      />
      <path d="M17 17h66v66H17z" class="crate__inner-edge" />
      <rect x="5" y="5" width="90" height="90" rx="7" class="crate__outline" />
      <path d="M12 8.5H88M8.5 12V60" class="crate__highlight" />
      <!-- Nails. -->
      <g class="crate__nail">
        <circle cx="11" cy="11" r="2.6" />
        <circle cx="89" cy="11" r="2.6" />
        <circle cx="11" cy="89" r="2.6" />
        <circle cx="89" cy="89" r="2.6" />
        <circle cx="50" cy="11" r="2.2" />
        <circle cx="50" cy="89" r="2.2" />
      </g>
      <!-- Reinforced crate: metal corners and a band with rivets. -->
      <g v-if="(hp ?? 1) >= 2">
        <path
          v-for="(corner, i) in CORNERS"
          :key="i"
          :d="corner"
          :fill="`url(#${metalId})`"
          class="crate__metal"
        />
        <rect x="44" y="3" width="12" height="94" rx="3" :fill="`url(#${metalId})`" class="crate__metal" />
        <g class="crate__rivet">
          <circle cx="50" cy="24" r="2.6" />
          <circle cx="50" cy="50" r="2.6" />
          <circle cx="50" cy="76" r="2.6" />
          <circle cx="13" cy="13" r="2.6" />
          <circle cx="87" cy="13" r="2.6" />
          <circle cx="13" cy="87" r="2.6" />
          <circle cx="87" cy="87" r="2.6" />
        </g>
      </g>
    </template>

    <template v-else>
      <g v-for="(direction, d) in [45, -45]" :key="d" :transform="`rotate(${direction} 50 50)`">
        <template v-for="(x, i) in LINKS" :key="i">
          <rect
            :x="x - 9"
            :y="i % 2 === 0 ? 42 : 46"
            width="18"
            :height="i % 2 === 0 ? 16 : 8"
            :rx="i % 2 === 0 ? 8 : 4"
            class="obstacle__link-outline"
          />
          <rect
            :x="x - 9"
            :y="i % 2 === 0 ? 42 : 46"
            width="18"
            :height="i % 2 === 0 ? 16 : 8"
            :rx="i % 2 === 0 ? 8 : 4"
            :stroke="`url(#${steelId})`"
            class="obstacle__link"
          />
          <path
            v-if="i % 2 === 0"
            :d="`M${x - 5} 44.5H${x + 4}`"
            class="obstacle__link-shine"
          />
        </template>
      </g>
      <!-- Padlock where the chains cross. -->
      <g class="lock">
        <path d="M43 52V45a7 7 0 0 1 14 0v7" class="lock__shackle-outline" />
        <path d="M43 52V45a7 7 0 0 1 14 0v7" class="lock__shackle" />
        <rect x="38" y="50" width="24" height="19" rx="4" :fill="`url(#${goldId})`" class="lock__body" />
        <path d="M50 56.5a2.6 2.6 0 0 1 1.4 4.8L52.5 65h-5l1.1-3.7A2.6 2.6 0 0 1 50 56.5z" class="lock__hole" />
        <path d="M41.5 53.5h8" class="lock__shine" />
      </g>
    </template>
  </svg>
</template>

<style scoped>
.obstacle {
  display: block;
  width: 100%;
  height: 100%;
  overflow: visible;
}

/* Target tile: a patch of garden soil – dark and warm, so it shows around the piece on top. */
.soil__speck {
  fill: #c99a66;
  opacity: 0.55;
}

.soil__rim {
  fill: none;
  stroke: #3d230f;
  stroke-width: 3.5;
}

.tuft {
  fill: #3cb850;
  stroke: #1d6b2a;
  stroke-width: 1.4;
  stroke-linejoin: round;
}

.tuft--light {
  fill: #7ee05a;
}

.daisy {
  fill: #fff;
  stroke: var(--gold);
  stroke-width: 1.6;
}

/* Crate: wooden planks in a frame, dark outline in both themes. */
.crate__shadow {
  fill: #3a210c;
  transform: translate(0, 2px);
}

.crate__gap {
  fill: none;
  stroke: #5a3412;
  stroke-width: 3;
}

.crate__grain {
  fill: none;
  stroke: #8a521f;
  stroke-width: 1.6;
  stroke-linecap: round;
  opacity: 0.6;
}

.crate__brace-shadow {
  fill: none;
  stroke: rgb(40 20 5 / 45%);
  stroke-width: 13;
  stroke-linecap: round;
}

.crate__brace {
  fill: none;
  stroke: #4a2a10;
  stroke-width: 14;
  stroke-linecap: round;
}

.crate__brace-wood {
  fill: none;
  stroke-width: 10;
  stroke-linecap: round;
}

.crate__inner-edge {
  fill: none;
  stroke: #4a2a10;
  stroke-width: 2;
  opacity: 0.7;
}

.crate__outline {
  fill: none;
  stroke: #3a210c;
  stroke-width: 4;
}

.crate__highlight {
  fill: none;
  stroke: rgb(255 230 190 / 55%);
  stroke-width: 2.5;
  stroke-linecap: round;
}

.crate__nail circle {
  fill: #c9cfd8;
  stroke: #3a3f4a;
  stroke-width: 1.2;
}

.crate__metal {
  stroke: #2f3440;
  stroke-width: 2;
  stroke-linejoin: round;
}

.crate__rivet circle {
  fill: #eef1f6;
  stroke: #2f3440;
  stroke-width: 1.4;
}

/* Frost bed: a translucent ice crust over the soil. */
.ice {
  stroke: none;
}

.ice__rim {
  fill: none;
  stroke: #2c7fb8;
  stroke-width: 4;
}

.ice__crack {
  fill: none;
  stroke: #ffffff;
  stroke-width: 2.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.ice__flake {
  fill: none;
  stroke: #ffffff;
  stroke-width: 2;
  stroke-linecap: round;
}

.ice__shine {
  fill: none;
  stroke: #fff;
  stroke-width: 3;
  stroke-linecap: round;
}

/* Flower pot. */
.pot__shadow,
.hive__shadow {
  fill: rgb(40 20 5 / 35%);
}

.pot__body,
.pot__rim {
  stroke: #4a1f0c;
  stroke-width: 3;
  stroke-linejoin: round;
}

.pot__band {
  stroke: #4a1f0c;
  stroke-width: 2;
}

.pot__shine {
  fill: none;
  stroke: rgb(255 220 190 / 70%);
  stroke-width: 3;
  stroke-linecap: round;
}

.pot__soil {
  fill: #4a2a12;
}

/* Weeds. */
.weed__ground {
  fill: #6f8f2a;
  stroke: #2f4a10;
  stroke-width: 3;
}

.weed__leaves path {
  fill: #2e9a3a;
  stroke: #0f4a18;
  stroke-width: 2.4;
  stroke-linejoin: round;
}

.weed__stem {
  fill: none;
  stroke: #0f4a18;
  stroke-width: 4;
  stroke-linecap: round;
}

.weed__flower circle {
  fill: #ffd21a;
  stroke: #8a5a00;
  stroke-width: 1.8;
}

.weed__flower .weed__heart {
  fill: #ff9a1f;
}

/* Beehive. */
.hive__body {
  stroke: #5a3a06;
  stroke-width: 3;
  stroke-linejoin: round;
}

.hive__band {
  fill: none;
  stroke: #9a6610;
  stroke-width: 2.6;
  stroke-linecap: round;
}

.hive__door {
  fill: #3a2204;
  stroke: #5a3a06;
  stroke-width: 2;
}

.hive__honey {
  fill: #ffb000;
  stroke: #8a5000;
  stroke-width: 1.6;
}

.hive__pips path {
  fill: #ffb000;
  stroke: #3a2204;
  stroke-width: 2.2;
}

/* Conveyor belt (under the pieces). */
.belt__base {
  fill: #9aa0ab;
}

.belt__rail {
  fill: #3d414b;
}

.belt__stripes path {
  fill: none;
  stroke: #ffd84a;
  stroke-width: 4;
}

.belt__stripes {
  clip-path: inset(0 2px);
  animation: belt-run 1.2s linear infinite;
}

.belt__outline {
  fill: none;
  stroke: #2b2e36;
  stroke-width: 3;
}

.belt__arrow {
  fill: #ffd84a;
  stroke: #2b2e36;
  stroke-width: 2.4;
  stroke-linejoin: round;
}

@keyframes belt-run {
  from {
    transform: translateX(-16px);
  }
  to {
    transform: translateX(0);
  }
}

:root[data-motion='reduced'] .belt__stripes {
  animation: none;
}

/* Basket for drop items (under the piece on the exit cell). */
.basket__body {
  fill: #e0a95c;
}

.basket__weave {
  fill: none;
  stroke: #a8692c;
  stroke-width: 5;
}

.basket__weave--light {
  stroke: #f4cf8f;
  stroke-width: 3;
  stroke-dasharray: 10 9;
}

.basket__rim {
  fill: none;
  stroke: #6b3d12;
  stroke-width: 4;
}

.basket__arrow {
  fill: none;
  stroke: #6b3d12;
  stroke-width: 5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* Chain: steel links – light core with a dark outline, readable on every piece colour. */
.obstacle__link-outline {
  fill: none;
  stroke: #1f2330;
  stroke-width: 8;
}

.obstacle__link {
  fill: none;
  stroke-width: 4;
}

.obstacle__link-shine {
  fill: none;
  stroke: #fff;
  stroke-width: 1.6;
  stroke-linecap: round;
  opacity: 0.9;
}

.lock__shackle-outline {
  fill: none;
  stroke: #1f2330;
  stroke-width: 7;
}

.lock__shackle {
  fill: none;
  stroke: #c3cad6;
  stroke-width: 3.5;
}

.lock {
  transform-origin: 50px 40px;
  animation: lock-swing 3.2s ease-in-out infinite;
}

@keyframes lock-swing {
  0%,
  70%,
  100% {
    transform: rotate(0deg);
  }
  78% {
    transform: rotate(-9deg);
  }
  86% {
    transform: rotate(6deg);
  }
  93% {
    transform: rotate(-2deg);
  }
}

:root[data-motion='reduced'] .lock {
  animation: none;
}

.lock__body {
  stroke: #6b3d00;
  stroke-width: 2.4;
}

.lock__hole {
  fill: #5a3000;
}

.lock__shine {
  fill: none;
  stroke: rgb(255 255 255 / 80%);
  stroke-width: 2;
  stroke-linecap: round;
}
</style>
