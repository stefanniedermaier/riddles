<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useId, watch } from 'vue'

import { formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import BubbleArt from './BubbleArt.vue'
import BubbleDefs from './BubbleDefs.vue'
import { COLOR_KEYS } from './colors'
import { goalReached, type BubblesRun } from './logic/engine'
import { getLevel } from './logic/levels'
import { EMPTY } from './logic/types'

/**
 * The goal of a level and how far it is: a line above the field with a progress bar. Every
 * step towards the goal pulses the panel and shows the gain ("+3"); reaching it flashes.
 */
const props = defineProps<{ run: BubblesRun; symbols: boolean }>()

const ids = `bubbles-goal-${useId()}`

const text = computed(() => {
  const goal = props.run.goal
  switch (goal?.type) {
    case 'clear':
      return t('bubbles.goals.clear')
    case 'free':
      return t('bubbles.goals.free')
    case 'color':
      return t('bubbles.goals.color', {
        count: goal.count,
        color: t(`bubbles.colors.${COLOR_KEYS[goal.color]!}`),
      })
    case 'score':
      return t('bubbles.goals.score', { target: formatNumber(goal.target) })
    default:
      return ''
  }
})

const progress = computed(() => {
  const { goal, progress, cells, score } = props.run
  switch (goal?.type) {
    case 'clear':
      return formatNumber(cells.filter((value) => value !== EMPTY).length)
    case 'free':
    case 'color':
      return `${formatNumber(Math.min(progress, goal.count))} / ${formatNumber(goal.count)}`
    case 'score':
      return `${formatNumber(Math.min(score, goal.target))} / ${formatNumber(goal.target)}`
    default:
      return ''
  }
})

const done = computed(() => goalReached(props.run))

/** How far the goal is: `value` of `total` (bubbles removed for "clear", points for "score"). */
const amount = computed(() => {
  const { goal, progress, cells, score, level } = props.run
  switch (goal?.type) {
    case 'clear': {
      const total = getLevel(level).cells.filter((value) => value !== EMPTY).length
      return { value: total - cells.filter((value) => value !== EMPTY).length, total }
    }
    case 'free':
    case 'color':
      return { value: progress, total: goal.count }
    case 'score':
      return { value: score, total: goal.target }
    default:
      return { value: 0, total: 1 }
  }
})

const fraction = computed(() => Math.min(1, Math.max(0, amount.value.value / Math.max(1, amount.value.total))))

/** The last gain, shown as a chip flying up (re-keyed per gain). */
const gain = ref<{ id: number; text: string } | null>(null)
const pulse = ref(0)
let gains = 0
let timer: ReturnType<typeof setTimeout> | undefined

watch(
  () => amount.value.value,
  (value, before) => {
    if (value <= before) return
    // "clear" and "score" grow by many at once: only the colour and marked goals show the number.
    const type = props.run.goal?.type
    const text = type === 'free' || type === 'color' ? `+${formatNumber(Math.min(value, amount.value.total) - before)}` : ''
    pulse.value++
    if (!text) return
    gain.value = { id: ++gains, text }
    clearTimeout(timer)
    timer = setTimeout(() => (gain.value = null), 1000)
  },
)

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <section class="goal bx-panel" :class="{ 'goal--done': done }">
    <span v-if="pulse > 0" :key="`flash-${pulse}`" class="goal__flash" :class="{ 'goal__flash--done': done }" aria-hidden="true" />
    <svg v-if="run.goal?.type === 'color'" :key="`bubble-${pulse}`" class="goal__bubble" :class="{ 'goal__jump': pulse > 0 }" viewBox="-0.55 -0.55 1.1 1.1" aria-hidden="true">
      <BubbleDefs :ids="ids" />
      <BubbleArt :value="run.goal.color" :x="0" :y="0" :symbols="symbols" :ids="ids" :halo="false" />
    </svg>
    <span class="goal__label bx-label">{{ t('bubbles.play.goal') }}</span>
    <span class="goal__text">{{ text }}</span>
    <strong :key="`progress-${pulse}`" class="goal__progress bx-value tabular" :class="{ 'goal__jump': pulse > 0 }">{{ progress }}</strong>
    <span class="goal__bar" aria-hidden="true"><i :style="{ transform: `scaleX(${fraction})` }" /></span>
    <span v-if="gain" :key="gain.id" class="goal__gain" aria-hidden="true">{{ gain.text }}</span>
  </section>
</template>

<style src="./console.css"></style>

<style scoped>
.goal {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  width: min(100%, 480px);
  padding: var(--space-2) var(--space-3);
  font-size: var(--text-sm);
}

.goal--done {
  border-color: #3dffa8;
  box-shadow:
    0 0 14px rgb(61 255 168 / 45%),
    inset 0 0 14px rgb(61 255 168 / 18%);
}

.goal__bubble {
  flex: none;
  width: 24px;
  height: 24px;
}

.goal__text {
  flex: 1;
}

.goal__progress {
  font-size: var(--text-md);
}

.goal__bar {
  position: absolute;
  right: var(--space-3);
  bottom: 3px;
  left: var(--space-3);
  height: 3px;
  overflow: hidden;
  border-radius: 2px;
  background: rgb(79 243 255 / 15%);
}

.goal__bar i {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #4ff3ff, #3dffa8);
  box-shadow: 0 0 6px #4ff3ff;
  transform-origin: left;
  transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.3, 1);
}

.goal--done .goal__bar i {
  background: #3dffa8;
}

/* A step towards the goal: the panel flashes, the number jumps. */
.goal__flash {
  position: absolute;
  inset: -2px;
  border: 2px solid #4ff3ff;
  border-radius: inherit;
  box-shadow:
    0 0 18px rgb(79 243 255 / 60%),
    inset 0 0 16px rgb(79 243 255 / 30%);
  opacity: 0;
  pointer-events: none;
  animation: goal-flash 0.6s ease-out;
}

.goal__flash--done {
  border-color: #3dffa8;
  box-shadow:
    0 0 30px rgb(61 255 168 / 90%),
    inset 0 0 22px rgb(61 255 168 / 45%);
  animation: goal-flash-done 1s ease-out;
}

.goal__jump {
  animation: goal-jump 0.45s cubic-bezier(0.2, 0.8, 0.3, 1.4);
}

@keyframes goal-flash {
  25% {
    opacity: 1;
  }
}

@keyframes goal-flash-done {
  20% {
    opacity: 1;
    transform: scale(1.04);
  }
}

@keyframes goal-jump {
  35% {
    transform: scale(1.3);
  }
}

.goal__gain {
  position: absolute;
  top: 0;
  right: var(--space-3);
  color: #3dffa8;
  font-weight: 800;
  text-shadow: 0 0 8px rgb(61 255 168 / 80%);
  pointer-events: none;
  animation: goal-gain 1s ease-out forwards;
}

@keyframes goal-gain {
  from {
    opacity: 0;
    transform: translateY(4px) scale(0.8);
  }

  20% {
    opacity: 1;
    transform: translateY(-6px) scale(1.15);
  }

  to {
    opacity: 0;
    transform: translateY(-22px);
  }
}

:root[data-motion='reduced'] .goal__flash,
:root[data-motion='reduced'] .goal__jump,
:root[data-motion='reduced'] .goal__gain {
  animation: none;
}

:root[data-motion='reduced'] .goal__gain {
  opacity: 0;
}

:root[data-motion='reduced'] .goal__bar i {
  transition: none;
}
</style>
