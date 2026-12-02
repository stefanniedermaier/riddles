<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'

import { t } from '@/core/i18n'
import CodePeg from './CodePeg.vue'
import { score } from './logic/logic'
import type { Params } from './logic/types'

/**
 * The Code Breaker board: the hidden code, the rows of guesses with their dots, the row being
 * entered and the colour palette. Shared by the play view and the tutorial; the toolbar and
 * the keyboard stay with the views.
 */
const props = defineProps<{
  params: Params
  code: readonly number[]
  /** The secret code is shown (game over, or the tutorial gives it away). */
  revealed: boolean
  guesses: readonly (readonly number[])[]
  current: readonly (number | null)[]
  selectedSlot: number | null
  /** A guess can be entered (shows the current row, enables the palette). */
  playing: boolean
  /** The complete current guess contradicts earlier feedback (warns). */
  contradicts?: boolean
  /** What the tutorial points at, outlined in the shared mark colour (plan 28). */
  mark?: { secret?: boolean; entry?: boolean; dots?: number | null } | null
}>()

const emit = defineEmits<{ tapSlot: [slot: number]; pick: [color: number] }>()

const rowsEl = ref<HTMLElement | null>(null)

const rows = computed(() =>
  props.guesses.map((guess, index) => {
    const feedback = score(props.code, guess)
    const dots = Array.from({ length: props.params.positions }, (_, i) =>
      i < feedback.exact ? 'exact' : i < feedback.exact + feedback.partial ? 'partial' : 'none',
    )
    return { index, guess, feedback, dots }
  }),
)

/** Read out by screen readers after each guess (the new row is not focused). */
const announcement = computed(() => {
  const last = rows.value.at(-1)
  return last
    ? `${t('codebreaker.play.row', { n: last.index + 1 })}: ${t('codebreaker.play.feedback', { ...last.feedback })}`
    : ''
})

const colorName = (color: number) => t(`codebreaker.colorNames.c${color}` as 'codebreaker.colorNames.c0')

function rowLabel(guess: readonly number[], index: number): string {
  return `${t('codebreaker.play.row', { n: index + 1 })}: ${guess.map(colorName).join(', ')}`
}

// The newest row stays in view (after a guess, and when a saved game is resumed).
watch(
  () => props.guesses.length,
  () =>
    void nextTick(() => {
      const el = rowsEl.value
      if (el) el.scrollTop = el.scrollHeight
    }),
  { immediate: true },
)
</script>

<template>
  <div
    class="board"
    :style="{
      '--positions': params.positions,
      '--dot-cols': Math.ceil(params.positions / 2),
      '--palette-cols': params.colors <= 6 ? params.colors : Math.ceil(params.colors / 2),
    }"
  >
    <div class="secret" :class="{ 'mark': mark?.secret }" role="group" :aria-label="t('codebreaker.play.secret')">
      <span
        v-for="(color, i) in code"
        :key="i"
        class="secret__peg"
        role="img"
        :aria-label="revealed ? colorName(color) : t('codebreaker.play.hidden')"
      >
        <CodePeg :color="color" :hidden="!revealed" />
      </span>
    </div>

    <ol ref="rowsEl" class="rows">
      <li v-for="row in rows" :key="row.index" class="row" :aria-label="rowLabel(row.guess, row.index)">
        <span class="row__n" aria-hidden="true">{{ row.index + 1 }}</span>
        <span v-for="(color, i) in row.guess" :key="i" class="row__peg" aria-hidden="true">
          <CodePeg :color="color" />
        </span>
        <span
          class="dots"
          :class="{ 'mark': mark?.dots === row.index }"
          role="img"
          :aria-label="t('codebreaker.play.feedback', { exact: row.feedback.exact, partial: row.feedback.partial })"
        >
          <span v-for="(dot, i) in row.dots" :key="i" class="dot" :class="`dot--${dot}`" />
        </span>
      </li>
      <li v-if="playing" class="row row--current" :class="{ 'row--contradicts': contradicts, 'mark': mark?.entry }">
        <span class="row__n" aria-hidden="true">{{ guesses.length + 1 }}</span>
        <button
          v-for="(color, i) in current"
          :key="i"
          type="button"
          class="row__peg slot"
          :class="{ 'slot--selected': selectedSlot === i }"
          :aria-label="`${t('codebreaker.play.slot', { n: i + 1 })}: ${color === null ? t('codebreaker.play.emptySlot') : colorName(color)}`"
          :aria-pressed="selectedSlot === i"
          @click="emit('tapSlot', i)"
        >
          <CodePeg :color="color" />
        </button>
        <span class="dots" aria-hidden="true" />
      </li>
    </ol>
    <p class="visually-hidden" aria-live="polite">{{ announcement }}</p>
    <p v-if="contradicts" class="warning" role="status">{{ t('codebreaker.play.contradicts') }}</p>

    <div class="palette" :class="{ 'mark': mark?.entry }" role="group" :aria-label="t('codebreaker.play.colors')">
      <button
        v-for="c in params.colors"
        :key="c"
        type="button"
        class="palette__btn"
        :aria-label="colorName(c - 1)"
        :disabled="!playing"
        @click="emit('pick', c - 1)"
      >
        <CodePeg :color="c - 1" />
      </button>
    </div>
  </div>
