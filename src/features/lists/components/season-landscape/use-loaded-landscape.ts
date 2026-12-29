'use client'

import { useEffect, useState } from 'react'

export type LandscapeLoader<TProps> = () => Promise<React.ComponentType<TProps>>

interface LoadedLandscape<TProps> {
  loader: LandscapeLoader<TProps>
  Landscape: React.ComponentType<TProps>
}

export function useLoadedLandscape<TProps>(
  loader: LandscapeLoader<TProps>,
): React.ComponentType<TProps> | null {
  const [loaded, setLoaded] = useState<LoadedLandscape<TProps> | null>(null)
  useEffect(() => {
    let isCurrent = true
    const load = async (): Promise<void> => {
      try {
        const Landscape = await loader()
        if (isCurrent) setLoaded({ loader, Landscape })
      } catch (error) {
        console.error('Landscape unavailable, leaving the sky empty:', error)
      }
    }
    void load()
    return () => {
      isCurrent = false
    }
  }, [loader])
  return loaded?.loader === loader ? loaded.Landscape : null
}
