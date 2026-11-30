<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, shallowRef, watch } from 'vue'

import { gameName, t } from '@/core/i18n'
import { resultTheme, svgUrl, type ResultTheme } from '@/core/resultThemes'
import { appUrl, challengeUrl, isApplePlatform, shareLink, type ResultShare } from '@/core/share'
import { renderResultCard, svgToImage } from '@/core/shareImage'
import { showToast } from '@/core/toast'
import type { GameDescriptor, GameId } from '@/games/types'
import AppButton from './AppButton.vue'
import AppDialog from './AppDialog.vue'
import AppIcon from './AppIcon.vue'
import CelebrationBurst from './CelebrationBurst.vue'
import GameArt from './GameArt.vue'
import type { IconName } from './icons'

/**
 * Generic "solved / game over" dialog. Pass the result rows and put the game's own buttons
 * (new game, try again …) into the `actions` slot. "Game menu" and "Home" are icon buttons
 * of the dialog itself (`@menu`, `@home`), side by side in the same look in every game.
 *
 * A win is celebrated: confetti, a golden icon on rotating rays, stars that pop in one by
 * one and rows that slide in. By default every dialog with the trophy icon celebrates;
 * pass `celebrate` to decide explicitly (e.g. a "game over" only with a new best).
 *
 * With `share`, a share button in the top right corner – also on a "game over" without celebration (score
 * games like Blocks or Merge simply end with a score worth sharing) – sends a challenge link (game lobby + difficulty +
 * result) to the share sheet, or copies it. An image of the result (trophy, game logo,
 * difficulty, result, "personal best" badge) is prepared when the dialog opens and shared
 * along where the device can share files; it is not shown in the dialog (no scrolling).
 *
 * Themed per game (`core/resultThemes.ts`): a banner in the game's colour with its motif and
 * logo on top, medal and confetti in the game's colours – and for games with a world of their
 * own (Bubbles, Cave Flyer, Shapes, the card games) the whole dialog in the game's scene.
 * The game is `game`, else the shared game, else the game whose view is shown (`data-game`).
 */
const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    subtitle?: string
    rows: { label: string; value: string; highlight?: boolean }[]
    /** Shown as a badge, e.g. "New personal best!". */
    badge?: string
    /** 0–3 stars (Shapes levels); omitted when undefined. */
    stars?: number
    /** Header icon, e.g. something else than the trophy for a lost round. */
    icon?: IconName
    /** Celebrate with confetti and animations; defaults to `icon === 'trophy'`. */
    celebrate?: boolean
    /** Offer to share the result as a challenge link. */
    share?: ResultShare
    /** Back to the game's lobby; shows the menu button (icon) when set. */
    onMenu?: () => void
    /** Accessible name of the menu button, e.g. "Stars menu". */
    menuLabel?: string
    /** Back to the home screen; shows the home button (icon) when set. */
    onHome?: () => void
    /** The game, for its look (defaults to the shared game or the game on screen). */
    game?: GameId
  }>(),
  {
    subtitle: undefined,
    badge: undefined,
    stars: undefined,
    icon: 'trophy',
    celebrate: undefined,
    share: undefined,
    onMenu: undefined,
    menuLabel: undefined,
    onHome: undefined,
    game: undefined,
  },
)

const emit = defineEmits<{ close: [] }>()

const festive = computed(() => props.celebrate ?? props.icon === 'trophy')

const shareIcon = isApplePlatform() ? 'share' : 'shareNodes'

// --- The game's look -------------------------------------------------------------------

/** The game on screen when the dialog opened (set by the game's backdrop, see gameAccent.ts). */
const shownGame = ref<string | undefined>(undefined)
watch(
  () => props.open,
  (open) => {
    if (open && typeof document !== 'undefined') shownGame.value = document.documentElement.dataset.game
  },
  { immediate: true },
)

const gameId = computed<GameId | null>(() => {
  const id = props.game ?? props.share?.game ?? shownGame.value
  return id && isThemed(id) ? id : null
})

const isThemed = (id: string): id is GameId => resultTheme(id as GameId) !== undefined

const theme = computed<ResultTheme | null>(() => (gameId.value ? resultTheme(gameId.value) : null))

/** Panel class and colours: a scene recolours the whole dialog (the app's tokens included). */
const panelClass = computed(() => {
  const look = theme.value
  if (!look) return undefined
  const game = gameId.value!
  const family = ['solitaire', 'spider', 'freecell', 'tripeaks'].includes(game) ? 'cards' : game
  return ['result-panel', `result-panel--${look.style}`, `result-panel--${family}`]
})

