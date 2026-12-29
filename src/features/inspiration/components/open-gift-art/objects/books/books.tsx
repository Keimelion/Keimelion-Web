import { motion } from 'motion/react'
import { useState } from 'react'
import type { MotionPreset } from '@/lib/motion'
import { InForeground } from '../../effects/in-foreground'
import { useIsStill } from '../../effects/still-context'
import { FrontCover } from './front-cover'
import { BOOKS_DURATION_S, OpenBook } from './open-book'

const BOOK_PLACE = 'translate(-10 10) rotate(7)'
const OUT_OF_THE_LIGHT: MotionPreset = {
  animate: { opacity: [0, 1, 1, 0] },
  transition: { duration: BOOKS_DURATION_S, times: [0, 0.1, 0.9, 1], ease: 'easeInOut' },
}

export function Books(): React.JSX.Element {
  const isStill = useIsStill()
  const [isReading, setIsReading] = useState(false)

  function openBook(): void {
    if (!isStill) setIsReading(true)
  }

  function putBookBack(): void {
    setIsReading(false)
  }

  return (
    <g onClick={openBook}>
      <rect x="-32" y="-62" width="18" height="96" rx="3" className="fill-brand" />
      <path d="M-32-50h18m-18 6h18" strokeWidth="2.5" className="stroke-gift-ribbon" />
      <g transform={BOOK_PLACE}>{isReading ? <OpenBook onDone={putBookBack} /> : <FrontCover />}</g>
      {isReading ? (
        <InForeground>
          <motion.g initial={{ opacity: 0 }} {...OUT_OF_THE_LIGHT}>
            <g transform={BOOK_PLACE}>
              <OpenBook />
            </g>
          </motion.g>
        </InForeground>
      ) : null}
    </g>
  )
}
