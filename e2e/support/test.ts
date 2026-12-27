import AxeBuilder from '@axe-core/playwright'
import { test as base, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { mockApi } from './mock-api'
import type { MockApi } from './mock-api'

interface SmokeFixtures {
  api: MockApi
  consoleErrors: string[]
}

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

export const test = base.extend<SmokeFixtures>({
  api: [
    async ({ page }, use): Promise<void> => {
      const api = await mockApi(page)
      await use(api)
      expect(api.unhandledRequests, 'API calls without an e2e mock').toEqual([])
    },
    { auto: true },
  ],
  consoleErrors: [
    async ({ page }, use): Promise<void> => {
      const consoleErrors: string[] = []
      page.on('pageerror', (error) => consoleErrors.push(error.message))
      page.on('console', (message) => {
        if (message.type() === 'error') consoleErrors.push(message.text())
      })
      await use(consoleErrors)
      expect(consoleErrors, 'Browser errors (hydration mismatches included)').toEqual([])
    },
    { auto: true },
  ],
})

export { expect }

export function acknowledgeConsoleErrors(
  consoleErrors: string[],
  expectedErrors: readonly string[],
): void {
  expect(consoleErrors, 'Expected browser errors').toEqual(expectedErrors)
  consoleErrors.splice(0)
}

const LONGEST_ENTRANCE_MS = 1000
const LOOPING_ILLUSTRATION_SELECTOR = '[data-looping-illustration]'

export async function expectNoAccessibilityViolations(
  page: Page,
  includedSelector: string | null = null,
): Promise<void> {
  await waitForCssAnimationsToSettle(page)
  const builder = new AxeBuilder({ page })
    .withTags(WCAG_TAGS)
    .exclude(LOOPING_ILLUSTRATION_SELECTOR)
  const results = await (
    includedSelector === null ? builder : builder.include(includedSelector)
  ).analyze()
  expect(results.violations).toEqual([])
}

export async function waitForCssAnimationsToSettle(page: Page): Promise<void> {
  await page.waitForFunction(
    (longestEntranceMs) =>
      document.getAnimations().every((animation) => {
        if (animation.playState !== 'running') return true
        if (animation instanceof CSSTransition) return false
        if (!(animation instanceof CSSAnimation)) return true
        return Number(animation.effect?.getComputedTiming().endTime) > longestEntranceMs
      }),
    LONGEST_ENTRANCE_MS,
  )
}
