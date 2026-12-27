import { createContext, useContext } from 'react'
import { useShouldReduceMotion } from '@/lib/motion'

export const StillContext = createContext(false)

export function useIsStill(): boolean {
  const isInPicture = useContext(StillContext)
  const shouldReduceMotion = useShouldReduceMotion()
  return isInPicture || shouldReduceMotion
}
