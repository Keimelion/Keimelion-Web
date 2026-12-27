import { useEffect, useRef } from 'react'
import { GIFT_OBJECTS } from '../objects/gift-objects'
import type { GiftObjectName } from './pick-gift-contents'
import { useTapLog } from './use-tap-log'

const SETTLE_PAUSE_MS = 400
const MS_PER_SECOND = 1000

type GiftRound = ReturnType<typeof useTapLog>

export function useGiftRound(objectCount: number, onAllTried: () => void): GiftRound {
  const tapLog = useTapLog()
  const { counts, recordTap } = tapLog
  const settledAtRef = useRef(0)
  const hasTriedAll = Object.keys(counts).length === objectCount

  useEffect(() => {
    if (!hasTriedAll) return
    const timer = setTimeout(onAllTried, Math.max(settledAtRef.current - Date.now(), 0))
    return () => {
      clearTimeout(timer)
    }
  }, [counts, hasTriedAll, onAllTried])

  function recordTapInRound(name: GiftObjectName): void {
    const settledAt = Date.now() + GIFT_OBJECTS[name].durationS * MS_PER_SECOND + SETTLE_PAUSE_MS
    settledAtRef.current = Math.max(settledAtRef.current, settledAt)
    recordTap(name)
  }

  return { ...tapLog, recordTap: recordTapInRound }
}
