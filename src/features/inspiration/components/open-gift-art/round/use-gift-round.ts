import { useEffect } from 'react'
import { useTapLog } from './use-tap-log'

const LAST_TAP_REACTION_MS = 600

type GiftRound = ReturnType<typeof useTapLog>

export function useGiftRound(objectCount: number, onAllTried: () => void): GiftRound {
  const tapLog = useTapLog()
  const hasTriedAll = Object.keys(tapLog.counts).length === objectCount

  useEffect(() => {
    if (!hasTriedAll) return
    const timer = setTimeout(onAllTried, LAST_TAP_REACTION_MS)
    return () => {
      clearTimeout(timer)
    }
  }, [hasTriedAll, onAllTried])

  return tapLog
}
