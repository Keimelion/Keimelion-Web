import AxeBuilder from '@axe-core/playwright'
import { test as base, expect } from '@playwright/test'
import type { Page } from '@playwright/test'
import { mockApi } from './mock-api'
import type { MockApi } from './mock-api'

interface SmokeFixtures {
  api: MockApi
  consoleErrors: string[]
}

const APP_SCRIPT_SELECTOR = 'script[src*="/_next/"]'
const CONTROL_SELECTOR = 'a[href], button, input, select, textarea'
const HYDRATED_KEY_PREFIX = '__reactProps$'
const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']

export const test = base.extend<SmokeFixtures>({
  page: async ({ page, javaScriptEnabled }, use): Promise<void> => {
    if (javaScriptEnabled) waitForHydrationOnLoad(page)
    await use(page)
  },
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

function waitForHydrationOnLoad(page: Page): void {
  const goto = page.goto.bind(page)
  const reload = page.reload.bind(page)
  page.goto = async (url, options) => {
    const response = await goto(url, options)
    await waitForHydration(page)
    return response
  }
  page.reload = async (options) => {
    const response = await reload(options)
    await waitForHydration(page)
    return response
  }
}

async function waitForHydration(page: Page): Promise<void> {
  await page.waitForFunction(
    ({ appScriptSelector, controlSelector, hydratedKeyPrefix }) => {
      if (document.querySelector(appScriptSelector) === null) return true
      return [document.body, ...document.querySelectorAll(controlSelector)].every((element) =>
        Object.keys(element).some((key) => key.startsWith(hydratedKeyPrefix)),
      )
    },
    {
      appScriptSelector: APP_SCRIPT_SELECTOR,
      controlSelector: CONTROL_SELECTOR,
      hydratedKeyPrefix: HYDRATED_KEY_PREFIX,
    },
  )
}

const LONGEST_ENTRANCE_MS = 1000
const LOOPING_ILLUSTRATION_SELECTOR = '[data-looping-illustration]'

export async function expectNoAccessibilityViolations(
  page: Page,
  includedSelector: string | null = null,
): Promise<void> {
  await waitForAnimationsToSettle(page)
  const builder = new AxeBuilder({ page })
    .withTags(WCAG_TAGS)
    .exclude(LOOPING_ILLUSTRATION_SELECTOR)
  const results = await (
    includedSelector === null ? builder : builder.include(includedSelector)
  ).analyze()
  expect(results.violations).toEqual([])
}

export async function waitForAnimationsToSettle(page: Page): Promise<void> {
  await page.waitForFunction(
    (longestEntranceMs) =>
      document.getAnimations().every((animation) => {
        if (animation.playState !== 'running') return true
        if (animation instanceof CSSTransition) return false
        return Number(animation.effect?.getComputedTiming().endTime) > longestEntranceMs
      }),
    LONGEST_ENTRANCE_MS,
  )
}
