'use client'

import { useEffect, useEffectEvent, useRef } from 'react'

const REACH_MARGIN = '400px 0px'

export function useReachTrigger<TElement extends Element>(
  isEnabled: boolean,
  onReach: () => void,
): React.RefObject<TElement | null> {
  const targetRef = useRef<TElement>(null)
  const reach = useEffectEvent(onReach)
  useEffect(() => {
    const target = targetRef.current
    if (!isEnabled || target === null || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some(({ isIntersecting }) => isIntersecting)) reach()
      },
      { rootMargin: REACH_MARGIN },
    )
    observer.observe(target)
    return () => {
      observer.disconnect()
    }
  }, [isEnabled])
  return targetRef
}
