import type { Page } from '@playwright/test'
import { expect, waitForCssTransitionsToSettle } from './test'

const MIN_TOUCH_TARGET_PX = 44
const SETTLE_MS = 1000
const STILLNESS_WINDOW_MS = 1500
const INTERACTIVE_SELECTOR = [
  'a[href]',
  'button',
  'input:not([type="hidden"])',
  'select',
  'textarea',
  'summary',
  '[role="button"]',
  '[role="link"]',
  '[role="radio"]',
  '[role="checkbox"]',
  '[role="switch"]',
  '[role="tab"]',
  '[role="menuitem"]',
].join(', ')

interface ControlSize {
  control: string
  width: number
  height: number
}

export async function expectTouchTargetsOfAtLeast44Px(page: Page): Promise<void> {
  const tooSmall = await page.evaluate(listControlsUnderMinimum, {
    selector: INTERACTIVE_SELECTOR,
    minimumPx: MIN_TOUCH_TARGET_PX,
  })
  expect(tooSmall, 'Controls with a hit area under 44 × 44 px').toEqual([])
}

export async function expectFocusRingOnFocusedElement(page: Page): Promise<string> {
  await waitForCssTransitionsToSettle(page)
  const focus = await page.evaluate(describeFocusRing)
  expect(focus.hasRing, `Focus ring (focus token) on ${focus.control}`).toBe(true)
  return focus.control
}

export async function expectNoInfiniteAnimation(page: Page): Promise<void> {
  const loops = await page.evaluate(() =>
    document
      .getAnimations()
      .filter((animation) => animation.effect?.getComputedTiming().iterations === Infinity)
      .map((animation) => animation.id || animation.constructor.name),
  )
  expect(loops, 'Animations that loop forever').toEqual([])
}

export async function expectNothingMoves(page: Page): Promise<void> {
  const mutations = await page.evaluate(countStyleMutations, {
    settleMs: SETTLE_MS,
    windowMs: STILLNESS_WINDOW_MS,
  })
  expect(mutations, 'Elements still animating after the page settled').toEqual([])
}

function listControlsUnderMinimum({
  selector,
  minimumPx,
}: {
  selector: string
  minimumPx: number
}): ControlSize[] {
  function hitSize(element: HTMLElement, side: 'width' | 'height'): number {
    const pseudoSizes = (['::before', '::after'] as const).map((pseudo) => {
      const style = getComputedStyle(element, pseudo)
      const isHitArea = style.content !== 'none' && style.position === 'absolute'
      return isHitArea ? Number.parseFloat(style[side]) || 0 : 0
    })
    return Math.max(element.getBoundingClientRect()[side], ...pseudoSizes)
  }

  function isRendered(element: HTMLElement): boolean {
    const rect = element.getBoundingClientRect()
    return (
      rect.width > 0 &&
      rect.height > 0 &&
      getComputedStyle(element).visibility !== 'hidden' &&
      element.closest('[aria-hidden="true"], [inert]') === null
    )
  }

  function isLinkInRunningText(element: HTMLElement): boolean {
    const parentText = element.parentElement?.textContent.trim() ?? ''
    const ownText = element.textContent.trim()
    return element.tagName === 'A' && parentText.length > ownText.length
  }

  return Array.from(document.querySelectorAll<HTMLElement>(selector))
    .filter((element) => isRendered(element) && !isLinkInRunningText(element))
    .map((element) => ({
      control: element.getAttribute('aria-label') ?? element.textContent.trim(),
      width: Math.round(hitSize(element, 'width')),
      height: Math.round(hitSize(element, 'height')),
    }))
    .filter(({ width, height }) => width < minimumPx || height < minimumPx)
}

function describeFocusRing(): { control: string; hasRing: boolean } {
  const element = document.activeElement
  if (!(element instanceof HTMLElement)) return { control: 'nothing', hasRing: false }

  function resolveColor(color: string): string {
    const probe = document.createElement('span')
    probe.style.color = color
    document.body.append(probe)
    const resolved = getComputedStyle(probe).color
    probe.remove()
    return resolved
  }

  const focusRgb = resolveColor('var(--focus)').replace(/^rgb\(|\)$/g, '')
  const fieldHalo = resolveColor('color-mix(in srgb, var(--focus) 18%, transparent)')

  const hasRing = ([null, '::before', '::after'] as const).some((pseudo) => {
    const style = getComputedStyle(element, pseudo)
    const hasOutline =
      style.outlineStyle !== 'none' &&
      Number.parseFloat(style.outlineWidth) > 0 &&
      style.outlineColor.includes(focusRgb)
    return hasOutline || style.boxShadow.includes(focusRgb) || style.boxShadow.includes(fieldHalo)
  })
  const name = element.getAttribute('aria-label') ?? element.textContent.trim().slice(0, 40)
  return { control: `${element.tagName.toLowerCase()} "${name}"`, hasRing }
}

async function countStyleMutations({
  settleMs,
  windowMs,
}: {
  settleMs: number
  windowMs: number
}): Promise<string[]> {
  await new Promise((resolve) => {
    setTimeout(resolve, settleMs)
  })
  const mutated = new Set<string>()
  const observer = new MutationObserver((records) => {
    records.forEach((record) => {
      const target = record.target as Element
      mutated.add(`${target.tagName.toLowerCase()}.${target.getAttribute('class') ?? ''}`)
    })
  })
  observer.observe(document.body, {
    subtree: true,
    attributes: true,
    attributeFilter: ['style', 'transform'],
  })
  await new Promise((resolve) => {
    setTimeout(resolve, windowMs)
  })
  observer.disconnect()
  return Array.from(mutated)
}
