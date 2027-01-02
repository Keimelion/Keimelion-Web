import { fireEvent, render, screen } from '@testing-library/react'
import { useRef } from 'react'
import { describe, expect, it } from 'vitest'
import { useScrollEdgeFade } from './use-scroll-edge-fade'

const VISIBLE_WIDTH = 300
const OVERFLOWING_WIDTH = 500
const NO_FADE = '0px'
const FULL_FADE = '20px'

function Scroller(): React.JSX.Element {
  const scrollerRef = useRef<HTMLDivElement>(null)
  useScrollEdgeFade(scrollerRef)
  return <div ref={scrollerRef} data-testid="scroller" />
}

function scrollTo(scrollLeft: number, scrollWidth: number): CSSStyleDeclaration {
  render(<Scroller />)
  const scroller = screen.getByTestId('scroller')
  Object.defineProperties(scroller, {
    clientWidth: { value: VISIBLE_WIDTH },
    scrollWidth: { value: scrollWidth },
    scrollLeft: { value: scrollLeft },
  })
  fireEvent.scroll(scroller)
  return scroller.style
}

describe('useScrollEdgeFade', () => {
  it.each([
    { position: 'start', scrollLeft: 0, start: NO_FADE, end: FULL_FADE },
    { position: 'middle', scrollLeft: 100, start: FULL_FADE, end: FULL_FADE },
    { position: 'end', scrollLeft: 200, start: FULL_FADE, end: NO_FADE },
  ])('fades only the edges that hide content at the $position', ({ scrollLeft, start, end }) => {
    const style = scrollTo(scrollLeft, OVERFLOWING_WIDTH)
    expect(style.getPropertyValue('--fade-start')).toBe(start)
    expect(style.getPropertyValue('--fade-end')).toBe(end)
  })

  it('fades nothing when everything fits', () => {
    const style = scrollTo(0, VISIBLE_WIDTH)
    expect(style.getPropertyValue('--fade-start')).toBe(NO_FADE)
    expect(style.getPropertyValue('--fade-end')).toBe(NO_FADE)
  })
})
