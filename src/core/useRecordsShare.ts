/**
 * Sharing the personal records of a game as an image in the game's look (the records drawn
 * into the result card, `core/shareImage.ts`) – the message itself only asks "Can you beat
 * them?" with a link to the game. Where the device cannot share files, the records go into
 * the text instead (`recordsText`).
 *
 * The image is drawn in advance while `active` (the share sheet must open straight from the
 * click, for Safari); a click before it is ready shares the text.
 */
import { computed, onBeforeUnmount, shallowRef, watch, type Ref } from 'vue'

import type { GameDescriptor } from '@/games/types'
import { gameName, locale, t } from './i18n'
import { personalRecords, recordsText } from './records'
import { gameUrl } from './share'
import { renderResultCard } from './shareImage'
import { cardLook, shareFile, shareLinkWithToast } from './useResultShare'

interface Options {
  game: () => GameDescriptor | null
  /** The element holding the game's logo (an inline `<GameArt>`) in the light look. */
  artSource: Readonly<Ref<HTMLElement | null>>
  /** Whether to draw the image now (the button is on screen). */
  active: () => boolean
}

export function useRecordsShare(options: Options) {
  const records = computed(() => {
    const game = options.game()
    return game ? personalRecords(game) : []
  })

  const imageFile = shallowRef<File | null>(null)

  /** The records as image rows: "3:09", "12,340 points" or both. */
  const rows = computed(() =>
    records.value.map((record) => ({
      label: record.label,
      value: [record.time, record.score !== undefined ? t('records.points', { n: record.score }) : undefined]
        .filter(Boolean)
        .join(' · '),
    })),
  )

  async function prepareImage(game: GameDescriptor): Promise<void> {
    const blob = await renderResultCard({
      ...(await cardLook(options.artSource.value, game.id)),
      title: t('records.title'),
      game: gameName(game.id),
      variant: '',
      records: rows.value,
    })
    if (!blob || options.game()?.id !== game.id) return
    imageFile.value = new File([blob], `riddles-${game.id}-records.png`, { type: 'image/png' })
  }

  watch(
    () => {
      const game = options.game()
      // Redrawn when the records or the language change.
      return options.active() && game && rows.value.length ? `${game.id}|${locale.value}|${JSON.stringify(rows.value)}` : null
    },
    (key) => {
      imageFile.value = null
      const game = options.game()
      // The image is a bonus: if drawing fails, sharing still works with the text.
      if (key && game) prepareImage(game).catch(() => (imageFile.value = null))
    },
    { immediate: true, flush: 'post' },
  )

  onBeforeUnmount(() => (imageFile.value = null))

  async function send(): Promise<void> {
    const game = options.game()
    if (!game || records.value.length === 0) return
    const url = gameUrl(game.id)
    const name = gameName(game.id)
    // With the image: the records are in it, the text only challenges (the link in the text,
    // as some apps drop the separate URL when a file is attached).
    const shared = await shareFile(imageFile.value, name, `${t('records.beat')} ${url}`)
    if (shared === false) await shareLinkWithToast(url, name, recordsText(game, records.value))
  }

  return { records, send }
}
