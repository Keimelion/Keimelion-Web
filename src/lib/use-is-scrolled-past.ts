'use client'

import { useEffect, useRef, useState } from 'react'

const EVERYTHING_BELOW_MARGIN = '0px 0px 1000000px 0px'

interface ScrolledPast<TElement extends Element> {
  ref: React.RefObject<TElement | null>
  isScrolledPast: boolean
}

export function useIsScrolledPast<TElement extends Element>(): ScrolledPast<TElement> {
  const ref = useRef<TElement>(null)
  const [isScrolledPast, setIsScrolledPast] = useState(false)
  useEffect(() => {
    const target = ref.current
    if (target === null || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.at(-1)
        if (entry === undefined) return
        setIsScrolledPast(!entry.isIntersecting && entry.boundingClientRect.bottom < 0)
      },
      { rootMargin: EVERYTHING_BELOW_MARGIN },
    )
    observer.observe(target)
    return () => {
      observer.disconnect()
    }
  }, [])
  return { ref, isScrolledPast }
}
