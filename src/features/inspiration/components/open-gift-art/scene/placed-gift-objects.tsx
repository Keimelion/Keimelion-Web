import { motion } from 'motion/react'
import { MotionDurations, MotionEasings } from '@/lib/motion'
import { ForegroundContext } from '../effects/foreground-context'
import { TappableObject } from '../objects/tappable-object'
import type { GiftNudges } from '../round/gift-nudges'
import type { GiftContents, GiftObjectName } from '../round/pick-gift-contents'
import type { TapCounts } from '../round/tap-counts'
import { placeObjects } from './place-objects'

const HIDDEN_IN_BOX_PX = 195
const OBJECTS_START_S = 2.05
const OBJECT_STEP_S = 0.1
const SINK_STEP_S = 0.07

interface PlacedGiftObjectsProps {
  contents: GiftContents
  counts: TapCounts
  foregroundLayer: SVGGElement | null
  isClosing: boolean
  nudges: GiftNudges
  onTap: (name: GiftObjectName) => void
  shouldReduceMotion: boolean
}

export function PlacedGiftObjects({
  contents,
  counts,
  foregroundLayer,
  isClosing,
  nudges,
  onTap,
  shouldReduceMotion,
}: PlacedGiftObjectsProps): React.JSX.Element {
  return (
    <>
      {placeObjects(contents).map(({ name, slot }, order) => (
        <g key={name} transform={slot}>
          <motion.g
            initial={shouldReduceMotion ? false : { y: HIDDEN_IN_BOX_PX }}
            animate={{ y: isClosing ? HIDDEN_IN_BOX_PX : 0 }}
            transition={
              isClosing
                ? { duration: MotionDurations.L, ease: 'easeIn', delay: order * SINK_STEP_S }
                : {
                    duration: MotionDurations.L,
                    ease: MotionEasings.SPRING,
                    delay: OBJECTS_START_S + order * OBJECT_STEP_S,
                  }
            }
          >
            <ForegroundContext value={{ layer: foregroundLayer, slot }}>
              <TappableObject name={name} taps={counts[name] ?? 0} nudges={nudges} onTap={onTap} />
            </ForegroundContext>
          </motion.g>
        </g>
      ))}
    </>
  )
}
