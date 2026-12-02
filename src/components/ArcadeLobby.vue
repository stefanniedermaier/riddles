<script setup lang="ts" generic="V extends string, R">
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

import AppBar from '@/components/AppBar.vue'
import ChoiceList from '@/components/ChoiceList.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import ContinueButton from '@/components/ContinueButton.vue'
import GameSettingsButton from '@/components/GameSettingsButton.vue'
import LobbyHero from '@/components/LobbyHero.vue'
import RulesCard from '@/components/RulesCard.vue'
import TutorialOffer from '@/components/TutorialOffer.vue'
import { useLobbyTutorial } from '@/components/useLobbyTutorial'
import ShareRecordsButton from '@/components/ShareRecordsButton.vue'
import { gameName, t } from '@/core/i18n'
import { useChallengeVariant } from '@/core/share'
import { getVariantStats } from '@/core/stats'
import type { GameId } from '@/games/types'

/** A mode in the list. */
interface ArcadeLobbyItem {
  label: string
  detail: string
  meta?: string
}

/** The "Continue" button above the list. */
interface ArcadeLobbyContinue<V> {
  variant: V
  detail: string
  label?: string
}

/**
 * Lobby of an arcade game (counterpart of `PuzzleLobby`): one list entry per mode, each with
 * its own saved run. Choosing a mode resumes its saved run (or, with `replaceSaved`, asks
 * before starting a new one) and otherwise starts a new run (`?new=1`). First-time players
 * see the rules (`rules` slot) above the modes, returning players below them. Routes:
 * `<game>` and `<game>-play` (the mode as route param `param`).
 */
const props = withDefaults(
  defineProps<{
    game: GameId
    variants: readonly V[]
    /** The saved run of a mode (read once: the lobby remounts on every visit). */
    load: (variant: V) => R | null
    /** The list entry of a mode. */
    item: (variant: V, saved: R | null) => ArcadeLobbyItem
    /** A "Continue" button above the list, for one of the saved runs. */
    continueWith?: (saved: Readonly<Record<V, R | null>>) => ArcadeLobbyContinue<V> | null
    /** Played before although neither statistics nor a save say so (e.g. level progress). */
    played?: boolean
    /** Tint the page in the game's colour (`LobbyHero`). */
    tint?: boolean
    /** Name of the play route's mode parameter; `null` for a game with a single mode. */
    param?: string | null
    /** Choosing a mode with a saved run starts a new one after a confirm (resume: `continueWith`). */
    replaceSaved?: boolean
  }>(),
  { continueWith: undefined, played: false, tint: true, param: 'variant', replaceSaved: false },
)

defineSlots<{ backdrop?(): unknown; rules(): unknown }>()

const router = useRouter()
const challenge = useChallengeVariant()

// Storage is not reactive; the lobby remounts on every visit, so reading once is enough.
const saved = Object.fromEntries(props.variants.map((variant) => [variant, props.load(variant)])) as Record<V, R | null>

/** Players who already played see the instructions below the list instead of above. */
const hasPlayed =
  props.played || props.variants.some((variant) => getVariantStats(props.game, variant).started > 0 || saved[variant] !== null)

const accent = `var(--game-${props.game})`
const { route: tutorial, pendingStart, beforeFirstGame, acceptOffer, declineOffer } = useLobbyTutorial(props.game, hasPlayed)
const items = computed(() => props.variants.map((variant) => ({ id: variant, ...props.item(variant, saved[variant]) })))
const resumable = computed(() => props.continueWith?.(saved) ?? null)

function open(variant: V, fresh: boolean): void {
  void router.push({
    name: `${props.game}-play`,
    params: props.param ? { [props.param]: variant } : {},
    query: fresh ? { new: '1' } : {},
  })
}

const pending = ref<V | null>(null)

function select(id: string): void {
  const variant = id as V
  if (!saved[variant]) beforeFirstGame(() => open(variant, true))
  else if (props.replaceSaved) pending.value = variant
  else open(variant, false)
}

function confirmReplace(): void {
  const variant = pending.value
  pending.value = null
  if (variant) open(variant, true)
}
</script>

<template>
  <slot name="backdrop" />
  <AppBar :title="gameName(game)" back-to="/">
    <template #actions>
      <ShareRecordsButton :game="game" />
      <GameSettingsButton :game="game" />
    </template>
  </AppBar>
  <main class="page lobby" :style="{ '--lobby-accent': accent }" :class="{ 'lobby--played': hasPlayed }">
    <LobbyHero :game="game" :tint="tint" />
    <RulesCard class="intro" :title="t('common.arcade.howToPlay')" :accent="accent" :tutorial="tutorial">
      <slot name="rules" />
    </RulesCard>
    <div class="choices">
      <ContinueButton
        v-if="resumable"
        :label="resumable.label"
        :detail="resumable.detail"
        @click="open(resumable.variant, false)"
      />
      <ChoiceList :items="items" :highlight="challenge" @select="select" />
    </div>
  </main>

  <ConfirmDialog
    :open="pending !== null"
    :title="t('common.confirmNewTitle')"
    :message="t('common.confirmNew')"
    :confirm-label="t('common.start')"
    @confirm="confirmReplace"
    @cancel="pending = null"
  />
  <TutorialOffer :open="pendingStart !== null" :game="game" @start="acceptOffer" @skip="declineOffer" />
</template>

<style scoped>
.lobby {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

/* Returning players: modes first, instructions at the bottom. */
.lobby--played .intro {
  order: 2;
}

.choices {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}
</style>
