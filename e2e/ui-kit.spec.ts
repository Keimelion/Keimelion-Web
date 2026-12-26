import type { Page } from '@playwright/test'
import { COLOR_SCHEMES } from './support/displays'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const NOTIFICATIONS = [
  { trigger: 'Notification', message: 'Item reserved' },
  { trigger: 'Error notification', message: 'This gift was just reserved by someone else' },
  { trigger: 'Warning notification', message: 'The price went up since you added it' },
]

async function openKit(page: Page): Promise<void> {
  await page.goto('/dev/kit')
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('button')).every((button) =>
      Object.keys(button).some((key) => key.startsWith('__reactProps$')),
    ),
  )
}

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`open overlays in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test('the select, the menu and the date picker pass axe', async ({ page }) => {
      await openKit(page)
      const overlays = [
        { trigger: page.getByRole('combobox', { name: 'Language' }), role: 'listbox' },
        { trigger: page.getByRole('button', { name: 'More actions' }), role: 'menu' },
        { trigger: page.getByRole('button', { name: 'Event date', exact: true }), role: 'dialog' },
      ] as const

      for (const { trigger, role } of overlays) {
        await trigger.click()
        await expect(page.getByRole(role)).toBeVisible()
        await expectNoAccessibilityViolations(page, `[role="${role}"]`)
        await page.keyboard.press('Escape')
        await expect(page.getByRole(role)).toBeHidden()
      }
    })

    test('the notifications pass axe', async ({ page }) => {
      await openKit(page)

      for (const { trigger, message } of NOTIFICATIONS) {
        await page.getByRole('button', { name: trigger, exact: true }).click()
        await expect(page.locator('[data-sonner-toast]', { hasText: message })).toHaveCSS(
          'opacity',
          '1',
        )
        await expectNoAccessibilityViolations(page, '[data-sonner-toast][data-front="true"]')
      }
    })
  })
}
