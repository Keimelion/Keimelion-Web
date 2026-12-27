'use client'

import { useEffect, useRef } from 'react'

const SELECTED_SELECTOR = '[aria-pressed="true"], [aria-current="page"]'
const CENTER_RATIO = 2

export function useRevealSelected<TElement extends HTMLElement>(
  selectionKey: string,
): React.RefObject<TElement | null> {
  const scrollerRef = useRef<TElement>(null)
  useEffect(() => {
    const scroller = scrollerRef.current
    const selected = scroller?.querySelector<HTMLElement>(SELECTED_SELECTOR) ?? null
    if (scroller === null || selected === null) return
    const scrollerBox = scroller.getBoundingClientRect()
    const selectedBox = selected.getBoundingClientRect()
    const overflow = (scrollerBox.width - selectedBox.width) / CENTER_RATIO
    scroller.scrollLeft += selectedBox.left - scrollerBox.left - overflow
  }, [selectionKey])
  return scrollerRef
}
