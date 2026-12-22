import type { Page } from '@playwright/test'
import { expect, expectNoAccessibilityViolations, test } from './support/test'

const KIT_PATH = '/dev/kit'
const DIALOG_SELECTOR = '[role="dialog"]'
const CONFIRM_DIALOG_SELECTOR = '[role="alertdialog"]'
const NOTIFICATION_SELECTOR = '[data-sonner-toast]'
const SELECT_SELECTOR = '[role="combobox"]'

const COLOURED_NOTIFICATIONS = [
  {
    trigger: 'Error notification',
    message: 'This gift was just reserved by someone else',
    token: '--danger',
  },
  {
    trigger: 'Warning notification',
    message: 'The price went up since you added it',
    token: '--warning',
  },
]

async function tokenColour(page: Page, token: string): Promise<string> {
  return page.evaluate((name) => {
    const probe = document.createElement('span')
    probe.style.backgroundColor = `var(${name})`
    document.body.append(probe)
    const colour = getComputedStyle(probe).backgroundColor
    probe.remove()
    return colour
  }, token)
}

async function openKit(page: Page): Promise<void> {
  await page.goto(KIT_PATH)
  await page.waitForFunction(() =>
    Array.from(document.querySelectorAll('button')).every((button) =>
      Object.keys(button).some((key) => key.startsWith('__reactProps$')),
    ),
  )
}

const COLOR_SCHEMES = ['light', 'dark'] as const

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`UI kit overlays in the ${colorScheme} theme`, () => {
    test.use({ colorScheme })

    test('the dialog opens, passes axe and closes with Escape', async ({ page }) => {
      await openKit(page)
      await page.getByRole('button', { name: 'Dialog', exact: true }).click()

      await expect(page.getByRole('dialog', { name: 'Cancel this reservation?' })).toBeVisible()
      await expectNoAccessibilityViolations(page, DIALOG_SELECTOR)
      await page.keyboard.press('Escape')
      await expect(page.getByRole('dialog')).toBeHidden()
    })

    test('the responsive dialog and the confirm dialog pass axe', async ({ page }) => {
      await openKit(page)
      await page.getByRole('button', { name: 'Responsive dialog', exact: true }).click()
      await expect(page.getByRole('dialog', { name: 'Invite an editor' })).toBeVisible()
      await expectNoAccessibilityViolations(page, DIALOG_SELECTOR)
      await page.keyboard.press('Escape')

      await page.getByRole('button', { name: 'Confirm dialog' }).click()
      const confirm = page.getByRole('alertdialog', { name: /Delete/ })
      await expect(confirm).toBeVisible()
      await expectNoAccessibilityViolations(page, CONFIRM_DIALOG_SELECTOR)
      await confirm.getByRole('button', { name: 'Delete the list' }).click()
      await expect(confirm).toBeHidden()
    })

    test('the bottom sheet rises, passes axe and closes from its action', async ({ page }) => {
      await openKit(page)
      await page.getByRole('button', { name: 'Bottom sheet' }).click()

      const sheet = page.getByRole('dialog', { name: 'Bottom sheet' })
      await expect(sheet).toBeVisible()
      await expectNoAccessibilityViolations(page, DIALOG_SELECTOR)
      await sheet.getByRole('button', { name: 'Got it' }).click()
      await expect(sheet).toBeHidden()
    })

    test('the date picker opens, passes axe, picks a day and clears it', async ({ page }) => {
      await openKit(page)
      const trigger = page.getByRole('button', { name: 'Event date', exact: true })
      const calendar = page.getByRole('dialog', { name: 'Event date' })
      await expect(async () => {
        await trigger.click()
        await expect(calendar).toBeVisible({ timeout: 1000 })
      }).toPass()
      await expectNoAccessibilityViolations(page, DIALOG_SELECTOR)
      await page.keyboard.press('ArrowRight')
      await page.keyboard.press('Enter')
      await expect(page.getByRole('dialog')).toBeHidden()
      await page.getByRole('button', { name: 'Clear the date' }).click()
      await expect(trigger).toHaveText('No date, no countdown')
    })

    for (const { trigger, message, token } of COLOURED_NOTIFICATIONS) {
      test(`the ${trigger.toLowerCase()} stands out and passes axe`, async ({ page }) => {
        await openKit(page)
        await page.getByRole('button', { name: trigger, exact: true }).click()

        const toast = page.locator('[data-sonner-toast]', { hasText: message })
        await expect(toast).toHaveCSS('opacity', '1')
        await expect(toast.locator('[data-icon]')).toHaveCSS(
          'color',
          await tokenColour(page, token),
        )
        await expectNoAccessibilityViolations(page, NOTIFICATION_SELECTOR)
      })
    }

    test('the select opens, passes axe and picks an option', async ({ page }) => {
      await openKit(page)
      const trigger = page.getByRole('combobox', { name: 'Language' })
      const options = page.getByRole('listbox')
      await expect(async () => {
        await trigger.click()
        await expect(options).toBeVisible({ timeout: 1000 })
      }).toPass()

      await expectNoAccessibilityViolations(page, '[role="listbox"]')
      await page.getByRole('option', { name: 'Français' }).click()
      await expect(trigger).toHaveText('Français')
      await expectNoAccessibilityViolations(page, SELECT_SELECTOR)
    })

    test('the more menu opens, passes axe and runs an item', async ({ page }) => {
      await openKit(page)
      const trigger = page.getByRole('button', { name: 'More actions' })
      const menu = page.getByRole('menu')
      await expect(async () => {
        await trigger.click()
        await expect(menu).toBeVisible({ timeout: 1000 })
      }).toPass()

      await expectNoAccessibilityViolations(page, '[role="menu"]')
      await page.getByRole('menuitem', { name: 'Send feedback' }).click()
      await expect(menu).toBeHidden()
    })

    test('removing a gift says so, without any button but Close', async ({ page }) => {
      await openKit(page)
      const gifts = page.getByRole('list', { name: 'Gifts' })
      await expect(gifts.getByRole('listitem')).toHaveCount(3)

      await page.getByRole('button', { name: 'Remove Cast-iron casserole' }).click()
      await expect(gifts.getByRole('listitem')).toHaveCount(2)

      const notification = page.locator('[data-sonner-toast]', {
        hasText: 'Cast-iron casserole removed',
      })
      await expect(notification).toBeVisible()
      await expect(notification.getByRole('button')).toHaveCount(1)
    })

    test('the copy field copies and says so', async ({ page, context }) => {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])
      await openKit(page)
      const copyField = page.getByRole('figure', { name: 'Copy field', exact: true })
      await copyField.getByRole('button', { name: 'Copy', exact: true }).click()

      await expect(copyField.getByRole('button', { name: 'Copied' })).toBeVisible()
      await expect(
        copyField.getByRole('status').filter({ hasText: 'Copied to the clipboard' }),
      ).toBeAttached()
      await expectNoAccessibilityViolations(page)

      const shortLinkField = page.getByRole('figure', {
        name: 'Copy field, short link, asks first',
      })
      await expect(shortLinkField.getByRole('textbox')).toHaveValue(
        'keimelion.example/l/lea-axel-2027',
      )
      await shortLinkField.getByRole('button', { name: 'Copy', exact: true }).click()
      await expect(shortLinkField.getByRole('button', { name: 'Copied' })).toBeVisible()
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
        'https://keimelion.example/l/lea-axel-2027',
      )
    })

    test('the popover and the notification pass axe', async ({ page }) => {
      await openKit(page)
      await page.getByRole('button', { name: 'Popover' }).click()
      await expect(
        page.getByText('Only you and the list team can see who reserved what.'),
      ).toBeVisible()
      await page.keyboard.press('Escape')
      await page.getByRole('button', { name: 'Notification', exact: true }).click()

      await expect(page.getByText('Item reserved')).toBeVisible()
      await expect(page.locator('[data-sonner-toast]')).toHaveCSS('opacity', '1')
      await expectNoAccessibilityViolations(page, NOTIFICATION_SELECTOR)
    })
  })
}

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('wrap and unwrap jump to their end state at once', async ({ page }) => {
    await openKit(page)

    await expect(page.getByText('Finished once')).toHaveCount(2)
    await page.getByRole('button', { name: 'Replay the Wrap · reserving animation' }).click()
    await expect(page.getByText('Finished once')).toHaveCount(1)
  })
})