const panelStyle = computed<Record<string, string> | undefined>(() => {
  const look = theme.value
  const game = gameId.value
  if (!look || !game) return undefined
  const medal = look.medal
  const style: Record<string, string> = {
    '--result-game': `var(--game-${game})`,
    '--band-tile': svgUrl(look.tile.svg),
    '--band-tile-size': `${look.tile.width}px ${look.tile.height}px`,
    '--band-horizon': look.horizon ? svgUrl(look.horizon) : 'none',
    '--medal-light': medal.light,
    '--medal-mid': medal.mid,
    '--medal-deep': medal.deep,
    '--medal-ring': medal.ring,
    '--medal-icon': medal.icon,
  }
  const scene = look.scene
  if (scene) {
    Object.assign(style, {
      '--scene-top': scene.bgTop,
      '--scene-bottom': scene.bgBottom,
      '--band-top': scene.bandTop,
      '--band-bottom': scene.bandBottom,
      '--scene-edge': scene.edge,
      '--scene-glow': scene.glow ?? 'transparent',
      '--color-surface': scene.bgBottom,
      '--color-text': scene.text,
      '--color-text-muted': scene.muted,
      '--color-border': scene.line,
      '--color-accent': scene.accent,
      '--color-accent-strong': scene.accent,
      '--color-accent-soft': `color-mix(in srgb, ${scene.accent} 18%, transparent)`,
      '--color-on-accent': scene.onAccent,
    })
  }
  return style
})

/**
 * The game descriptor (for the variant label), loaded when the dialog opens: the registry
 * imports the game modules, which import this dialog (a static import would be circular),
 * and the share sheet must open straight from the click (no await before it, for Safari).
 */
const descriptor = shallowRef<GameDescriptor | null>(null)
watch(
  () => (props.open ? props.share?.game : undefined),
  async (id) => {
    if (!id || descriptor.value?.id === id) return
    const { games } = await import('@/games/registry')
    descriptor.value = games.find((candidate) => candidate?.id === id) ?? null
  },
  { immediate: true },
)

/** Name, difficulty and result of the shared game (texts for the message and the image). */
const shareInfo = computed(() => {
  const share = props.share
  if (!share) return null
  const game = descriptor.value?.id === share.game ? descriptor.value : null
  const params = {
    game: gameName(share.game),
    variant: game?.variantLabel(share.variant) ?? share.variant,
    result: share.result ?? '',
  }
  const text = !share.result
    ? t('share.resultPlain', params)
    : share.kind === 'score'
      ? t('share.resultScore', params)
      : t('share.resultTime', params)
  return { ...params, text, url: challengeUrl(share), ready: game !== null }
})

// --- The result image ---------------------------------------------------------------

const artSource = ref<HTMLElement | null>(null)
const imageFile = shallowRef<File | null>(null)

function dropImage(): void {
  imageFile.value = null
}

async function prepareImage(): Promise<void> {
  const share = props.share
  const info = shareInfo.value
  if (!share || !info) return
  await nextTick()
  const svg = artSource.value?.querySelector('svg')
  const logo = svg ? await svgToImage(svg) : null
  // The image always uses the light look (logo and game colour), whatever the app theme:
  // the logo source sits in a `.theme-light` element, which also gives the light colour.
  const light = artSource.value ? getComputedStyle(artSource.value) : getComputedStyle(document.documentElement)
  const address = appUrl().replace(/^https?:\/\//, '').replace(/\/$/, '')
  const blob = await renderResultCard({
    title: props.title,
    game: info.game,
    variant: info.variant,
    result: share.result,
    resultLabel: share.result ? t(share.kind === 'score' ? 'common.score' : 'common.time') : undefined,
    badge: share.newBest ? t('common.newBest') : undefined,
    accent: light.getPropertyValue(`--game-${share.game}`).trim() || '#5b4bdb',
    logo,
    footer: `${t('app.name')} · ${address}`,
    fontFamily: getComputedStyle(document.body).fontFamily,
    theme: resultTheme(share.game),
  })
  // The dialog may have closed (or the game changed) while drawing.
  if (!blob || !props.open || props.share?.game !== share.game) return
  dropImage()
  // Not shown in the dialog (it would make it scroll on phones) – it goes along when sharing.
  imageFile.value = new File([blob], `riddles-${share.game}.png`, { type: 'image/png' })
}

watch(
  () => (props.open && shareInfo.value?.ready ? shareInfo.value.text : null),
  (key) => {
    // The image is a bonus: if drawing fails, sharing still works with text and link.
    if (key) prepareImage().catch(() => dropImage())
    else dropImage()
  },
)

onBeforeUnmount(dropImage)

async function shareResult(): Promise<void> {
  const info = shareInfo.value
  if (!info) return
  // With an image where the device can share files (most phones); the link goes into the
  // text, as some apps drop the separate URL when a file is attached.
  const file = imageFile.value
  if (file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: info.game, text: `${info.text} ${info.url}` })
      return
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      // fall back to sharing the link
    }
  }
  const outcome = await shareLink(info.url, info.game, info.text)
  if (outcome === 'copied') showToast(t('share.copied'))
  else if (outcome === 'failed') showToast(t('share.failed', { url: info.url }), 6000)
}
</script>

