'use client'

import { useEffect, useState } from 'react'
import { useShouldReduceMotion } from './use-should-reduce-motion'

export function useLoopReplay(periodMs: number, isPlaying = true): number {
  const shouldReduceMotion = useShouldReduceMotion()
  const [replay, setReplay] = useState(0)

  useEffect(() => {
    if (shouldReduceMotion || !isPlaying) return undefined
    const timer = window.setInterval(() => {
      setReplay((current) => current + 1)
    }, periodMs)
    return (): void => {
      window.clearInterval(timer)
    }
  }, [periodMs, isPlaying, shouldReduceMotion])

  return replay
}
