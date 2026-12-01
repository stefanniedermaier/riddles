import type { Page } from '@playwright/test'

/**
 * Navigates within the running app (like a tap on an in-app link), so that `?new=` starts a
 * new game: the router sees a history navigation from the current page, not a page load.
 * `path` is relative to the app's base (`/riddles/`).
 */
export async function openInApp(page: Page, path: string): Promise<void> {
  // The app must be running (its router listens for history navigation).
  await page.locator('main').first().waitFor()
  const url = new URL(path, new URL('/riddles/', page.url()))
  await page.evaluate(
    ({ href, current }) => {
      const previous = (history.state ?? {}) as { position?: number }
      const state = { ...previous, back: location.pathname, current, forward: null, replaced: false, position: (previous.position ?? 0) + 1 }
      history.pushState(state, '', href)
      window.dispatchEvent(new PopStateEvent('popstate', { state }))
    },
    { href: url.href, current: `/${path}` },
  )
}
