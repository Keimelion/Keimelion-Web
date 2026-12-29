import type { Locator } from '@playwright/test'
import { expect } from './test'

const CORNER_INSET_PX = 14

export async function expectWholeCardOpens(card: Locator, href: string): Promise<void> {
  await card.scrollIntoViewIfNeeded()
  const hrefs = await card.evaluate((element, inset) => {
    const { left, right, top, bottom } = element.getBoundingClientRect()
    return [
      [left + inset, top + inset],
      [right - inset, top + inset],
      [left + inset, bottom - inset],
      [(left + right) / 2, (top + bottom) / 2],
    ].map(([x = 0, y = 0]) => document.elementFromPoint(x, y)?.closest('a')?.getAttribute('href'))
  }, CORNER_INSET_PX)
  expect(hrefs).toEqual(hrefs.map(() => href))
}
