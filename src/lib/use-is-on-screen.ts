'use client'

import { useEffect, useRef, useState } from 'react'

interface OnScreen<TElement extends Element> {
  ref: React.RefObject<TElement | null>
  isOnScreen: boolean
}

export function useIsOnScreen<TElement extends Element>(): OnScreen<TElement> {
  const ref = useRef<TElement>(null)
  const [isOnScreen, setIsOnScreen] = useState(false)
  useEffect(() => {
    const target = ref.current
    if (target === null || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver((entries) => {
      setIsOnScreen(entries.at(-1)?.isIntersecting ?? false)
    })
    observer.observe(target)
    return () => {
      observer.disconnect()
    }
  }, [])
  return { ref, isOnScreen }
}
