'use client'

import { useEffect, useRef, useState } from 'react'

interface Overflow<TElement extends HTMLElement> {
  ref: React.RefObject<TElement | null>
  isOverflowing: boolean
}

export function useOverflow<TElement extends HTMLElement>(
  isInitiallyOverflowing: boolean,
  isPaused: boolean,
): Overflow<TElement> {
  const ref = useRef<TElement>(null)
  const [isOverflowing, setIsOverflowing] = useState(isInitiallyOverflowing)
  useEffect(() => {
    const element = ref.current
    if (element === null || isPaused) return
    const measure = (): void => {
      setIsOverflowing(element.scrollHeight > element.clientHeight)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => {
      observer.disconnect()
    }
  }, [isPaused])
  return { ref, isOverflowing }
}
