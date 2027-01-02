'use client'

import { useEffect, useRef } from 'react'
import { animate } from 'motion/react'
import type { AnimationPlaybackControls } from 'motion/react'
import { flushSync } from 'react-dom'
import type { HeightTransition } from './motion-tokens'
import { useShouldReduceMotion } from './use-should-reduce-motion'

const ANIMATED_STYLES = ['height', 'overflow-y'] as const

interface HeightAnimation {
  from: number
  to: number
  onSettled: () => void
}

interface AnimatedHeight {
  containerRef: React.RefObject<HTMLDivElement | null>
  animateHeight: (animation: HeightAnimation) => void
  animateChange: (applyChange: () => void) => void
}

export function useAnimatedHeight({ duration, ease, fadeFrom }: HeightTransition): AnimatedHeight {
  const shouldReduceMotion = useShouldReduceMotion()
  const containerRef = useRef<HTMLDivElement>(null)
  const animationRef = useRef<AnimationPlaybackControls | null>(null)
  const fadeRef = useRef<AnimationPlaybackControls | null>(null)

  useEffect(
    () => () => {
      animationRef.current?.stop()
      fadeRef.current?.stop()
    },
    [],
  )

  const animateHeight = ({ from, to, onSettled }: HeightAnimation): void => {
    const container = containerRef.current
    animationRef.current?.stop()
    if (container === null || shouldReduceMotion || from === to) {
      onSettled()
      if (container !== null) releaseHeight(container)
      return
    }
    holdHeight(container, from)
    animationRef.current = animate(from, to, {
      duration,
      ease,
      onUpdate: (height) => {
        container.style.height = `${String(height)}px`
      },
      onComplete: () => {
        onSettled()
        releaseHeight(container)
      },
    })
  }

  const fadeIn = (container: HTMLElement, startOpacity: number): void => {
    fadeRef.current?.stop()
    container.style.opacity = String(startOpacity)
    fadeRef.current = animate(startOpacity, 1, {
      duration,
      ease,
      onUpdate: (opacity) => {
        container.style.opacity = String(opacity)
      },
      onComplete: () => {
        container.style.removeProperty('opacity')
      },
    })
  }

  const animateChange = (applyChange: () => void): void => {
    const container = containerRef.current
    if (container === null || shouldReduceMotion) {
      applyChange()
      return
    }
    const from = measureHeight(container)
    animationRef.current?.stop()
    holdHeight(container, from)
    flushSync(applyChange)
    if (fadeFrom !== null) fadeIn(container, fadeFrom)
    animateHeight({ from, to: measureNaturalHeight(container, from), onSettled: doNothing })
  }

  return { containerRef, animateHeight, animateChange }
}

function holdHeight(container: HTMLElement, height: number): void {
  container.style.height = `${String(height)}px`
  container.style.overflowY = 'clip'
}

function releaseHeight(container: HTMLElement): void {
  for (const property of ANIMATED_STYLES) container.style.removeProperty(property)
}

function measureNaturalHeight(container: HTMLElement, heldHeight: number): number {
  const spaceKeepingScrollPosition = `${String(heldHeight)}px`
  container.style.marginBottom = spaceKeepingScrollPosition
  container.style.removeProperty('height')
  const naturalHeight = measureHeight(container)
  container.style.height = `${String(heldHeight)}px`
  container.style.removeProperty('margin-bottom')
  return naturalHeight
}

function measureHeight(container: HTMLElement): number {
  return container.getBoundingClientRect().height
}

function doNothing(): void {
  return undefined
}
