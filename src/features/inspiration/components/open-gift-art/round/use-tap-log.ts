import { useMemo, useState } from 'react'
import { getNudges } from './gift-nudges'
import type { GiftNudges } from './gift-nudges'
import { SmallObjects } from './pick-gift-contents'
import type { GiftObjectName } from './pick-gift-contents'
import { countTap } from './tap-counts'
import type { TapCounts } from './tap-counts'

interface TapLog {
  counts: TapCounts
  photos: readonly TapCounts[]
}

interface RecordedTaps extends TapLog {
  nudges: GiftNudges
  recordTap: (name: GiftObjectName) => void
}

export function useTapLog(): RecordedTaps {
  const [{ counts, photos }, setLog] = useState<TapLog>({ counts: {}, photos: [] })
  const nudges = useMemo(() => getNudges(counts), [counts])

  function recordTap(name: GiftObjectName): void {
    setLog((current) => ({
      counts: countTap(current.counts, name),
      photos: name === SmallObjects.CAMERA ? [...current.photos, current.counts] : current.photos,
    }))
  }

  return { counts, photos, nudges, recordTap }
}
