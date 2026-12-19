'use client'

import { useReducedMotion } from 'motion/react'
import { useIsHydrated } from '@/lib/use-is-hydrated'

export function useShouldReduceMotion(): boolean {
  const prefersReducedMotion = useReducedMotion() ?? false
  const isHydrated = useIsHydrated()
  return isHydrated && prefersReducedMotion
}
