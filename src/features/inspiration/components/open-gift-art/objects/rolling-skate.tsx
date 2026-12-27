import { RollerSkate } from '@/features/browse/components/category-objects'
import { PlayOnce } from '../effects/play-once'
import type { GiftObjectProps } from './gift-object-props'
import { ShelfFrame } from './shelf-frame'

const ROLL = {
  x: [0, -16, 30, -10, 5, 0],
  rotate: [0, 0, -20, 6, 0, 0],
  y: [0, 0, -7, 0, 0, 0],
  transition: { duration: 1.6 },
}

export function RollingSkate({ taps, nudges }: GiftObjectProps): React.JSX.Element {
  return (
    <PlayOnce taps={taps + nudges.wind} animation={ROLL}>
      <ShelfFrame size={74} bottom={2}>
        <RollerSkate />
      </ShelfFrame>
    </PlayOnce>
  )
}
