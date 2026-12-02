<script setup lang="ts">
import { computed, ref, useTemplateRef } from 'vue'
import { useRouter } from 'vue-router'

import { dailyResult, dailySeed, dailySummary, today } from '@/core/daily'
import { formatDuration, formatNumber } from '@/core/format'
import { t } from '@/core/i18n'
import { encodeSeed, setOrigin, type PuzzleOrigin } from '@/core/seeded'
import { dailyShare, isApplePlatform, parseChallenge, useCurrentRoute } from '@/core/share'
import { useResultShare } from '@/core/useResultShare'
import type { GameDescriptor, SeededGame } from '@/games/types'
import AppButton from './AppButton.vue'
import AppIcon from './AppIcon.vue'
import ConfirmDialog from './ConfirmDialog.vue'
import GameArt from './GameArt.vue'

/**
 * The lobby's part of plan 19, below the banner:
 *
 * - a challenge from a shared result link (`?challenge=<variant>&result=…`); with a seed
 *   (`&seed=…&gv=…`) it offers to play **the very same puzzle** – or, if the link was made
 *   with an older version of the game's generator, a new puzzle of the same difficulty;
 * - the **daily puzzle** of games with seeded puzzles: today's result and streak, or a button
 *   to play it – once solved also *Share*: today's puzzle with the result, like the result
 *   dialog sends it (for whoever closed that dialog without sharing).
 *
 * Nothing starts by itself: a game that would replace a running one asks first.
 */
const props = defineProps<{ game: GameDescriptor }>()

const router = useRouter()
const route = useCurrentRoute()
const color = computed(() => `var(--game-${props.game.id})`)
const seeded = computed<SeededGame | undefined>(() => props.game.seeded)

const fmt = (value: number, kind: 'time' | 'score') => (kind === 'time' ? formatDuration(value) : formatNumber(value))

// --- Daily -------------------------------------------------------------------------------

const day = today()
const daily = computed(() => {
  const game = seeded.value
  if (!game) return null
  const done = dailyResult(props.game.id, day)
  const summary = dailySummary(props.game.id, day)
  const played = done?.variant ?? game.daily
  return {
    variant: props.game.variantLabel(played),
    played,
    /** Several variants to choose from (Sudoku: 9×9 or 6×6) – until one is solved. */
    choices: !done && game.dailyChoices && game.dailyChoices.length > 1 ? game.dailyChoices : null,
    result: done ? fmt(done.value, done.kind) : null,
    streak: summary.current,
  }
})

/** Sharing today's solved daily later (the same link and image as from the result dialog). */
const todaysShare = computed(() => dailyShare(props.game, day))
const sharing = useResultShare({
  share: () => todaysShare.value,
  title: () => t('daily.title'),
  artSource: useTemplateRef<HTMLElement>('artSource'),
  active: () => todaysShare.value !== undefined,
})
const shareIcon = isApplePlatform() ? 'share' : 'shareNodes'

/** Is `variant` one of today's puzzles of the game? */
const isDailyVariant = (game: SeededGame, variant: string) =>
  variant === game.daily || (game.dailyChoices ?? []).some((choice) => choice.variant === variant)

function dailyOrigin(game: SeededGame, variant: string = game.daily): PuzzleOrigin {
  const origin: PuzzleOrigin = { seed: dailySeed(props.game.id, variant, day), variant, daily: day }
  // The daily grotto is flown at the normal speed.
  if (props.game.id === 'caveflyer') origin.speed = 'normal'
  return origin
}

function playDaily(variant?: string): void {
  const game = seeded.value
  if (!game) return
  // `daily` in the query: card games grow the seed into their solvable deal.
  play(dailyOrigin(game, variant ?? daily.value?.played ?? game.daily), { daily: day })
}

// --- Challenge -----------------------------------------------------------------------------

const challenge = computed(() => {
  const query = route.value?.query
  if (!query) return null
  const parsed = parseChallenge(query, props.game.variants)
  if (!parsed) return null
  const params = { variant: props.game.variantLabel(parsed.variant), result: parsed.result ?? '' }
  const isScore = parsed.kind === 'score' || (parsed.result !== undefined && !parsed.result.includes(':'))
  const game = seeded.value
  const seed = parsed.seed
  // The same puzzle can only be played while the generator is the same.
  const same = game !== undefined && seed !== undefined && parsed.version === game.version
  const older = game !== undefined && seed !== undefined && !same
  const todays = parsed.daily === day
  const kind = !parsed.result ? 'plain' : isScore ? 'score' : 'time'
  const text = same || (older && todays)
    ? t(`challenge.${todays ? 'daily' : 'same'}.${kind}`, params)
    : t(`challenge.${kind}`, params)
  let origin: PuzzleOrigin | null = null
  if (same && seed !== undefined) {
    origin = { seed, variant: parsed.variant }
    if (todays) origin.daily = day
    if (parsed.result) origin.friend = { result: parsed.result, kind: parsed.kind, distance: parsed.distance }
    if (parsed.speed) origin.speed = parsed.speed
  } else if (older && todays && game) {
    // Made before an update: today's daily of this version (the friend's result still stands).
    origin = dailyOrigin(game, isDailyVariant(game, parsed.variant) ? parsed.variant : game.daily)
    if (parsed.result) origin.friend = { result: parsed.result, kind: parsed.kind }
  }
  return { text, origin, older: older && !todays, variant: parsed.variant, todays }
})

