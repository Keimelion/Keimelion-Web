import type { Page } from '@playwright/test'
import { COLOR_SCHEMES } from './support/displays'
import { expect, test } from './support/test'

const SESSION_COOKIE_NAME = 'keimelion_web_session'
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
const GRADIENT_ID_BY_OCCASION = {
  light: { Wedding: 'm-g', Birth: 'b-g', 'First apartment': 'd-g', Birthday: 'a1-g', Other: 'o-g' },
  dark: {
    Wedding: 'mn-g',
    Birth: 'bn-g',
    'First apartment': 'dn-g',
    Birthday: 'an-g',
    Other: 'on-g',
  },
} as const
const OCCASIONS = ['Wedding', 'Birth', 'First apartment', 'Birthday', 'Other'] as const
const SEASONS = ['winter', 'spring', 'summer', 'autumn'] as const
const WIDTHS = [360, 390, 761, 820, 1024, 1081, 1300, 1440, 1920]
const CONTRAST_WIDTHS = [390, 1440]
const VIEWPORT_HEIGHT = 900
const HEADER_CAPTURE_HEIGHT = 300
const TEXT_CONTRAST = 4.5
const LARGE_TEXT_CONTRAST = 3
const TITLE_SELECTOR = 'main h1'
const GREETING_SELECTOR = 'main header p'
const TOP_BAR_LINK_SELECTOR = '[data-site-header] a:not([href="/profile"])'
const HEADER_TEXT_SELECTOR = [TITLE_SELECTOR, GREETING_SELECTOR, TOP_BAR_LINK_SELECTOR].join(', ')
const MAIN_ELEMENTS_SELECTOR = ['.h', '.mn > *', '.md > g', '.lt > g', '.xt > g', '.sw > circle']
  .map((selector) => `.season-landscape ${selector}`)
  .join(', ')

interface TextContrast {
  text: string
  isTitle: boolean
  ratio: number
}

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: SESSION_COOKIE_NAME, value: 'user', url: baseURL ?? '' }])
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

        await expectNothingBehindTitle(page)
        await expectNoOverflow(page)
        await expectHeaderContrast(page, CONTRAST_WIDTHS)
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
        await expectNoOverflow(page)
        await expectHeaderContrast(page, WIDTHS)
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

async function expectNothingBehindTitle(page: Page): Promise<void> {
  for (const width of WIDTHS) {
    await resizeTo(page, width)
    expect(await findElementsBehindTitle(page), `${String(width)} px`).toEqual([])
  }
}

async function expectNoOverflow(page: Page): Promise<void> {
  for (const width of WIDTHS) {
    await resizeTo(page, width)
    expect(await overflowsSideways(page), `${String(width)} px`).toBe(false)
  }
}

async function expectHeaderContrast(page: Page, widths: readonly number[]): Promise<void> {
  await page.addStyleTag({ content: '* { transition: none !important; }' })
  for (const width of widths) {
    await resizeTo(page, width)
    const contrasts = await measureHeaderContrasts(page, width)
    expect(contrasts.length).toBeGreaterThan(2)
    contrasts.forEach(({ text, isTitle, ratio }) => {
      expect
        .soft(ratio, `${text} at ${String(width)} px`)
        .toBeGreaterThanOrEqual(isTitle ? LARGE_TEXT_CONTRAST : TEXT_CONTRAST)
    })
  }
}

async function resizeTo(page: Page, width: number): Promise<void> {
  await page.setViewportSize({ width, height: VIEWPORT_HEIGHT })
  await page.waitForFunction(
    (expectedWidth) =>
      new Promise<boolean>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            resolve(window.innerWidth === expectedWidth)
          })
        })
      }),
    width,
  )
}

function overflowsSideways(page: Page): Promise<boolean> {
  return page.evaluate(() => {
    const { scrollWidth, clientWidth } = document.documentElement
    return scrollWidth > clientWidth
  })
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

async function measureHeaderContrasts(page: Page, width: number): Promise<TextContrast[]> {
  const texts = await page.evaluate(
    ([textSelector, titleSelector]) =>
      [...document.querySelectorAll<HTMLElement>(textSelector)]
        .filter((element) => element.checkVisibility())
        .map((element) => {
          const { x, y, width: boxWidth, height } = element.getBoundingClientRect()
          return {
            text: element.innerText,
            isTitle: element.matches(titleSelector),
            color: getComputedStyle(element.querySelector('svg') ?? element).color,
            box: { x, y, width: boxWidth, height },
          }
        }),
    [HEADER_TEXT_SELECTOR, TITLE_SELECTOR] as const,
  )
  const hiddenText = await page.addStyleTag({
    content: `:is(${HEADER_TEXT_SELECTOR}), :is(${HEADER_TEXT_SELECTOR}) * { visibility: hidden !important; }`,
  })
  const screenshot = await page.screenshot({
    clip: { x: 0, y: 0, width, height: HEADER_CAPTURE_HEIGHT },
  })
  await hiddenText.evaluate((style) => {
    style.parentNode?.removeChild(style)
  })
  return page.evaluate(
    async ({ image, measuredTexts }) => {
      const IGNORED_SPECKS_SHARE = 0.01
      const bytes = Uint8Array.from(atob(image), (character) => character.charCodeAt(0))
      const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
      const context = new OffscreenCanvas(bitmap.width, bitmap.height).getContext('2d')
      const swatch = new OffscreenCanvas(1, 1).getContext('2d')
      if (context === null || swatch === null) throw new Error('No 2D canvas')
      context.drawImage(bitmap, 0, 0)

      const linearize = (value: number): number => {
        const channel = value / 255
        return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
      }
      const readLuminances = (pixels: Uint8ClampedArray): number[] =>
        Array.from({ length: pixels.length / 4 }, (_, pixel) => {
          const [red = 0, green = 0, blue = 0] = pixels.slice(pixel * 4, pixel * 4 + 3)
          return 0.2126 * linearize(red) + 0.7152 * linearize(green) + 0.0722 * linearize(blue)
        })

      return measuredTexts.map(({ text, isTitle, color, box }) => {
        swatch.fillStyle = color
        swatch.fillRect(0, 0, 1, 1)
        const [textLuminance = 0] = readLuminances(swatch.getImageData(0, 0, 1, 1).data)
        const background = context.getImageData(box.x, box.y, box.width, box.height).data
        const ratios = readLuminances(background)
          .map(
            (luminance) =>
              (Math.max(luminance, textLuminance) + 0.05) /
              (Math.min(luminance, textLuminance) + 0.05),
          )
          .sort((left, right) => left - right)
        return {
          text,
          isTitle,
          ratio: ratios[Math.floor(ratios.length * IGNORED_SPECKS_SHARE)] ?? 0,
        }
      })
    },
    { image: screenshot.toString('base64'), measuredTexts: texts },
  )
}
