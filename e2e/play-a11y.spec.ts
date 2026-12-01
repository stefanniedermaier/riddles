import { expect, expectAccessible, test } from './fixtures'
import { openInApp } from './navigation'

/**
 * WCAG 2.2 A/AA scans (axe) of every game's play view with a fresh game, in light and dark.
 * The play views are opened from the lobby within the app: a `?new=` link loaded from
 * outside leads to the lobby instead (src/games/routes.ts, guardNewGameLink).
 */
const PLAY: Record<string, string> = {
  sudoku: 'sudoku/play?new=easy',
  stars: 'stars/play?new=easy',
  links: 'links/play?new=easy',
  nonogram: 'nonogram/play?new=easy',
  arrows: 'arrows/play?new=easy',
  shapes: 'shapes/play/zen?new=1',
  merge: 'merge/play/classic?new=1',
  blocks: 'blocks/play?new=1',
  snake: 'snake/play/classic?new=1',
  bubbles: 'bubbles/play/endless?new=1',
  caveflyer: 'caveflyer/play/endless?new=1',
  mines: 'mines/play?new=easy',
  pipes: 'pipes/play?new=easy',
  watersort: 'watersort/play?new=easy',
  codebreaker: 'codebreaker/play?new=easy',
  solitaire: 'solitaire/play?new=draw1',
  spider: 'spider/play?new=suits1',
  freecell: 'freecell/play?new=cells4',
  tripeaks: 'tripeaks/play?new=easy',
}

test.describe('every play view', () => {
  for (const [slug, play] of Object.entries(PLAY)) {
    for (const theme of ['light', 'dark'] as const) {
      test(`${slug} play view is accessible (${theme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme })
        await page.goto(`./${slug}/`)
        await expect(page.locator('main')).toBeVisible()
        await openInApp(page, play)
        // The play view's path, compared as a string (no pattern built from the path).
        await expect.poll(() => new URL(page.url()).pathname).toBe(`/${play.split('?')[0]}`)
        await expect(page.locator('main')).toBeVisible()
        // Let the board render (generators run in a worker) before scanning.
        await expect(page.locator('.loading')).toHaveCount(0, { timeout: 15_000 })
        await expectAccessible(page)
      })
    }
  }
})
