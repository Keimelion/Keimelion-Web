'use client'

import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { MotionDurations, MotionEasings, useAnimatedHeight } from '@/lib/motion'

const UNFOLD_TRANSITION = {
  duration: MotionDurations.L,
  ease: MotionEasings.SOFT_OUT,
  fadeFrom: null,
}

interface Unfold {
  containerRef: React.RefObject<HTMLDivElement | null>
  isExpanded: boolean
  isFullTextShown: boolean
  toggle: () => void
}

export function useUnfold(): Unfold {
  const { containerRef, animateHeight, animateChange } = useAnimatedHeight(UNFOLD_TRANSITION)
  const foldedHeightRef = useRef(0)
  const [isExpanded, setIsExpanded] = useState(false)
  const [isFullTextShown, setIsFullTextShown] = useState(false)

  const toggle = (): void => {
    const currentHeight = containerRef.current?.offsetHeight ?? 0
    if (isExpanded) {
      setIsExpanded(false)
      animateHeight({
        from: currentHeight,
        to: foldedHeightRef.current,
        onSettled: () => {
          flushSync(() => {
            setIsFullTextShown(false)
          })
        },
      })
      return
    }
    if (!isFullTextShown) foldedHeightRef.current = currentHeight
    animateChange(() => {
      setIsExpanded(true)
      setIsFullTextShown(true)
    })
  }

  return { containerRef, isExpanded, isFullTextShown, toggle }
}
