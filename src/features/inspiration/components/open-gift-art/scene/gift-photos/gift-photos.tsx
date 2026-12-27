'use client'

import type { GiftContents } from '../../round/pick-gift-contents'
import type { TapCounts } from '../../round/tap-counts'
import { InstantPhoto } from './instant-photo'
import type { PhotoSpot } from './photo-spot'

const TORN_KEPT_COUNT = 3

interface GiftPhotosProps {
  photos: readonly TapCounts[]
  contents: GiftContents
  cameraTop: Omit<PhotoSpot, 'degrees'>
  spots: readonly PhotoSpot[]
}

export function GiftPhotos({
  photos,
  contents,
  cameraTop,
  spots,
}: GiftPhotosProps): React.JSX.Element {
  const firstVisible = Math.max(photos.length - spots.length, 0)
  return (
    <g className="pointer-events-none">
      {photos.map((counts, shotNumber) => {
        const spot = spots[shotNumber % spots.length]
        if (shotNumber < firstVisible - TORN_KEPT_COUNT || spot === undefined) return null
        return (
          <InstantPhoto
            key={shotNumber}
            counts={counts}
            contents={contents}
            cameraTop={cameraTop}
            spot={spot}
            isTorn={shotNumber < firstVisible}
          />
        )
      })}
    </g>
  )
}
