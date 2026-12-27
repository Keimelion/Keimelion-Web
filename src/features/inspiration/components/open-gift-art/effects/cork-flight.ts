import { createContext } from 'react'

export interface CorkTarget {
  x: number
  y: number
}

export const CORK_HIT_S = 0.43

export const CorkTargetContext = createContext<CorkTarget | null>(null)
