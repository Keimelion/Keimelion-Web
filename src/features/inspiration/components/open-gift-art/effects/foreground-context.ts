import { createContext } from 'react'

export interface Foreground {
  layer: SVGGElement | null
  slot: string | undefined
}

export const ForegroundContext = createContext<Foreground | null>(null)
