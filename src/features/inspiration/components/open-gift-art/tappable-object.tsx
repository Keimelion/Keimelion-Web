'use client'

import { useState } from 'react'
import { NO_NUDGES } from './gift-object-props'
import type { GiftNudges } from './gift-object-props'
import { GIFT_OBJECTS } from './gift-objects'
import type { GiftObjectName } from './pick-gift-contents'

interface TappableObjectProps {
  name: GiftObjectName
  taps?: number
  nudges?: GiftNudges
  onTap?: (name: GiftObjectName) => void
}

export function TappableObject({
  name,
  taps: givenTaps,
  nudges = NO_NUDGES,
  onTap,
}: TappableObjectProps): React.JSX.Element {
  const [ownTaps, setOwnTaps] = useState(0)
  const taps = givenTaps ?? ownTaps
  const GiftObject = GIFT_OBJECTS[name]
  return (
    <g
      data-gift-object={name}
      className="transition-[filter] motion-safe:cursor-pointer motion-safe:hover:brightness-110"
      onClick={() => {
        setOwnTaps((count) => count + 1)
        onTap?.(name)
      }}
    >
      <GiftObject taps={taps} nudges={nudges} />
    </g>
  )
}
