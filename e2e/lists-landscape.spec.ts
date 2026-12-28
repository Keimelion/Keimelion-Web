import type { Locator, Page } from '@playwright/test'
import { COLOR_SCHEMES } from './support/displays'
import {
  expectHeaderContrast,
  expectNoOverflow,
  forEachWidth,
  GRADIENT_ID_BY_OCCASION,
  OCCASIONS,
  TOP_BAR_LINK_SELECTOR,
} from './support/landscape-checks'
import { signIn } from './support/sign-in'
import { expect, test, waitForCssAnimationsToSettle } from './support/test'

const DAY_BY_SEASON = {
  winter: '2027-01-15T12:00:00',
  spring: '2027-04-15T12:00:00',
  summer: '2027-07-15T12:00:00',
  autumn: '2027-10-15T12:00:00',
} as const
const GRADIENT_ID_BY_LANDSCAPE = {
  light: { winter: 'h-g', spring: 'p-gr', summer: 'e-g', autumn: 'a-g' },
  dark: { winter: 'nh-g', spring: 'np-g', summer: 'ne-g', autumn: 'na-g' },
} as const
const SEASONS = ['winter', 'spring', 'summer', 'autumn'] as const
const WIDTHS = [360, 390, 761, 820, 1024, 1081, 1300, 1440, 1920]
const CONTRAST_WIDTHS = [390, 1440]
const TITLE_SELECTOR = 'main h1'
const GREETING_SELECTOR = 'main header p'
const HEADER_TEXTS = {
  large: TITLE_SELECTOR,
  small: `${GREETING_SELECTOR}, ${TOP_BAR_LINK_SELECTOR}`,
}
const MAIN_ELEMENTS_SELECTOR = ['.h', '.mn > *', '.md > g', '.lt > g', '.xt > g', '.sw > circle']
  .map((selector) => `.season-landscape ${selector}`)
  .join(', ')

test.beforeEach(async ({ context, baseURL }) => {
  await signIn(context, baseURL)
})

for (const colorScheme of COLOR_SCHEMES) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme })

    for (const season of SEASONS) {
      test(`the ${season} landscape leaves the header readable at every width`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.clock.setFixedTime(new Date(DAY_BY_SEASON[season]))
        await page.goto('/lists')
        await expect(page.getByText('welcome, Léa!')).toBeVisible()
        await expect(
          page.locator(`#${GRADIENT_ID_BY_LANDSCAPE[colorScheme][season]}`),
        ).toBeAttached()
        await expect(page.locator('.season-landscape .mn').first()).toBeAttached()

        await forEachWidth(page, WIDTHS, async (width) => {
          await expectNoOverflow(page, width)
          await expectNothingBehindTitle(page, width)
          if (CONTRAST_WIDTHS.includes(width)) await expectHeaderContrast(page, HEADER_TEXTS, width)
        })
      })
    }

    for (const occasion of OCCASIONS) {
      test(`the ${occasion} landscape leaves the header readable at every width`, async ({
        page,
      }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.goto('/lists')
        await page.getByRole('button', { name: occasion, exact: true }).click()
        await expect(
          page.locator(`#${GRADIENT_ID_BY_OCCASION[colorScheme][occasion]}`),
        ).toBeAttached()
        await forEachWidth(page, WIDTHS, async (width) => {
          await expectNoOverflow(page, width)
          await expectHeaderContrast(page, HEADER_TEXTS, width)
        })
      })
    }
  })
}

test('the landscape follows the theme without a reload', async ({ page }) => {
  await page.clock.setFixedTime(new Date(DAY_BY_SEASON.winter))
  await page.emulateMedia({ colorScheme: 'light' })
  await page.goto('/lists')
  await expect(page.locator('#h-g')).toBeAttached()

  await page.emulateMedia({ colorScheme: 'dark' })

  await expect(page.locator('#nh-g')).toBeAttached()
  await expect(page.locator('#h-g')).toHaveCount(0)
})

test('the big wheel of the birthday night turns', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' })
  await page.goto('/lists')
  await page.getByRole('button', { name: 'Birthday', exact: true }).click()
  const wheel = page.locator('.season-landscape use[href="#an-r"]')
  await expect(wheel).toBeVisible()
  await waitForCssAnimationsToSettle(page)
  const initialWidth = await measureWidth(wheel)

  await expect.poll(() => measureWidth(wheel)).not.toBe(initialWidth)
})

function measureWidth(locator: Locator): Promise<number> {
  return locator.evaluate((element) => element.getBoundingClientRect().width)
}

async function expectNothingBehindTitle(page: Page, width: number): Promise<void> {
  await expect
    .poll(() => findElementsBehindTitle(page), { message: `${String(width)} px` })
    .toEqual([])
}

function findElementsBehindTitle(page: Page): Promise<string[]> {
  return page.evaluate(
    ([textSelector, elementsSelector]) => {
      const texts = [...document.querySelectorAll(textSelector)].map((element) => {
        const range = document.createRange()
        range.selectNodeContents(element)
        const { left, right, top, bottom, height } = range.getBoundingClientRect()
        const blankShare = element.matches('h1') ? 0.14 : 0
        return {
          left,
          right,
          top: top + height * blankShare,
          bottom: bottom - height * blankShare,
        }
      })
      return [...document.querySelectorAll(elementsSelector)]
        .filter((element) => {
          if (element.getAttribute('fill')?.startsWith('url(') === true) return false
          const box = element.getBoundingClientRect()
          return (
            box.width > 0 &&
            texts.some(
              (text) =>
                box.left < text.right &&
                box.right > text.left &&
                box.top < text.bottom &&
                box.bottom > text.top,
            )
          )
        })
        .map((element) => element.outerHTML.slice(0, 120))
    },
    [`${TITLE_SELECTOR}, ${GREETING_SELECTOR}`, MAIN_ELEMENTS_SELECTOR] as const,
  )
}