for (const width of [390, 1440]) {
  test(`inline controls hug their content at ${String(width)} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    await openKit(page)

    const stretchedControls = await page.evaluate(findStretchedInlineControls)

    expect(stretchedControls).toEqual([])
  })
}

function findStretchedInlineControls(): string[] {
  const roots = [
    ...Array.from(
      document.querySelectorAll('input[type="number"]'),
      (input) => input.parentElement,
    ),
    ...Array.from(document.querySelectorAll('[role="tablist"]')),
  ].filter((root): root is HTMLElement => root instanceof HTMLElement)
  return roots
    .filter((root) => !root.classList.contains('w-full'))
    .filter((root) => {
      const childrenWidth = Array.from(root.children).reduce(
        (total, child) => total + child.getBoundingClientRect().width,
        0,
      )
      const style = getComputedStyle(root)
      const chrome = parseFloat(style.paddingLeft) + parseFloat(style.paddingRight)
      return root.getBoundingClientRect().width > childrenWidth + chrome + 2
    })
    .map((root) => root.outerHTML.slice(0, 100))
}

test.describe('on a phone', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('every interactive element offers at least a 44 × 44 px touch target', async ({ page }) => {
    await openKit(page)

    const undersizedTargets = await page.evaluate(findUndersizedTouchTargets, MIN_TOUCH_TARGET_PX)

    expect(undersizedTargets).toEqual([])
  })
})

const MIN_TOUCH_TARGET_PX = 44

function findUndersizedTouchTargets(minimumSize: number): string[] {
  const selector = 'a[href], button, input, textarea, [role="radio"], [role="switch"], [role="tab"]'
  return Array.from(document.querySelectorAll<HTMLElement>(selector))
    .filter(
      (element) =>
        element.getClientRects().length > 0 &&
        element.closest('.sr-only') === null &&
        element.getAttribute('aria-hidden') !== 'true',
    )
    .filter((element) => {
      const box = element.getBoundingClientRect()
      const extensions = ['::before', '::after']
        .map((pseudoElement) => getComputedStyle(element, pseudoElement))
        .filter(({ content, position }) => content !== 'none' && position === 'absolute')
      const width = Math.max(
        box.width,
        ...extensions.map((extension) => parseFloat(extension.width)),
      )
      const height = Math.max(
        box.height,
        ...extensions.map((extension) => parseFloat(extension.height)),
      )
      return Math.round(width) < minimumSize || Math.round(height) < minimumSize
    })
    .map((element) => element.outerHTML.slice(0, 120))
}
