import { useEffect, useMemo, useState } from 'react'
import { countTap } from './count-tap'
import { getNudges } from './gift-object-props'
import type { GiftNudges, TapCounts } from './gift-object-props'
import { SmallObjects, TallObjects } from './pick-gift-contents'
import type { GiftObjectName } from './pick-gift-contents'

const DEFAULT_SETTLE_MS = 3000
const SETTLE_MS: Partial<Record<GiftObjectName, number>> = {
  [SmallObjects.BOOKS]: 6000,
  [SmallObjects.CAMERA]: 5000,
  [SmallObjects.LETTER]: 4400,
  [SmallObjects.BALL]: 5400,
  [TallObjects.BALLOONS]: 4600,
}

interface TapLog {
  counts: TapCounts
  photos: readonly TapCounts[]
  settledAt: number
}

interface GiftRound {
  counts: TapCounts
  photos: readonly TapCounts[]
  nudges: GiftNudges
  recordTap: (name: GiftObjectName) => void
}

export function useGiftRound(objectCount: number, onAllTried: () => void): GiftRound {
  const [log, setLog] = useState<TapLog>({ counts: {}, photos: [], settledAt: 0 })
  const hasTriedAll = Object.keys(log.counts).length === objectCount

  useEffect(() => {
    if (!hasTriedAll) return
    const timer = setTimeout(onAllTried, Math.max(log.settledAt - Date.now(), 0))
    return () => {
      clearTimeout(timer)
    }
  }, [hasTriedAll, log, onAllTried])

  function recordTap(name: GiftObjectName): void {
    const settledAt = Date.now() + (SETTLE_MS[name] ?? DEFAULT_SETTLE_MS)
    setLog((current) => ({
      counts: countTap(current.counts, name),
      photos: name === SmallObjects.CAMERA ? [...current.photos, current.counts] : current.photos,
      settledAt: Math.max(current.settledAt, settledAt),
    }))
  }

  const nudges = useMemo(() => getNudges(log.counts), [log.counts])
  return { counts: log.counts, photos: log.photos, nudges, recordTap }
}