function playChallenge(): void {
  const origin = challenge.value?.origin
  if (!origin) return
  // The daily's own seed: card games grow it into their solvable deal (a friend's card game
  // link carries that final deal already).
  play(origin, origin.daily && origin.seed === dailyOriginSeed(origin.variant) ? { daily: day } : {})
}

/** Today's daily seed of a variant (a friend's card game link carries the final deal instead). */
function dailyOriginSeed(variant: string): number | undefined {
  return seeded.value ? dailySeed(props.game.id, variant, day) : undefined
}

/** An older link: a new puzzle of the same difficulty (like the plain challenge). */
function playNew(): void {
  const variant = challenge.value?.variant
  const game = seeded.value
  if (!variant || !game) return
  const target = game.play(variant, {})
  ask(() => void router.push(target))
}

// --- Starting -----------------------------------------------------------------------------

const pending = ref<(() => void) | null>(null)

/** Runs `start` – after a confirm if it would replace a running game. */
function ask(start: () => void): void {
  if (props.game.hasSavedGame()) pending.value = start
  else start()
}

function play(origin: PuzzleOrigin, extra: Record<string, string>): void {
  const game = seeded.value
  if (!game) return
  ask(() => {
    setOrigin(props.game.id, origin)
    void router.push(game.play(origin.variant, { seed: encodeSeed(origin.seed), ...extra }))
  })
}

function confirm(): void {
  const start = pending.value
  pending.value = null
  start?.()
}
</script>

<template>
  <section v-if="challenge" class="note" :style="{ '--hero': color }" role="status">
    <AppIcon name="trophy" :size="26" class="note__icon" />
    <div class="note__body">
      <p class="note__title">{{ t('challenge.title') }}</p>
      <p class="note__text">{{ challenge.text }}</p>
      <template v-if="challenge.origin">
        <AppButton variant="primary" icon="play" class="note__action" @click="playChallenge">
          {{ challenge.todays ? t('daily.play') : t('challenge.playThis') }}
        </AppButton>
      </template>
      <template v-else-if="challenge.older">
        <p class="note__hint">{{ t('challenge.older') }}</p>
        <AppButton variant="primary" icon="play" class="note__action" @click="playNew">{{ t('challenge.playNew') }}</AppButton>
      </template>
      <p v-else class="note__hint">{{ t('challenge.hint') }}</p>
    </div>
  </section>

  <section v-if="daily" class="note note--daily" :style="{ '--hero': color }">
    <AppIcon name="calendar" :size="26" class="note__icon" />
    <div class="note__body">
      <p class="note__title">{{ t('daily.title') }}</p>
      <p class="note__text">{{ daily.variant }}</p>
      <p v-if="daily.result" class="note__done">
        {{ t('daily.done', { result: daily.result }) }}
        <span v-if="daily.streak > 1"> · {{ t('daily.streak', { n: daily.streak }) }}</span>
      </p>
      <div v-if="daily.choices" class="note__actions">
        <AppButton
          v-for="choice in daily.choices"
          :key="choice.variant"
          variant="primary"
          icon="play"
          class="note__action"
          @click="playDaily(choice.variant)"
        >
          {{ t('daily.playVariant', { variant: choice.label() }) }}
        </AppButton>
      </div>
      <div v-else class="note__actions">
        <AppButton
          :variant="daily.result ? 'ghost' : 'primary'"
          icon="play"
          class="note__action"
          @click="playDaily()"
        >
          {{ daily.result ? t('daily.again') : t('daily.play') }}
        </AppButton>
        <AppButton
          v-if="daily.result && todaysShare"
          variant="ghost"
          :icon="shareIcon"
          class="note__action"
          @click="sharing.send"
        >
          {{ t('share.result') }}
        </AppButton>
      </div>
      <!-- Source of the game logo for the shared image (drawn from the rendered SVG). -->
      <div v-if="todaysShare" ref="artSource" class="note__art-source theme-light" aria-hidden="true">
        <GameArt :game="game.id" />
      </div>
    </div>
  </section>

  <ConfirmDialog
    :open="pending !== null"
    :title="t('common.confirmNewTitle')"
    :message="t('common.confirmNew')"
    :confirm-label="t('common.start')"
    @confirm="confirm"
    @cancel="pending = null"
  />
</template>

<style scoped>
.note {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
  padding: var(--space-3) var(--space-4);
  border-left: 6px solid var(--hero);
  background: color-mix(in srgb, var(--hero) 12%, var(--color-surface));
  box-shadow: var(--shadow-sm);
}

.note__icon {
  flex: none;
  color: var(--gold-deep);
}

.note--daily .note__icon {
  color: var(--hero);
}

.note__body {
  flex: 1;
  min-width: 0;
}

.note__title {
  font-weight: 900;
}

.note__text {
  font-weight: 600;
}

.note__done {
  margin-top: 2px;
  font-weight: 700;
  color: var(--color-success, var(--color-text));
}

.note__hint {
  margin-top: 2px;
  font-size: var(--text-sm);
  color: var(--color-text-muted);
}

.note__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0 var(--space-2);
}

.note__action {
  margin-top: var(--space-2);
}

.note__art-source {
  position: absolute;
  left: -9999px;
  width: 64px;
  height: 64px;
  overflow: hidden;
}

/*
 * Light theme: white text on the game's accent is too faint for light game colours (Stars'
 * gold) – the darker shade of the accent keeps the button readable (WCAG AA) in every game.
 */
:root:not([data-theme='dark']) .note__action.app-btn--primary {
  background: var(--color-accent-strong);
}
</style>
