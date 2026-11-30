'use client'

import { useEffect, useState } from 'react'

export function useCurrentTime(tickMs: number): number {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const updateNow = (): void => {
      setNow(Date.now())
    }
    const intervalId = window.setInterval(updateNow, tickMs)
    document.addEventListener('visibilitychange', updateNow)
    return () => {
      window.clearInterval(intervalId)
      document.removeEventListener('visibilitychange', updateNow)
    }
  }, [tickMs])

  return now
}