<template>
  <AppDialog
    :open="open"
    :label="title"
    :dismissible="false"
    :panel-class="panelClass"
    :panel-style="panelStyle"
    @close="emit('close')"
  >
    <div class="result" :class="[festive ? 'result--festive' : 'result--gloomy', { 'result--themed': theme }]">
      <!-- Material 3 filled tonal icon button in the game's colour (48 px target, 40 px container). -->
      <button
        v-if="share"
        type="button"
        class="result__share"
        :aria-label="t('share.result')"
        :title="t('share.result')"
        @click="shareResult"
      >
        <span class="result__share-container md-ripple-target">
          <AppIcon :name="shareIcon" :size="24" />
        </span>
      </button>
      <div v-if="theme" class="result__band" aria-hidden="true">
        <span class="result__band-logo"><GameArt :game="gameId!" /></span>
        <span class="result__band-logo result__band-logo--small"><GameArt :game="gameId!" /></span>
      </div>
      <div class="result__icon-wrap" aria-hidden="true">
        <span v-if="festive" class="result__rays" />
        <svg v-else class="result__cloud" viewBox="0 0 80 46">
          <g class="result__drops">
            <path d="M24 30l-3 8M38 32l-3 8M52 30l-3 8M31 38l-2 6M45 38l-2 6" />
          </g>
          <path
            d="M18 30Q6 30 7 21Q8 13 18 14Q20 4 33 5Q43 0 50 9Q60 5 65 14Q75 14 74 22Q73 30 62 30Z"
            class="result__cloud-body"
          />
        </svg>
        <div class="result__icon">
          <AppIcon :name="icon" :size="festive ? 34 : 32" />
        </div>
      </div>
      <h2 class="result__title">{{ title }}</h2>
      <p v-if="subtitle" class="result__subtitle">{{ subtitle }}</p>
      <div v-if="stars !== undefined" class="result__stars" :aria-label="`${stars} / 3`">
        <AppIcon
          v-for="i in 3"
          :key="i"
          :name="i <= stars ? 'starFilled' : 'star'"
          :size="i === 2 ? 40 : 32"
          class="result__star"
          :class="{ 'result__star--on': i <= stars }"
          :style="{ '--i': i }"
        />
      </div>
      <p v-if="badge" class="result__badge">{{ badge }}</p>
      <dl class="result__rows">
        <div v-for="(row, i) in rows" :key="row.label" class="result__row" :style="{ '--i': i }">
          <dt>{{ row.label }}</dt>
          <dd class="tabular" :class="{ 'result__value--highlight': row.highlight }">
            {{ row.value }}
          </dd>
        </div>
      </dl>
      <template v-if="share">
        <!-- Source of the game logo for the image (drawn from the rendered SVG). -->
        <div ref="artSource" class="result__art-source theme-light" aria-hidden="true">
          <GameArt :game="share.game" />
        </div>
      </template>
    </div>
    <template #actions>
      <!-- Main action across the full width, the others side by side: no scrolling on phones. -->
      <div class="result__actions">
        <slot name="actions" />
        <div v-if="onMenu || onHome" class="result__nav">
          <AppButton v-if="onMenu" icon="grid" :label="menuLabel ?? t('common.menu')" block @click="onMenu" />
          <AppButton v-if="onHome" icon="home" :label="t('common.home')" block @click="onHome" />
        </div>
      </div>
    </template>
  </AppDialog>
  <CelebrationBurst :active="open" :mood="festive ? 'win' : 'lose'" :colors="theme?.confetti" />
</template>

<style scoped>
.result {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
}

