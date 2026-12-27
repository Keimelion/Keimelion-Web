'use client'

import { TapZone } from '../effects/tap-zone'
import type { GiftObjectName } from '../round/pick-gift-contents'
import type { GiftObjectProps } from './gift-object-props'
import { GIFT_OBJECTS } from './gift-objects'

interface TappableObjectProps extends GiftObjectProps {
  name: GiftObjectName
  onTap: (name: GiftObjectName) => void
}

export function TappableObject({
  name,
  taps,
  nudges,
  onTap,
}: TappableObjectProps): React.JSX.Element {
  const { Drawing } = GIFT_OBJECTS[name]
  return (
    <TapZone
      name={name}
      onTap={() => {
        onTap(name)
      }}
    >
      <Drawing taps={taps} nudges={nudges} />
    </TapZone>
  )
}
