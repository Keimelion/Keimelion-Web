import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { renderWithIntl } from '@/test/test-utils'
import { MainObjects, OpenGiftArt, SmallObjects, TallObjects } from '.'
import type { GiftContents, GiftObjectName } from '.'
import { HEART_PATH } from './effects/glyph-paths'

const CONTENTS: GiftContents = {
  tall: [TallObjects.LAMP, TallObjects.PINWHEEL],
  main: [MainObjects.RABBIT],
  small: [SmallObjects.PLANT, SmallObjects.LETTER],
}
const ALL_BUT_LAST: readonly GiftObjectName[] = [
  TallObjects.LAMP,
  TallObjects.PINWHEEL,
  MainObjects.RABBIT,
  SmallObjects.PLANT,
]
const LONG_WAIT_MS = 10_000

function tapObject(name: GiftObjectName): void {
  const giftObject = document.querySelector(`[data-gift-object="${name}"]`)
  if (giftObject === null) throw new Error(`${name} is not in the gift`)
  fireEvent.click(giftObject)
}

function wait(milliseconds: number): void {
  act(() => {
    vi.advanceTimersByTime(milliseconds)
  })
}

describe('OpenGiftArt', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('keeps the same gift until every object has been tapped', () => {
    renderWithIntl(<OpenGiftArt className="w-full" contents={CONTENTS} />)

    ALL_BUT_LAST.forEach(tapObject)
    tapObject(TallObjects.LAMP)
    wait(LONG_WAIT_MS)

    expect(screen.queryByTestId('confetti')).not.toBeInTheDocument()
  })

  it('does not wait for the coffee, nor count it', () => {
    renderWithIntl(<OpenGiftArt className="w-full" contents={CONTENTS} />)

    const coffee = document.querySelector('[data-gift-object="coffee"]')
    if (coffee === null) throw new Error('there is no coffee')
    ALL_BUT_LAST.forEach(tapObject)
    fireEvent.click(coffee)
    wait(LONG_WAIT_MS)
    expect(screen.queryByTestId('confetti')).not.toBeInTheDocument()

    tapObject(SmallObjects.LETTER)
    wait(700)
    expect(screen.getByTestId('confetti')).toBeInTheDocument()
  })

  it('celebrates right after the last object is tapped, then brings a new gift', () => {
    renderWithIntl(<OpenGiftArt className="w-full" contents={CONTENTS} />)
    const firstLetter = document.querySelector('[data-gift-object="letter"]')

    ALL_BUT_LAST.forEach(tapObject)
    tapObject(SmallObjects.LETTER)
    wait(700)
    expect(screen.getByTestId('confetti')).toBeInTheDocument()

    wait(3000)
    expect(firstLetter).not.toBeInTheDocument()
    expect(document.querySelector('[data-gift-object="letter"]')).toBeInTheDocument()
  })

  it('shows the note and the rising heart of the letter above the lamp light', () => {
    renderWithIntl(<OpenGiftArt className="w-full" contents={CONTENTS} />)
    tapObject(TallObjects.LAMP)
    tapObject(SmallObjects.LETTER)

    const lampLight = document.querySelector('radialGradient')
    const note = screen.getAllByText('love you lots').at(-1)
    const heart = [...document.querySelectorAll(`path[d="${HEART_PATH}"]`)].at(-1)
    expect(lampLight?.compareDocumentPosition(note ?? lampLight)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
    expect(lampLight?.compareDocumentPosition(heart ?? lampLight)).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    )
  })
})