.result__icon-wrap {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: var(--space-2);
}

.result__icon {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: var(--color-accent-soft);
  color: var(--color-accent);
}

.result__title {
  font-size: var(--text-2xl);
  font-weight: 800;
}

.result__subtitle {
  margin-top: var(--space-1);
  color: var(--color-text-muted);
}

.result__stars {
  display: flex;
  align-items: flex-end;
  gap: var(--space-2);
  margin-top: var(--space-3);
  color: var(--color-surface-3);
}

.result__star--on {
  color: var(--game-crowns);
}

.result__badge {
  margin-top: var(--space-3);
  padding: var(--space-1) var(--space-3);
  border-radius: 0;
  background: var(--color-success-soft);
  color: var(--color-success);
  font-size: var(--text-sm);
  font-weight: 700;
}

/* Two columns of label-over-value pairs: half the height of a one-column table. */
.result__rows {
  display: grid;
  grid-template-columns: 1fr 1fr;
  column-gap: var(--space-4);
  width: 100%;
  margin: var(--space-3) 0 0;
  text-align: left;
}

.result__row {
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 6px 0;
  border-bottom: 1px solid var(--color-border);
}

.result__row dt {
  color: var(--color-text-muted);
  font-size: var(--text-xs);
}

.result__row dd {
  overflow: hidden;
  margin: 0;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.result__actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-2);
}

/* The first action (play again, next level …) spans the row; a last one left alone too. */
.result__actions > :deep(:first-child),
.result__actions > :deep(:last-child:nth-child(even)) {
  grid-column: 1 / -1;
}

/* Menu and home: icon buttons side by side, below the game's own actions. */
.result__actions > .result__nav {
  display: flex;
  grid-column: 1 / -1;
  gap: var(--space-2);
}

/* Share: an icon button in the top right corner of the dialog. */
/*
 * Share: a Material 3 filled tonal icon button. The 48 px touch target is transparent; the
 * 40 px round container takes a light tone of the game's colour, the icon a dark one (the
 * other way round in the dark theme). Hover / press state layers and the ripple stay inside
 * the container (`md-ripple-target`, base.css) and use the icon colour.
 */
