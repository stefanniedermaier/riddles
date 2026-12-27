<script setup lang="ts" generic="S extends { elapsedMs: number }, V extends string">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import ChoiceList from '@/components/ChoiceList.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import ContinueButton from '@/components/ContinueButton.vue'
import GameSettingsButton from '@/components/GameSettingsButton.vue'
import ShareRecordsButton from '@/components/ShareRecordsButton.vue'
import LobbyHero from '@/components/LobbyHero.vue'
import RulesCard from '@/components/RulesCard.vue'
import TutorialOffer from '@/components/TutorialOffer.vue'
import { useLobbyTutorial } from '@/components/useLobbyTutorial'
import { formatDuration } from '@/core/format'
import { gameName, t } from '@/core/i18n'
import type { SaveSlot } from '@/core/saveSlot'
import { useChallengeVariant } from '@/core/share'
import { getStats, getVariantStats } from '@/core/stats'
import type { GameId } from '@/games/types'

/**
 * Lobby of a puzzle game with one variant list (difficulties): continue the running game,
 * start a new one (with a confirm when that replaces the running game), best times, rules.
 * The rules content goes into the `rules` slot, controls above the list (e.g. Sudoku's grid
 * switch) into `header`. Routes: `<game>` and `<game>-play`.
 *
 * The props may change while the lobby is shown (Sudoku: another grid, another save slot).
 */
const props = withDefaults(
  defineProps<{
    game: GameId
    variants: readonly V[]
    save: SaveSlot<S>
    /** Text of the continue button for the stored game. */
    savedLabel: (saved: S) => string
    /** Name of a variant, if it is not a difficulty (Nonogram: *Pictures*). */
    variantName?: (variant: V) => string
    /** Second line of a variant (board size etc.); gets the variant's best time. */
    variantDetail: (variant: V, bestMs: number | undefined) => string
    /** Show the best time at the end of a variant's row (off if `variantDetail` shows it). */
    bestMeta?: boolean
    /** Statistics variant of a list entry, if it differs (Sudoku: `mini-easy`). */
    statsVariant?: (variant: V) => string
    /** Extra query of the play route (Sudoku: `?mode=mini`). */
    playQuery?: Record<string, string>
    /** The entry marked as a challenge, if not the `?challenge=` value itself. */
    highlight?: string
    /** Called once the lobby is shown, e.g. to prefetch puzzles. */
    warm?: () => void
  }>(),
  { variantName: undefined, bestMeta: true, statsVariant: undefined, playQuery: undefined, highlight: undefined, warm: undefined },
)

/** `continue` replaces the continue button (Sudoku: one per grid, above the grid switch). */
defineSlots<{ rules(): unknown; header?(): unknown; continue?(): unknown }>()

const router = useRouter()
const challenge = useChallengeVariant()
const highlighted = computed(() => props.highlight ?? challenge.value)

const saved = computed(() => props.save.load())

/** First-time players see the rules first; afterwards they move below the menu. */
const hasPlayed = saved.value !== null || Object.values(getStats(props.game)).some((s) => s.started > 0)

const { route: tutorial, pendingStart, beforeFirstGame, acceptOffer, declineOffer } = useLobbyTutorial(props.game, hasPlayed)

const accent = `var(--game-${props.game})`
const name = computed(() => gameName(props.game))
const rulesTitle = computed(() => t(`${props.game}.rules.title` as 'sudoku.rules.title'))
const continueLabel = computed(() => (saved.value ? props.savedLabel(saved.value) : ''))

const items = computed(() =>
  props.variants.map((variant) => {
    const best = getVariantStats(props.game, props.statsVariant?.(variant) ?? variant).bestTimeMs
    return {
      id: variant,
      label: props.variantName?.(variant) ?? t(`difficulty.${variant}` as 'difficulty.easy'),
      detail: props.variantDetail(variant, best),
      meta: props.bestMeta && best !== undefined ? `${t('common.best')} ${formatDuration(best)}` : undefined,
    }
  }),
)

const pending = ref<V | null>(null)

function start(variant: V): void {
  pending.value = null
  void router.push({ name: `${props.game}-play`, query: { ...props.playQuery, new: variant } })
}

function onSelect(id: string): void {
  const variant = id as V
  if (saved.value) pending.value = variant
  else beforeFirstGame(() => start(variant))
}

function resume(): void {
  void router.push({ name: `${props.game}-play`, query: { ...props.playQuery } })
}

onMounted(() => props.warm?.())
</script>

<template>
  <AppBar :title="name" back-to="/">
    <template #actions>
      <ShareRecordsButton :game="game" />
      <GameSettingsButton :game="game" />
    </template>
  </AppBar>

  <main class="page lobby" :style="{ '--lobby-accent': accent }">
    <LobbyHero :game="game" />
    <RulesCard v-if="!hasPlayed" :title="rulesTitle" :accent="accent" :tutorial="tutorial">
      <slot name="rules" />
    </RulesCard>

    <!-- The running game comes first, above a game's own controls (Sudoku's grid switch). -->
    <slot name="continue">
      <ContinueButton v-if="saved" :detail="continueLabel" @click="resume" />
    </slot>

    <div v-if="$slots.header" class="lobby__header">
      <slot name="header" />
    </div>

    <h2 class="section-title">{{ t('common.newGame') }}</h2>
    <ChoiceList :items="items" :highlight="highlighted" @select="onSelect" />

    <RulesCard v-if="hasPlayed" class="rules--bottom" :title="rulesTitle" :accent="accent" :tutorial="tutorial">
      <slot name="rules" />
    </RulesCard>
  </main>

  <ConfirmDialog
    :open="pending !== null"
    :title="t('common.confirmNewTitle')"
    :message="t('common.confirmNew')"
    :confirm-label="t('common.start')"
    @confirm="pending && start(pending)"
    @cancel="pending = null"
  />
  <TutorialOffer :open="pendingStart !== null" :game="game" @start="acceptOffer" @skip="declineOffer" />
</template>

<style scoped>
/* Room between the rules card above and a game's own controls (Sudoku's grid switch). */
.lobby__header {
  margin-top: var(--space-4);
}

.rules--bottom {
  margin-top: var(--space-5);
}
</style>
