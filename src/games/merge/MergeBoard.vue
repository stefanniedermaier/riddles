<script setup lang="ts">
import { computed } from 'vue'

import { t } from '@/core/i18n'
import { useSwipe } from '@/core/input'
import { resolvedTheme } from '@/core/theme'
import type { Direction } from './logic/engine'
import { tileColors } from './palette'
import type { DisplayTile } from './boardTypes'

/**
 * The board: a grid of slots with the tiles gliding over them. For screen readers the slots
 * are the grid (rows of cells in reading order, each named by its row, column and value);
 * the animated tiles are only drawn. Swipes (one finger) emit `move`; the board can take
 * focus, the arrow keys are handled by the play view.
 */
const props = defineProps<{
  size: number
  tiles: readonly DisplayTile[]
  /** Cells to mark (tutorial, plan 28): a steady ring in the shared mark colour around each. */
  marks?: readonly number[]
}>()

const emit = defineEmits<{ move: [direction: Direction] }>()

function tileStyle(tile: DisplayTile): Record<string, string> {
  const row = Math.floor(tile.cell / props.size)
  const col = tile.cell % props.size
  const colors = tileColors(tile.value, resolvedTheme.value)
  return {
    transform: `translate(calc(${col} * (100% + var(--gap))), calc(${row} * (100% + var(--gap))))`,
    '--tile-bg': colors.background,
    '--tile-fg': colors.color,
  }
}

function slotStyle(cell: number): Record<string, string> {
  const row = Math.floor(cell / props.size)
  const col = cell % props.size
  return { transform: `translate(calc(${col} * (100% + var(--gap))), calc(${row} * (100% + var(--gap))))` }
}

function digitsClass(value: number): string {
  return `tile--d${Math.min(5, String(value).length)}`
}

/** The value on every cell (0 = empty), row by row. */
const values = computed(() => {
  const grid = Array.from({ length: props.size * props.size }, () => 0)
  for (const tile of props.tiles) grid[tile.cell] = tile.value
  return grid
})

function cellLabel(row: number, col: number): string {
  const value = values.value[row * props.size + col] ?? 0
  return t('merge.play.cell', { row: row + 1, col: col + 1, value: value > 0 ? String(value) : t('merge.play.empty') })
}

// A second finger (pinch to zoom) cancels the gesture: only one finger plays.
const { onPointerDown } = useSwipe({ threshold: 24, onSwipe: (direction) => emit('move', direction) })
</script>

<template>
  <div
    class="merge-board no-select"
    :style="{ '--n': size }"
    role="grid"
    tabindex="0"
    :aria-label="t('merge.play.board')"
    @pointerdown="onPointerDown"
    @contextmenu.prevent
  >
    <div class="merge-board__inner">
      <div v-for="row in size" :key="`r${row}`" class="merge-board__row" role="row">
        <div
          v-for="col in size"
          :key="`s${col}`"
          class="slot"
          role="gridcell"
          :aria-label="cellLabel(row - 1, col - 1)"
          :style="slotStyle((row - 1) * size + col - 1)"
        />
      </div>
      <div v-if="marks?.length" class="merge-board__tiles" aria-hidden="true">
        <div v-for="cell in marks" :key="`m${cell}`" class="mark" :style="slotStyle(cell)" />
      </div>
      <div class="merge-board__tiles" aria-hidden="true">
        <div
          v-for="tile in tiles"
          :key="tile.id"
          class="tile"
          :class="[`tile--${tile.state}`, digitsClass(tile.value)]"
          :style="tileStyle(tile)"
        >
          <span class="tile__face tabular">{{ tile.value }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.merge-board {
  --gap: calc(28px / var(--n));

  width: 100%;
  aspect-ratio: 1;
  padding: var(--gap);
  border-radius: var(--radius-lg);
  background: color-mix(in srgb, var(--game-merge) 16%, var(--color-surface-2));
  box-shadow: var(--shadow-sm);
  /* Two-finger zoom stays possible (low vision); one finger never scrolls the page. */
  touch-action: pinch-zoom;
  cursor: grab;
}

/* Rows and the tile layer only structure the board for screen readers. */
.merge-board__row,
.merge-board__tiles {
  display: contents;
}

.merge-board__inner {
  position: relative;
  width: 100%;
  height: 100%;
  container-type: size;
}

.slot,
.tile {
  position: absolute;
  top: 0;
  left: 0;
  width: calc((100% - (var(--n) - 1) * var(--gap)) / var(--n));
  height: calc((100% - (var(--n) - 1) * var(--gap)) / var(--n));
  border-radius: calc(var(--radius-md) * 4 / var(--n));
}

.slot {
  background: color-mix(in srgb, var(--color-surface) 70%, transparent);
}

.tile {
  z-index: 1;
  transition: transform var(--dur-fast) ease-out;
  will-change: transform;
}

.tile__face {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  border-radius: inherit;
  background: var(--tile-bg);
  color: var(--tile-fg);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.02em;
  box-shadow: inset 0 -3px 0 rgb(0 0 0 / 12%);
}

/* Font size relative to the tile size (100cqw = board width). */
.tile--d1 .tile__face,
.tile--d2 .tile__face {
  font-size: calc(100cqw / var(--n) * 0.44);
}

.tile--d3 .tile__face {
  font-size: calc(100cqw / var(--n) * 0.34);
}

.tile--d4 .tile__face {
  font-size: calc(100cqw / var(--n) * 0.26);
}

.tile--d5 .tile__face {
  font-size: calc(100cqw / var(--n) * 0.21);
}

/* A tutorial mark: a ring in the gap around the cell, above the tiles (never covers a face). */
.mark {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 3;
  width: calc((100% - (var(--n) - 1) * var(--gap)) / var(--n));
  height: calc((100% - (var(--n) - 1) * var(--gap)) / var(--n));
  border-radius: calc(var(--radius-md) * 4 / var(--n));
  outline: 3px solid var(--color-mark);
  outline-offset: 1px;
  pointer-events: none;
}

.tile--merged {
  z-index: 2;
}

.tile--merged .tile__face {
  animation: tile-pop var(--dur-med) ease-out;
}

.tile--new .tile__face {
  animation: tile-appear var(--dur-med) ease-out both;
  animation-delay: calc(var(--dur-fast) * 0.5);
}

@keyframes tile-pop {
  50% {
    transform: scale(1.14);
  }
}

@keyframes tile-appear {
  from {
    transform: scale(0.2);
    opacity: 0;
  }
}
</style>