.result__share {
  --share-tone: var(--result-game, var(--color-accent));

  position: absolute;
  z-index: 1;
  /* Into the corner of the panel (it has padding all around). */
  top: calc(-1 * var(--space-4) - 2px);
  right: calc(-1 * var(--space-5) - 2px);
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.result__share:focus-visible {
  outline: none;
}

.result__share-container {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--share-tone) 24%, #fff);
  color: color-mix(in srgb, var(--share-tone) 55%, #000);
  /* Lifted a little off the busy banner behind it. */
  box-shadow: var(--elevation-1);
}

:root[data-theme='dark'] .result__share-container {
  background: color-mix(in srgb, var(--share-tone) 38%, #17161d);
  color: color-mix(in srgb, var(--share-tone) 25%, #fff);
}

/* Keyboard focus and press on the whole target show on the container. */
.result__share:focus-visible .result__share-container {
  outline: 3px solid var(--share-tone);
  outline-offset: 2px;
}

.result__share:is(:focus-visible, :active) .result__share-container::after {
  opacity: var(--state-pressed);
}

.result__value--highlight {
  color: var(--color-success);
}

.result-panel--scene .result__value--highlight {
  color: var(--color-accent);
}

.result-panel--scene .result__badge {
  border: 1px solid var(--color-accent);
  background: color-mix(in srgb, var(--color-accent) 18%, transparent);
  color: var(--color-accent);
}

.result-panel--scene .result__row dt {
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

/* Per scene: the title in the game's own lettering. */
.result-panel--bubbles .result__title {
  color: #fff;
  font-family: var(--font-mono);
  letter-spacing: 0.04em;
  text-shadow:
    0 0 10px rgb(79 243 255 / 80%),
    0 0 22px rgb(255 79 216 / 45%);
}

.result-panel--bubbles .result__row dd {
  font-family: var(--font-mono);
  text-shadow: 0 0 8px rgb(79 243 255 / 55%);
}

.result-panel--caveflyer .result__title {
  color: #f4ffd0;
  text-shadow: 0 0 14px rgb(230 244 106 / 55%);
}

.result-panel--cards .result__title {
  color: #fdf8ec;
  font-family: Georgia, 'Times New Roman', serif;
  text-shadow: 0 2px 0 rgb(0 0 0 / 30%);
}

.result-panel--shapes .result__title {
  color: #bd2f66;
  text-shadow: 0 2px 0 #fff;
}

.result__art-source {
  position: absolute;
  left: -9999px;
  width: 64px;
  height: 64px;
  overflow: hidden;
}

/* --- The game's banner ------------------------------------------------------------- */

/* Across the top of the panel (into its padding): the game's colour or scene, its motif,
 * a horizon silhouette for scene games and the game's logo as a tilted badge. */
.result__band {
  position: absolute;
  top: calc(-1 * var(--space-4));
  right: calc(-1 * var(--space-5));
  left: calc(-1 * var(--space-5));
  height: 136px;
  overflow: hidden;
  background:
    var(--band-horizon) center bottom / 100% 46% no-repeat,
    var(--band-tile) 0 0 / var(--band-tile-size) repeat,
    var(--band-bg);
  box-shadow: inset 0 -1px 0 rgb(0 0 0 / 12%);
}

.result__band-logo {
  position: absolute;
  top: 18px;
  left: 18px;
  width: 58px;
  height: 58px;
  padding: 4px;
  background: #fff;
  box-shadow: var(--elevation-2);
  transform: rotate(-8deg);
}

.result__band-logo--small {
  top: auto;
  right: 22px;
  bottom: 14px;
  left: auto;
  width: 34px;
  height: 34px;
  padding: 2px;
  opacity: 0.85;
  transform: rotate(12deg);
}

.result__band-logo :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}

.result--themed .result__icon-wrap {
  z-index: 1;
  margin-top: 20px;
  margin-bottom: 30px;
}

/* Game over: the banner loses its colour, the cloud hangs in it. */
.result--themed.result--gloomy .result__band {
  filter: saturate(0.3) brightness(0.85);
}

.result--themed.result--gloomy .result__icon-wrap {
  margin-top: 46px;
  margin-bottom: 26px;
}

/* --- Celebration ------------------------------------------------------------------ */

.result--festive .result__icon {
  width: 64px;
  height: 64px;
  border: 3px solid #fff;
  background: radial-gradient(
    circle at 35% 30%,
    var(--medal-light, var(--gold-light)),
    var(--medal-mid, var(--gold)) 55%,
    var(--medal-deep, #e08a00)
  );
  box-shadow:
    0 0 0 3px var(--medal-ring, var(--gold-deep)),
    inset 0 -4px 0 rgb(0 0 0 / 18%),
    0 0 18px color-mix(in srgb, var(--medal-mid, var(--gold)) 55%, transparent),
    var(--elevation-2);
  color: var(--medal-icon, #fff);
  filter: drop-shadow(0 0 1px rgb(120 60 0 / 60%));
  animation: icon-pop 0.6s cubic-bezier(0.3, 1.6, 0.5, 1) 0.1s both;
}

/* Soft golden rays turning behind the icon. */
.result__rays {
  position: absolute;
  width: 150px;
  height: 150px;
  border-radius: 50%;
  background: repeating-conic-gradient(
    color-mix(in srgb, var(--medal-light, #ffc828) 55%, transparent) 0 10deg,
    transparent 10deg 24deg
  );
  -webkit-mask: radial-gradient(circle, #000 25%, transparent 68%);
  mask: radial-gradient(circle, #000 25%, transparent 68%);
  animation:
    rays-in 0.6s var(--ease-out) both,
    rays-spin 14s linear infinite;
}

.result--festive .result__title {
  animation: title-pop 0.5s cubic-bezier(0.3, 1.5, 0.5, 1) 0.25s both;
}

.result--festive .result__star--on {
  color: var(--gold);
  filter: drop-shadow(0 2px 0 #c77800) drop-shadow(0 0 6px rgb(255 200 40 / 70%));
  animation: star-pop 0.5s cubic-bezier(0.3, 1.8, 0.5, 1) calc(0.45s + var(--i) * 0.2s) both;
}

.result--festive .result__badge {
  animation: title-pop 0.45s cubic-bezier(0.3, 1.5, 0.5, 1) 1.05s both;
}

.result--festive .result__row {
  animation: row-in 0.4s var(--ease-out) calc(0.5s + var(--i) * 0.1s) both;
}

@keyframes icon-pop {
  from {
    transform: scale(0) rotate(-30deg);
  }
}

@keyframes rays-in {
  from {
    opacity: 0;
    scale: 0.3;
  }
}

@keyframes rays-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes title-pop {
  from {
    opacity: 0;
    transform: scale(0.6);
  }
}

@keyframes star-pop {
  0% {
    opacity: 0;
    transform: scale(0) rotate(-90deg);
  }
  70% {
    opacity: 1;
  }
}

@keyframes row-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}

/* --- Game over ----------------------------------------------------------------------- */

.result--gloomy .result__icon-wrap {
  margin-top: 36px;
}

.result--gloomy .result__icon {
  border: 3px solid #fff;
  background: radial-gradient(circle at 35% 30%, #c9d3e3, #7d8ca6 60%, #56627a);
  box-shadow:
    0 0 0 3px #5d6a82,
    inset 0 -4px 0 rgb(20 30 50 / 25%),
    var(--elevation-2);
  color: #fff;
  animation: icon-drop 0.75s cubic-bezier(0.3, 1.4, 0.5, 1) both;
}

/* A little rain cloud hovering over the icon. */
.result__cloud {
  position: absolute;
  bottom: 64px;
  left: 50%;
  width: 78px;
  margin-left: -39px;
  overflow: visible;
  animation: cloud-in 0.6s var(--ease-out) 0.35s both;
}

.result__cloud-body {
  fill: #9aa6bb;
  stroke: #6e7b93;
  stroke-width: 2;
}

:root[data-theme='dark'] .result__cloud-body {
  fill: #5d6880;
  stroke: #8692aa;
}

.result__drops {
  fill: none;
  stroke: #6fa4e8;
  stroke-width: 2.6;
  stroke-linecap: round;
  animation: drizzle 0.9s linear 0.9s infinite;
}

.result--gloomy .result__title {
  animation: title-sink 0.7s var(--ease-out) 0.2s both;
}

.result--gloomy .result__row {
  animation: row-in 0.4s var(--ease-out) calc(0.5s + var(--i) * 0.1s) both;
}

@keyframes icon-drop {
  0% {
    opacity: 0;
    transform: translateY(-70px) rotate(-12deg);
  }
  60% {
    opacity: 1;
    transform: translateY(4px) rotate(6deg);
  }
  80% {
    transform: translateY(-2px) rotate(-3deg);
  }
}

@keyframes cloud-in {
  from {
    opacity: 0;
    transform: translateY(-14px) scale(0.7);
  }
}

@keyframes drizzle {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
  30% {
    opacity: 1;
  }
  to {
    opacity: 0;
    transform: translateY(8px);
  }
}

@keyframes title-sink {
  0% {
    opacity: 0;
    transform: translateY(-8px);
  }
  50% {
    opacity: 1;
    transform: translateX(-5px);
  }
  65% {
    transform: translateX(5px);
  }
  80% {
    transform: translateX(-2px);
  }
}

:root[data-motion='reduced'] .result--festive *,
:root[data-motion='reduced'] .result--gloomy *,
:root[data-motion='reduced'] .result__rays {
  animation: none !important;
}
</style>

<!-- The panel itself is AppDialog's (teleported to the body): not scoped. -->
<style>
.dialog.result-panel--banner {
  --band-bg:
    radial-gradient(circle at 85% 0%, rgb(255 255 255 / 30%), transparent 55%),
    linear-gradient(
      135deg,
      color-mix(in srgb, var(--result-game) 78%, #fff),
      var(--result-game) 50%,
      color-mix(in srgb, var(--result-game) 70%, #000)
    );
}

/* Dark mode: the game colours are light there – a darker banner, like the lobby's. */
:root[data-theme='dark'] .dialog.result-panel--banner {
  --band-bg:
    radial-gradient(circle at 85% 0%, rgb(255 255 255 / 16%), transparent 55%),
    linear-gradient(
      135deg,
      color-mix(in srgb, var(--result-game) 70%, #000),
      color-mix(in srgb, var(--result-game) 50%, #000) 55%,
      color-mix(in srgb, var(--result-game) 32%, #000)
    );
}

/* A scene recolours the whole panel; the app's tokens are set on it (ResultDialog). */
.dialog.result-panel--scene {
  --band-bg: linear-gradient(var(--band-top), var(--band-bottom));

  border: 2px solid var(--scene-edge);
  background: linear-gradient(var(--scene-top), var(--scene-bottom));
  box-shadow:
    0 0 26px var(--scene-glow),
    var(--shadow-lg);
  color: var(--color-text);
}

.dialog.result-panel--cards {
  outline: 2px solid rgb(201 162 74 / 45%);
  outline-offset: -8px;
}
</style>
