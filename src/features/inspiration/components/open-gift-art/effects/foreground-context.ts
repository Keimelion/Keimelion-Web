import { createContext } from 'react'

interface Foreground {
  layer: SVGGElement | null
  slot: string | undefined
}

export const ForegroundContext = createContext<Foreground | null>(null)
