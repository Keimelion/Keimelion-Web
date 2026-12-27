import { MotionConfig } from 'motion/react'
import { StillContext } from '../../effects/still-context'
import { GIFT_OBJECTS } from '../../objects/gift-objects'
import { NO_NUDGES, getNudges } from '../../round/gift-nudges'
import { SmallObjects } from '../../round/pick-gift-contents'
import type { GiftContents } from '../../round/pick-gift-contents'
import { isLampLit } from '../../round/tap-counts'
import type { TapCounts } from '../../round/tap-counts'
import { LampLight } from '../lamp-light'
import { getLampSlot, placeObjects } from '../place-objects'

interface GiftPictureProps {
  counts: TapCounts
  contents: GiftContents
}

export function GiftPicture({ counts, contents }: GiftPictureProps): React.JSX.Element {
  const nudges = { ...NO_NUDGES, wind: getNudges(counts).wind }
  return (
    <StillContext value>
      <MotionConfig reducedMotion="always">
        {placeObjects(contents)
          .filter(({ name }) => name !== SmallObjects.CAMERA)
          .map(({ name, slot }) => {
            const { Drawing } = GIFT_OBJECTS[name]
            return (
              <g key={name} transform={slot}>
                <Drawing taps={counts[name] ?? 0} nudges={nudges} />
              </g>
            )
          })}
        <g transform={getLampSlot(contents)}>
          <LampLight isLit={isLampLit(counts)} />
        </g>
      </MotionConfig>
    </StillContext>
  )
}
