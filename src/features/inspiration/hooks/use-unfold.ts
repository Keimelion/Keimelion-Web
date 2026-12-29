'use client'

import { useEffect, useRef, useState } from 'react'
import { animate } from 'motion/react'
import type { AnimationPlaybackControls } from 'motion/react'
import { flushSync } from 'react-dom'
import { MotionDurations, MotionEasings, useShouldReduceMotion } from '@/lib/motion'

interface Unfold {
  containerRef: React.RefObject<HTMLDivElement | null>
  isExpanded: boolean
  isFullTextShown: boolean
  toggle: () => void
}

export function useUnfold(): Unfold {
  const shouldReduceMotion = useShouldReduceMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const animationRef = useRef<AnimationPlaybackControls | null>(null)
  const foldedHeightRef = useRef(0)
  const [isExpanded, setIsExpanded] = useState(false)
  const [isFullTextShown, setIsFullTextShown] = useState(false)

  useEffect(
    () => () => {
      animationRef.current?.stop()
    },
    [],
  )

  const animateHeight = (from: number, to: number, onSettled: () => void): void => {
    const container = containerRef.current
    if (container === null || shouldReduceMotion || from === to) {
      onSettled()
      return
    }
    animationRef.current = animate(
      container,
      { height: [from, to] },
      { duration: MotionDurations.L, ease: MotionEasings.SOFT_OUT, onComplete: onSettled },
    )
  }

  const releaseHeight = (): void => {
    containerRef.current?.style.removeProperty('height')
  }

  const toggle = (): void => {
    animationRef.current?.stop()
    const currentHeight = containerRef.current?.offsetHeight ?? 0
    if (isExpanded) {
      setIsExpanded(false)
      animateHeight(currentHeight, foldedHeightRef.current, () => {
        flushSync(() => {
          setIsFullTextShown(false)
        })
        releaseHeight()
      })
      return
    }
    if (!isFullTextShown) foldedHeightRef.current = currentHeight
    flushSync(() => {
      setIsExpanded(true)
      setIsFullTextShown(true)
    })
    releaseHeight()
    animateHeight(currentHeight, containerRef.current?.offsetHeight ?? 0, releaseHeight)
  }

  return { containerRef, isExpanded, isFullTextShown, toggle }
}