</template>

<style scoped>
/* No box of its own: the parts are items of the play view's column. */
.board {
  --peg: min(36px, calc((100vw - 120px) / var(--positions)));

  display: contents;
}

.secret {
  display: flex;
  gap: 6px;
  padding: 6px 10px;
  border-radius: 0;
  background: var(--color-surface-2);
}

.secret__peg {
  width: var(--peg);
  height: var(--peg);
}

.rows {
  display: flex;
  flex: 1 1 0;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  min-height: 0;
  margin: 0;
  padding: 6px 4px; /* room for the selection ring of the current row (overflow clips) */
  overflow-y: auto;
  list-style: none;
}

.row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  flex: none;
  padding: 3px 0;
}

.row--current {
  border-radius: 0;
  background: var(--color-surface);
  box-shadow: var(--shadow-sm);
}

.row--contradicts {
  box-shadow: inset 0 0 0 2px var(--color-warning);
}

.row__n {
  width: 20px;
  font-size: var(--text-xs);
  font-weight: 700;
  text-align: right;
  color: var(--color-text-muted);
}

.row__peg {
  width: var(--peg);
  height: var(--peg);
}

.slot {
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: none;
  cursor: pointer;
}

.slot--selected {
  outline: 3px solid var(--color-accent);
  outline-offset: 1px;
}

.dots {
  display: grid;
  grid-template-columns: repeat(var(--dot-cols), 10px);
  gap: 3px;
  width: 44px;
}

.dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.dot--exact {
  background: var(--color-text);
}

.dot--partial {
  border: 2px solid var(--color-text);
}

.dot--none {
  background: var(--color-surface-3);
}

.warning {
  font-size: var(--text-xs);
  font-weight: 600;
  color: var(--color-text);
}

.palette {
  /* Up to six colours in one row, more in two even rows (44 px buttons on a 360 px screen). */
  display: grid;
  grid-template-columns: repeat(var(--palette-cols), var(--tap-min));
  justify-content: center;
  gap: var(--space-1) var(--space-2);
}

.palette__btn {
  width: var(--tap-min);
  height: var(--tap-min);
  padding: 2px;
  border: 0;
  border-radius: 50%;
  background: none;
  cursor: pointer;
  touch-action: manipulation;
}

.palette__btn:disabled {
  opacity: 0.4;
  cursor: default;
}

/*
 * What the tutorial points at: a steady outline in the shared mark colour (plan 28 §11.1),
 * around the whole part – never on a peg, whose colours (yellow, orange) it must not resemble.
 * Drawn inside the part's box (inset) where a scrolling list would clip it.
 */
.secret.mark,
.palette.mark {
  outline: 3px solid var(--color-mark);
  outline-offset: 3px;
}

.dots.mark {
  outline: 3px solid var(--color-mark);
  outline-offset: 3px;
  border-radius: 4px;
}

.row--current.mark {
  box-shadow: inset 0 0 0 3px var(--color-mark);
}
</style>
