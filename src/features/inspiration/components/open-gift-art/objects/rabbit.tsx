import { BowGlyph } from '@/components/icons'
import { Dance } from '../effects/dance'
import { PlayOnce } from '../effects/play-once'
import type { GiftObjectProps } from './gift-object-props'
import { PlushFace } from './plush-face'

const HOP = {
  y: [0, 5, -30, 0, -9, 0],
  scaleY: [1, 0.92, 1.04, 0.95, 1, 1],
  transition: { duration: 0.8 },
}
const EAR_TWITCH = { rotate: [0, -9, 8, -5, 0], transition: { duration: 0.8 } }

export function Rabbit({ taps, nudges }: GiftObjectProps): React.JSX.Element {
  const jumps = taps + nudges.bounce
  return (
    <Dance rattles={nudges.rattle}>
      <PlayOnce taps={jumps} animation={HOP}>
        <g>
          <PlayOnce taps={jumps} animation={EAR_TWITCH}>
            <g className="fill-gift-ribbon">
              <ellipse cx="-15" cy="-104" rx="10" ry="31" transform="rotate(-8 -15 -104)" />
              <ellipse cx="17" cy="-104" rx="10" ry="31" transform="rotate(14 17 -104)" />
            </g>
            <g className="fill-tint-rose/60">
              <ellipse cx="-15" cy="-102" rx="4.5" ry="21" transform="rotate(-8 -15 -104)" />
              <ellipse cx="17" cy="-102" rx="4.5" ry="21" transform="rotate(14 17 -104)" />
            </g>
          </PlayOnce>
          <g className="fill-gift-ribbon">
            <ellipse cy="-1" rx="34" ry="38" />
            <circle cy="-58" r="31" />
          </g>
          <g className="fill-tint-rose/60">
            <circle cx="-19" cy="-50" r="5" />
            <circle cx="19" cy="-50" r="5" />
          </g>
          <PlushFace flashes={nudges.flash} />
          <g transform="translate(0 -24) scale(.34) translate(-50 -46)" className="text-tint-sky">
            <BowGlyph />
          </g>
        </g>
      </PlayOnce>
    </Dance>
  )
}
