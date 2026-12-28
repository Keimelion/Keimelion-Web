import type { Page } from '@playwright/test'
import { expect } from './test'

export const GRADIENT_ID_BY_OCCASION = {
  light: { Wedding: 'm-g', Birth: 'b-g', 'First apartment': 'd-g', Birthday: 'a1-g', Other: 'o-g' },
  dark: {
    Wedding: 'mn-g',
    Birth: 'bn-g',
    'First apartment': 'dn-g',
    Birthday: 'an-g',
    Other: 'on-g',
  },
} as const
export const OCCASIONS = ['Wedding', 'Birth', 'First apartment', 'Birthday', 'Other'] as const
export const TOP_BAR_LINK_SELECTOR = '[data-site-header] a:not([href="/profile"])'
const VIEWPORT_HEIGHT = 900
const TEXT_CONTRAST = 4.5
const LARGE_TEXT_CONTRAST = 3

interface HeaderTexts {
  large: string
  small: string
}

interface TextContrast {
  text: string
  isLarge: boolean
  ratio: number
}

export async function expectNoOverflow(page: Page, widths: readonly number[]): Promise<void> {
  for (const width of widths) {
    await resizeTo(page, width)
    expect(await overflowsSideways(page), `${String(width)} px`).toBe(false)
  }
}

export async function expectHeaderContrast(
  page: Page,
  texts: HeaderTexts,
  widths: readonly number[],
): Promise<void> {
  await page.addStyleTag({ content: '* { transition: none !important; }' })
  for (const width of widths) {
    await resizeTo(page, width)
    const contrasts = await measureHeaderContrasts(page, texts)
    expect(contrasts.length).toBeGreaterThan(2)
    contrasts.forEach(({ text, isLarge, ratio }) => {
      expect
        .soft(ratio, `${text} at ${String(width)} px`)
        .toBeGreaterThanOrEqual(isLarge ? LARGE_TEXT_CONTRAST : TEXT_CONTRAST)
    })
  }
}

export async function resizeTo(page: Page, width: number): Promise<void> {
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

async function measureHeaderContrasts(
  page: Page,
  { large, small }: HeaderTexts,
): Promise<TextContrast[]> {
  const textSelector = `${large}, ${small}`
  const texts = await page.evaluate(
    ([allTexts, largeSelector]) =>
      [...document.querySelectorAll<HTMLElement>(allTexts)]
        .filter((element) => element.checkVisibility())
        .map((element) => {
          const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
          const rects: DOMRect[] = []
          while (walker.nextNode() !== null) {
            const range = document.createRange()
            range.selectNodeContents(walker.currentNode)
            rects.push(...range.getClientRects())
          }
          const x = Math.min(...rects.map(({ left }) => left))
          const y = Math.min(...rects.map(({ top }) => top))
          const boxWidth = Math.max(...rects.map(({ right }) => right)) - x
          const height = Math.max(...rects.map(({ bottom }) => bottom)) - y
          return {
            text: element.innerText,
            isLarge: element.matches(largeSelector),
            color: getComputedStyle(element.querySelector('svg') ?? element).color,
            box: { x, y, width: boxWidth, height },
          }
        }),
    [textSelector, large] as const,
  )
  const hiddenText = await page.addStyleTag({
    content: `:is(${textSelector}), :is(${textSelector}) * { visibility: hidden !important; }`,
  })
  const screenshot = await page.screenshot({})
  await hiddenText.evaluate((style) => {
    style.parentNode?.removeChild(style)
  })
  return page.evaluate(
    async ({ image, measuredTexts }) => {
      const IGNORED_SPECKS_SHARE = 0.03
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

      return measuredTexts.map(({ text, isLarge, color, box }) => {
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
          isLarge,
          ratio: ratios[Math.floor(ratios.length * IGNORED_SPECKS_SHARE)] ?? 0,
        }
      })
    },
    { image: screenshot.toString('base64'), measuredTexts: texts },
  )
}
