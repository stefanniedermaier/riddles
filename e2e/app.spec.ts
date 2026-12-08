import { expect, expectAccessible, test } from './fixtures'
import { openInApp } from './navigation'

/** URL slugs of the games (Stars' id is `crowns`). */
const GAMES = ['sudoku', 'stars', 'links', 'nonogram', 'arrows', 'shapes', 'merge', 'blocks', 'snake', 'bubbles', 'caveflyer', 'tiltmaze', 'mines', 'pipes', 'watersort', 'crates', 'codebreaker', 'solitaire', 'spider', 'freecell', 'tripeaks']
const PAGES = ['', 'settings', 'stats', 'privacy', 'imprint', ...GAMES]

test.describe('every page', () => {
  for (const path of PAGES) {
    for (const theme of ['light', 'dark'] as const) {
      test(`/${path} renders and is accessible (${theme})`, async ({ page }) => {
        await page.emulateMedia({ colorScheme: theme })
        await page.goto(path ? `./${path}/` : './')
        await expect(page.locator('main')).toBeVisible()
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme)
        await expectAccessible(page)
      })
    }
  }
})

test('home lists all games and opens a game', async ({ page }) => {
  await page.goto('./')
  const cards = page.locator('.game-card')
  await expect(cards).toHaveCount(GAMES.length)
  await cards.first().click()
  await expect(page).toHaveURL(/\/sudoku$/)
  await expect(page.locator('main')).toBeVisible()
})

test('settings hide a game and show it again with its switch', async ({ page }) => {
  await page.goto('./settings/')
  const shown = page.locator('.order__row:not(.order__row--off)')
  await shown.first().getByRole('switch').click()
  const hidden = page.locator('.order__list--hidden .order__row')
  await expect(hidden).toHaveCount(1)
  await expect(shown).toHaveCount(GAMES.length - 1)

  await page.locator('.order__hidden summary').click()
  await hidden.first().getByRole('switch').click()
  await expect(hidden).toHaveCount(0)
  await expect(shown).toHaveCount(GAMES.length)
})

test('unknown routes show the not-found page', async ({ page }) => {
  await page.goto('./does-not-exist/')
  await expect(page.locator('main')).toBeVisible()
  await expectAccessible(page)
})

test('production build ships a Content-Security-Policy', async ({ page }) => {
  await page.goto('./')
  const csp = await page
    .locator('meta[http-equiv="Content-Security-Policy"]')
    .getAttribute('content')
  expect(csp).toContain("default-src 'self'")
  expect(csp).toContain("object-src 'none'")
})

test('works offline once the service worker is active', async ({ page, context }) => {
  await page.goto('./')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await context.setOffline(true)
  await page.reload()
  await expect(page.locator('.game-card').first()).toBeVisible()
  await context.setOffline(false)
})

test('files are not answered with the app once the service worker is active', async ({ page, context }) => {
  await page.goto('./')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  // Only page addresses get the app shell – the sitemap, the licences and the like are files.
  // (A tab of its own: for a file the browser also asks for /favicon.ico at the domain root,
  // which does not exist on the project site.)
  const tab = await context.newPage()
  for (const file of ['sitemap.xml', 'licenses.txt']) {
    const response = await tab.goto(`./${file}`)
    expect(response?.headers()['content-type'], file).not.toContain('text/html')
    expect(await tab.content(), file).not.toContain('id="app"')
  }
  await tab.close()
})

test('settings check for updates and report the latest version', async ({ page }) => {
  await page.goto('./')
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready
  })
  await page.goto('./settings/')
  await page.getByRole('button', { name: 'Check for updates' }).click()
  await expect(page.getByText('You have the latest version.')).toBeVisible()
})

test.describe('addresses (plan 21)', () => {
  test('old hash links open the same page under its path', async ({ page }) => {
    await page.goto('./#/crowns?challenge=easy&result=1%3A23&kind=time')
    await expect(page).toHaveURL(/\/stars\?challenge=easy&result=1(%3A|:)23&kind=time$/)
    await expect(page.locator('h1')).toHaveText('Stars')
    await page.goto('./#/sudoku')
    await expect(page).toHaveURL(/\/sudoku$/)
  })

  test('German pages show the app in German, with German head and links', async ({ page }) => {
    await page.goto('./de/mines/')
    await expect(page.locator('html')).toHaveAttribute('lang', 'de')
    await expect(page.getByText('Neues Spiel')).toBeVisible()
    await expect(page).toHaveTitle('Mines – kostenlos online und offline · Riddles')
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /\/de\/mines\/$/)
    await page.goto('./de/')
    await page.locator('.game-card', { hasText: 'Sudoku' }).click()
    await expect(page).toHaveURL(/\/de\/sudoku$/)
  })

  test('only the texts of the shown language are loaded; switching loads the other one', async ({ page }) => {
    const texts: string[] = []
    page.on('request', (request) => {
      const match = /\/messages\.(\w+)-[\w-]+\.js$/.exec(request.url())
      if (match?.[1]) texts.push(match[1])
    })
    await page.goto('./settings')
    await expect(page.locator('h1')).toHaveText('Settings')
    expect(texts).toEqual(['en'])
    await page.getByRole('radio', { name: 'Deutsch' }).click()
    await expect(page.locator('h1')).toHaveText('Einstellungen')
    await expect(page.locator('html')).toHaveAttribute('lang', 'de')
    expect(texts).toEqual(['en', 'de'])
  })

  test('pages carry search engine data, and the static content stays hidden while the app runs', async ({ page }) => {
    await page.goto('./stars/')
    await expect(page.locator('h1')).toHaveText('Stars')
    await expect(page.locator('.prerender')).toHaveCount(0)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/en\/crowns\.jpg$/)
    await expect(page.locator('link[hreflang="de"]')).toHaveAttribute('href', /\/de\/stars\/$/)
  })

  test('a page reload keeps the page (also play views)', async ({ page }) => {
    // A ?new= link loaded from outside opens the lobby (it never replaces a saved game) …
    await page.goto('./merge/play/small?new=1')
    await expect(page).toHaveURL(/\/merge$/)
    // … within the app it starts the game.
    await openInApp(page, 'merge/play/small?new=1')
    await expect(page.locator('.merge-board')).toBeVisible()
    await page.reload()
    await expect(page).toHaveURL(/\/(merge\/play\/small|merge)$/)
    await page.goto('./stats/')
    await expect(page.locator('h1')).toHaveText('Statistics')
  })
})

test('without JavaScript a game page shows its static content', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('./de/sudoku/')
  await expect(page.locator('h1')).toHaveText('Sudoku')
  await expect(page.getByText('So wird gespielt')).toBeVisible()
  await expect(page.locator('a[hreflang="en"]')).toHaveAttribute('href', '/sudoku/')
  await context.close()
})
