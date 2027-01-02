'use client'

import { useEffect } from 'react'

const MAX_FADE_WIDTH = 20
const FADE_START_PROPERTY = '--fade-start'
const FADE_END_PROPERTY = '--fade-end'

function toFadeWidth(hiddenWidth: number): string {
  return `${String(Math.min(Math.max(hiddenWidth, 0), MAX_FADE_WIDTH))}px`
}

export function useScrollEdgeFade(scrollerRef: React.RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const scroller = scrollerRef.current
    if (scroller === null) return
    const updateFade = (): void => {
      const { scrollLeft, scrollWidth, clientWidth } = scroller
      scroller.style.setProperty(FADE_START_PROPERTY, toFadeWidth(scrollLeft))
      scroller.style.setProperty(
        FADE_END_PROPERTY,
        toFadeWidth(scrollWidth - clientWidth - scrollLeft),
      )
    }
    updateFade()
    scroller.addEventListener('scroll', updateFade, { passive: true })
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(updateFade)
    for (const element of [scroller, ...scroller.children]) observer?.observe(element)
    return () => {
      scroller.removeEventListener('scroll', updateFade)
      observer?.disconnect()
    }
  }, [scrollerRef])
}
