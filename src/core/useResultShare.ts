/**
 * Sharing a result (`ResultShare`) with text, challenge link and an image of the result –
 * used by the result dialog and by the lobby's daily card (share today's puzzle later).
 *
 * - The game descriptor (variant label, generator version) is loaded when sharing becomes
 *   possible: the registry imports the game modules, which import the components using this
 *   (a static import would be circular), and the share sheet must open straight from the
 *   click (no await before it, for Safari).
 * - The image (`core/shareImage.ts`) is drawn in advance; the game logo comes from an inline
 *   `<GameArt>` the component renders off screen in the light look (`artSource`, a template ref).
 */
import { computed, nextTick, onBeforeUnmount, shallowRef, watch, type Ref } from 'vue'

import type { GameDescriptor, GameId } from '@/games/types'
import { gameName, t } from './i18n'
import { resultTheme } from './resultThemes'
import { appUrl, challengeUrl, shareLink, type ResultShare } from './share'
import { renderResultCard, svgToImage, type ResultCard } from './shareImage'
import { showToast } from './toast'

/**
 * What every shared image takes from the page: the game's logo (from `artSource`), its colour
 * in the light look, the app's address, the font and the game's theme.
 */
export async function cardLook(
  artSource: HTMLElement | null,
  game: GameId,
): Promise<Pick<ResultCard, 'logo' | 'accent' | 'footer' | 'fontFamily' | 'theme'>> {
  const svg = artSource?.querySelector('svg')
  const logo = svg ? await svgToImage(svg) : null
  // The image always uses the light look (logo and game colour), whatever the app theme:
  // the logo source sits in a `.theme-light` element, which also gives the light colour.
  const light = artSource ? getComputedStyle(artSource) : getComputedStyle(document.documentElement)
  const address = appUrl().replace(/^https?:\/\//, '').replace(/\/$/, '')
  return {
    logo,
    accent: light.getPropertyValue(`--game-${game}`).trim() || '#5b4bdb',
    footer: `${t('app.name')} · ${address}`,
    fontFamily: getComputedStyle(document.body).fontFamily,
    theme: resultTheme(game),
  }
}

/** Shares a file with text where the device can; `false` if it cannot (or failed). */
export async function shareFile(file: File | null, title: string, text: string): Promise<boolean | 'cancelled'> {
  if (!file || typeof navigator.canShare !== 'function' || !navigator.canShare({ files: [file] })) return false
  try {
    await navigator.share({ files: [file], title, text })
    return true
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') return 'cancelled'
    return false
  }
}

/** Shares a link (share sheet or clipboard) and tells how it went. */
export async function shareLinkWithToast(url: string, title: string, text: string): Promise<void> {
  const outcome = await shareLink(url, title, text)
  if (outcome === 'copied') showToast(t('share.copied'))
  else if (outcome === 'failed') showToast(t('share.failed', { url }), 6000)
}

interface Options {
  /** What to share (`undefined`: nothing). */
  share: () => ResultShare | undefined
  /** The title on the image, e.g. "Solved!". */
  title: () => string
  /** Whether the share is on screen: loads the descriptor and draws the image. */
  active: () => boolean
  /** The element holding the game's logo (an inline `<GameArt>`) in the light look. */
  artSource: Readonly<Ref<HTMLElement | null>>
}

export function useResultShare(options: Options) {
  const descriptor = shallowRef<GameDescriptor | null>(null)
  watch(
    () => (options.active() ? options.share()?.game : undefined),
    async (id) => {
      if (!id || descriptor.value?.id === id) return
      const { games } = await import('@/games/registry')
      descriptor.value = games.find((candidate) => candidate?.id === id) ?? null
    },
    { immediate: true },
  )

  /** Name, difficulty and result of the shared game (texts for the message and the image). */
  const info = computed(() => {
    const base = options.share()
    if (!base) return null
    const game = descriptor.value?.id === base.game ? descriptor.value : null
    // A seeded puzzle goes along as itself – with the generator version (and the daily's date).
    const share: ResultShare =
      base.seed !== undefined && game?.seeded
        ? { ...base, version: base.version ?? game.seeded.version }
        : { ...base, seed: undefined, daily: undefined }
    const params = {
      game: gameName(share.game),
      variant: game?.variantLabel(share.variant) ?? share.variant,
      result: share.result ?? '',
    }
    const kind = !share.result ? 'Plain' : share.kind === 'score' ? 'Score' : 'Time'
    const text = t(share.daily ? `share.daily${kind}` : `share.result${kind}`, params)
    return { ...params, text, url: challengeUrl(share), ready: game !== null }
  })

  // --- The image -----------------------------------------------------------------------

  const artSource = options.artSource
  const imageFile = shallowRef<File | null>(null)

  function dropImage(): void {
    imageFile.value = null
  }

  async function prepareImage(): Promise<void> {
    const share = options.share()
    const current = info.value
    if (!share || !current) return
    await nextTick()
    const blob = await renderResultCard({
      ...(await cardLook(artSource.value, share.game)),
      title: options.title(),
      game: current.game,
      variant: current.variant,
      result: share.result,
      resultLabel: share.result ? t(share.kind === 'score' ? 'common.score' : 'common.time') : undefined,
      badge: share.newBest ? t('common.newBest') : undefined,
    })
    // Sharing may have ended (or the game changed) while drawing.
    if (!blob || !options.active() || options.share()?.game !== share.game) return
    dropImage()
    imageFile.value = new File([blob], `riddles-${share.game}.png`, { type: 'image/png' })
  }

  watch(
    () => (options.active() && info.value?.ready ? info.value.text : null),
    (key) => {
      // The image is a bonus: if drawing fails, sharing still works with text and link.
      if (key) prepareImage().catch(() => dropImage())
      else dropImage()
    },
    { immediate: true },
  )

  onBeforeUnmount(dropImage)

  /** Opens the share sheet (with the image where the device can share files) or copies the link. */
  async function send(): Promise<void> {
    const current = info.value
    if (!current) return
    // The link goes into the text, as some apps drop the separate URL when a file is attached.
    const shared = await shareFile(imageFile.value, current.game, `${current.text} ${current.url}`)
    if (shared === false) await shareLinkWithToast(current.url, current.game, current.text)
  }

  return { info, send }
}
