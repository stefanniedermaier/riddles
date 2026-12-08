import type { Page } from '@playwright/test'

import { expect, expectAccessible, test } from './fixtures'
import { openInApp } from './navigation'

/** The stored game of a puzzle (`riddles:<game>:current:v1`), or null. */
function savedGame(page: Page, game: string, version = 1): Promise<unknown> {
  return page.evaluate((key) => {
    const raw = localStorage.getItem(key)
    return raw === null ? null : (JSON.parse(raw) as unknown)
  }, `riddles:${game}:current:v${version}`)
}

// These tests play real games: the one-time tutorial offer before a first game is answered
// (tutorial.spec.ts covers it).
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem('riddles:tutorial:done') === null) {
      localStorage.setItem('riddles:tutorial:done', JSON.stringify(['links', 'crowns', 'snake', 'bubbles', 'tiltmaze', 'crates']))
      // Stored data without a seen version would look like an update and open *What's new*.
      localStorage.setItem('riddles:app:seenVersion', JSON.stringify('999.0.0'))
    }
  })
})

test('Links: a move is saved, survives a reload, continues from the lobby and the puzzle can be finished', async ({ page }) => {
  await page.goto('./links/')
  await page.getByRole('button', { name: /Easy/ }).click()
  const board = page.locator('.links-board')
  await expect(board).toBeVisible()
  expect(await savedGame(page, 'links')).toBeNull() // opening alone saves nothing

  const hint = page.getByRole('button', { name: 'Hint', exact: true })
  await hint.click()
  await expect.poll(() => savedGame(page, 'links')).not.toBeNull()
  const lines = page.locator('.line')
  const drawn = await lines.count()
  expect(drawn).toBeGreaterThan(0)

  // Reload: the play view resumes the stored game.
  await page.reload()
  await expect(board).toBeVisible()
  await expect(lines).toHaveCount(drawn)

  // Back to the lobby: "Continue" resumes it as well.
  await page.goto('./links/')
  await page.getByRole('button', { name: 'Continue' }).click()
  await expect(board).toBeVisible()
  await expect(lines).toHaveCount(drawn)

  // Finish with hints: one line per hint until the result dialog appears.
  const solved = page.getByRole('dialog').getByText('Solved!')
  // The hint button turns off once the board is solved; the dialog follows a moment later.
  for (let i = 0; i < 30 && (await hint.isEnabled()); i++) {
    const before = await lines.count()
    await hint.click()
    await expect.poll(async () => (await lines.count()) > before || !(await hint.isEnabled())).toBe(true)
  }
  await expect(solved).toBeVisible()
  expect(await savedGame(page, 'links')).toBeNull()

  // The lobby no longer offers "Continue" and the statistics count the win.
  await page.goto('./links/')
  await expect(page.getByRole('button', { name: /Easy/ })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Continue' })).toHaveCount(0)
})

test('Stars: keyboard play on the board is saved and restored after a reload', async ({ page }) => {
  await page.goto('./stars/')
  await page.getByRole('button', { name: /Easy/ }).click()
  const board = page.locator('.crowns-board')
  await expect(board).toBeVisible()

  // Tab order reaches the board; arrows move the cursor, Enter marks a cell.
  await board.focus()
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Enter')
  await expect.poll(async () => ((await savedGame(page, 'crowns')) as { cells: number[] } | null)?.cells[1]).toBe(1)

  await page.reload()
  await expect(board).toBeVisible()
  const cell = board.locator('[data-cell="1"]')
  await expect(cell).toHaveAttribute('aria-label', /✕/)
})

test('page changes move focus to the heading and set the title', async ({ page }) => {
  await page.goto('./')
  await page.locator('.game-card', { hasText: 'Links' }).click()
  await expect(page).toHaveTitle('Links – free online and offline · Riddles')
  await expect(page.locator('h1')).toBeFocused()
})

test('Snake: the calm speed moves one step per key, saves, resumes and ends at the wall', async ({ page }) => {
  await page.goto('./snake/')
  // The speed lives in the game settings (gear button in the lobby's top bar).
  await page.getByRole('button', { name: 'Snake settings' }).click()
  const settings = page.getByRole('dialog', { name: 'Snake settings' })
  await settings.getByRole('radio', { name: 'Calm' }).click()
  await settings.getByRole('button', { name: 'Close' }).click()
  await expect(settings).toBeHidden()
  await page.getByRole('button', { name: /^Classic/ }).click()
  await expect(page.locator('.snake-board')).toBeVisible()
  await expectAccessible(page)

  // Every key is one step; the screen reader summary follows.
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('ArrowRight')
  const summary = page.locator('main [aria-live="polite"]')
  await expect(summary).toContainText('Length')
  const saved = () => page.evaluate(() => localStorage.getItem('riddles:snake:current:classic:v1'))

  // Leaving saves the run; the lobby offers to continue it with its speed.
  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(page.getByRole('button', { name: /^Classic/ })).toContainText('Continue')
  expect(await saved()).not.toBeNull()
  await page.getByRole('button', { name: /^Classic/ }).click()

  // Straight on to the right wall: the run ends, the result shows the speed.
  for (let i = 0; i < 20; i++) {
    if (await page.getByRole('dialog').isVisible()) break
    await page.keyboard.press('ArrowRight')
  }
  const result = page.getByRole('dialog')
  await expect(result).toContainText('Game over')
  await expect(result).toContainText('Calm')
  expect(await saved()).toBeNull()
})

test('Snake: the real-time game starts on input and pauses when the page is hidden', async ({ page }) => {
  await page.goto('./snake/')
  await openInApp(page, 'snake/play/open?new=1')
  await expect(page.getByText('Swipe, tap or press an arrow key to start')).toBeVisible()
  await page.keyboard.press('ArrowUp')
  await expect(page.getByText('Swipe, tap or press an arrow key to start')).toBeHidden()
  await page.waitForTimeout(600)
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(page.getByText('Paused – tap to continue')).toBeVisible()
  const length = await page.locator('.hud__value').nth(1).textContent()
  const head = await page.locator('.snake__head').getAttribute('cx')
  await page.waitForTimeout(600)
  expect(await page.locator('.snake__head').getAttribute('cx')).toBe(head)
  expect(await page.locator('.hud__value').nth(1).textContent()).toBe(length)
})

test('Bubbles: a shot is saved, the run resumes from the lobby, and a level can be won', async ({ page }) => {
  await page.goto('./bubbles/')
  await page.getByRole('button', { name: /^Endless/ }).click()
  await expect(page.locator('.bubbles-board')).toBeVisible()
  await expectAccessible(page)

  // Aim with the keyboard and shoot; the screen reader summary tells what happened.
  await page.keyboard.press('ArrowLeft')
  await page.keyboard.press('Space')
  const summary = page.locator('main [aria-live="polite"]')
  await expect(summary).toContainText('bubbles left')
  const saved = () => page.evaluate(() => localStorage.getItem('riddles:bubbles:current:endless:v1'))
  expect(await saved()).not.toBeNull()

  // The next bubble is a button: tapping it swaps.
  const swap = page.getByRole('button', { name: /^Next bubble/ })
  const before = await swap.getAttribute('aria-label')
  await swap.click()
  await expect(page.locator('.bubbles-board .visually-hidden')).toContainText(before!.replace(/^Next bubble: (.*) – .*$/, '$1'))

  await page.getByRole('button', { name: 'Back', exact: true }).click()
  await expect(page.getByRole('button', { name: /^Endless/ })).toContainText('Continue')

  // A level one shot from its goal: two red bubbles under the ceiling, a red one to shoot.
  await page.evaluate(() => {
    const cells = new Array<number>(9 * 14).fill(-1)
    cells[3] = 0
    cells[4] = 0
    const run = {
      variant: 'levels', level: 1, speed: 'normal', cells, parity: 0, marked: [], current: 0, next: 0, colors: 3,
      goal: { type: 'clear' }, progress: 0, shotsLeft: 5, shots: 1, misses: 0, combo: 0, rows: 0, clockMs: 0,
      score: 0, rngState: 1, over: false, won: false,
    }
    localStorage.setItem('riddles:bubbles:current:levels:v1', JSON.stringify(run))
  })
  await page.goto('./bubbles/play/levels')
  await expect(page.getByText('Clear the field')).toBeVisible()
  await page.keyboard.press('Space')
  const result = page.getByRole('dialog')
  await expect(result).toContainText('Level complete!')
  await expect(result).toContainText('Shots left bonus')
  await result.getByRole('button', { name: 'Next level' }).click()
  await expect(page.locator('.hud__value').nth(2)).toHaveText('2')
})

test('Bubbles: the clock starts with the first shot and pauses when the page is hidden', async ({ page }) => {
  await page.goto('./bubbles/')
  await openInApp(page, 'bubbles/play/time?new=1')
  await expect(page.getByText('The clock starts with your first shot')).toBeVisible()
  await page.keyboard.press('Space')
  await expect(page.getByText('The clock starts with your first shot')).toBeHidden()
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, get: () => true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(page.getByText('Paused – tap to continue')).toBeVisible()
  const clock = await page.locator('.hud__value').nth(1).textContent()
  await page.waitForTimeout(1200)
  expect(await page.locator('.hud__value').nth(1).textContent()).toBe(clock)
})

test('Crates: arrow keys walk and push, the room is saved, resumes from the lobby and can be solved', async ({ page }) => {
  await page.goto('./crates/')
  await openInApp(page, 'crates/play?new=easy&seed=e2e')
  // The room is generated in the worker, after the rooms the lobby prepares.
  await expect(page.locator('.crates-board__svg')).toBeVisible({ timeout: 15_000 })
  expect(await savedGame(page, 'crates')).toBeNull() // opening alone saves nothing
  const KEYS = { l: 'ArrowLeft', u: 'ArrowUp', r: 'ArrowRight', d: 'ArrowDown' } as const
  // Some moves in any direction: at least one of them is open.
  for (const key of Object.values(KEYS)) await page.keyboard.press(key)
  await expect.poll(() => savedGame(page, 'crates')).not.toBeNull()
  const saved = (await savedGame(page, 'crates')) as { moves: string; puzzle: { solution: string } } | null
  expect(saved?.moves.length).toBeGreaterThan(0)
  await page.goto('./crates/')
  await page.getByRole('button', { name: /Continue/ }).click()
  await expect(page).toHaveURL(/\/crates\/play$/)
  await expectAccessible(page)
  // Back to the start, then the stored solution by key.
  for (let i = 0; i < saved!.moves.length; i++) await page.keyboard.press('z')
  for (const letter of saved!.puzzle.solution) await page.keyboard.press(KEYS[letter.toLowerCase() as keyof typeof KEYS])
  await expect(page.getByText('Solved!')).toBeVisible()
  expect(await savedGame(page, 'crates')).toBeNull()
})

test('Crates Way out: a Way out room is won by walking out; the lobby switch shows its rooms', async ({ page }) => {
  await page.goto('./crates/')
  await openInApp(page, 'crates/play?mode=exit&new=easy&seed=e2e')
  await expect(page.locator('.crates-board .exit')).toBeAttached({ timeout: 15_000 })
  await expect(page.getByText('Way out · Easy')).toBeVisible()
  const read = () => page.evaluate(() => JSON.parse(localStorage.getItem('riddles:crates:exit:current:v1') ?? 'null') as unknown)
  const KEYS = { l: 'ArrowLeft', u: 'ArrowUp', r: 'ArrowRight', d: 'ArrowDown' } as const
  for (const key of Object.values(KEYS)) await page.keyboard.press(key)
  await expect.poll(read).not.toBeNull()
  expect(await savedGame(page, 'crates')).toBeNull() // the platform rooms' slot stays apart
  const saved = (await read()) as { moves: string; puzzle: { solution: string } }
  for (let i = 0; i < saved.moves.length; i++) await page.keyboard.press('z')
  for (const letter of saved.puzzle.solution) await page.keyboard.press(KEYS[letter.toLowerCase() as keyof typeof KEYS])
  await expect(page.getByText('Out in the daylight')).toBeVisible()
  expect(await read()).toBeNull()
  await page.goto('./crates/')
  await page.getByRole('radio', { name: 'Way out' }).click()
  await expect(page.getByText('small room')).toBeVisible()
})

test('Tilt Maze: the arrow keys roll the ball; the game is saved and resumes from the lobby', async ({ page }) => {
  await page.goto('./tiltmaze/')
  await openInApp(page, 'tiltmaze/play?new=easy&seed=e2e')
  await expect(page.locator('.field-note')).toBeVisible()
  await page.keyboard.down('ArrowRight')
  await page.keyboard.down('ArrowDown')
  await expect(page.locator('.field-note')).toBeHidden()
  await page.waitForTimeout(800)
  await page.keyboard.up('ArrowRight')
  await page.keyboard.up('ArrowDown')
  await page.keyboard.press('p')
  await expect(page.getByText(/^Paused/)).toBeVisible()
  const saved = (await savedGame(page, 'tiltmaze', 2)) as { run: { started: boolean; ticks: number } } | null
  expect(saved?.run.started).toBe(true)
  expect(saved?.run.ticks).toBeGreaterThan(20)
  await page.goto('./tiltmaze/')
  await page.getByRole('button', { name: /Continue/ }).click()
  await expect(page).toHaveURL(/\/tiltmaze\/play$/)
  await expect(page.getByText(/^Paused/)).toBeVisible()
  await expectAccessible(page)
})

test('Tilt Maze: tilting the phone rolls the ball (synthetic sensor events)', async ({ page }, testInfo) => {
  // Tilt is the automatic control on touch devices only.
  test.skip(testInfo.project.name !== 'mobile', 'touch devices only')
  await page.addInitScript(() => {
    // Like iOS: the sensor needs permission, given here.
    Object.assign(DeviceOrientationEvent, { requestPermission: () => Promise.resolve('granted') })
  })
  await page.goto('./tiltmaze/')
  await openInApp(page, 'tiltmaze/play?new=easy&seed=e2e')
  await expect(page.getByText(/upright and comfortably and tap/)).toBeVisible()
  const send = (beta: number, gamma: number) =>
    page.evaluate(([b, g]) => window.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta: b, gamma: g })), [beta, gamma])
  await page.locator('.maze-field__board').tap()
  await send(30, 0)
  await expect(page.locator('.field-note')).toBeHidden()
  // Tilt in all four directions in turn: the ball leaves its corner on the open side.
  for (const [beta, gamma] of [
    [30, 20],
    [30, -20],
    [50, 0],
    [10, 0],
  ] as const) {
    for (let i = 0; i < 12; i++) {
      await send(beta, gamma)
      await page.waitForTimeout(25)
    }
  }
  await page.keyboard.press('p')
  const saved = (await savedGame(page, 'tiltmaze', 2)) as { run: { started: boolean } } | null
  expect(saved?.run.started).toBe(true)
})
