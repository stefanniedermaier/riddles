import { expect, expectAccessible, test } from './fixtures'

test('a first game offers the tutorial once; the tutorial plays on the real board', async ({ page }) => {
  await page.goto('./arrows/')
  await page.getByRole('button', { name: /Easy/ }).click()

  // The offer before the first game.
  const offer = page.getByRole('dialog', { name: 'New to Arrows?' })
  await expect(offer).toBeVisible()
  await expectAccessible(page)
  await offer.getByRole('button', { name: 'Tutorial', exact: true }).click()

  // The tutorial: the coach with the first step, Next by keyboard.
  await expect(page).toHaveURL(/\/arrows\/tutorial$/)
  await expect(offer).toBeHidden()
  const coach = page.getByRole('status').filter({ hasText: 'Step 1 of' })
  await expect(coach).toBeVisible()
  await expect(coach).toContainText('Every arrow slides out of the board')
  await expectAccessible(page)
  await page.getByRole('button', { name: 'Next' }).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('status')).toContainText('Step 2 of')
  expect(await page.evaluate(() => localStorage.getItem('riddles:arrows:current:v1'))).toBeNull()

  // Skip leads back to the lobby; the next game starts without the offer.
  await page.getByRole('button', { name: 'Skip tutorial' }).click()
  await expect(page).toHaveURL(/\/arrows\/?$/)
  await page.getByRole('button', { name: /Easy/ }).click()
  await expect(page.locator('.arrows-board')).toBeVisible()
  await expect(page.getByRole('dialog', { name: 'New to Arrows?' })).toBeHidden()
})
