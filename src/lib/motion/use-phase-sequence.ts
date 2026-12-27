'use client'

import { useEffect, useState } from 'react'
import { useShouldReduceMotion } from './use-should-reduce-motion'

export function usePhaseSequence(startTimesMs: readonly number[], restingPhase: number): number {
  const shouldReduceMotion = useShouldReduceMotion()
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    if (shouldReduceMotion) return undefined
    const timers = startTimesMs.map((startTimeMs, index) =>
      window.setTimeout(() => {
        setPhase(index)
      }, startTimeMs),
    )
    return (): void => {
      timers.forEach((timer) => {
        window.clearTimeout(timer)
      })
    }
  }, [startTimesMs, shouldReduceMotion])

  if (shouldReduceMotion) return restingPhase
  return phase
}
