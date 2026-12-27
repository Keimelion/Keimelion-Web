import { motion } from 'motion/react'
import { BookPage } from './book-page'
import { FrontCover } from './front-cover'
import { BOAT, FISH, HEART, HOUSE, MOON, MUSHROOM, STAR, TREE } from './pictures'

export const BOOKS_DURATION_S = 5.6
const COVER_OPENS_S = 0.6
const FIRST_FLIP_S = 1.7
const FLIP_STEP_S = 0.85
const HALF_FLIP_S = 0.28
const COVER_CLOSES_S = 4.4
const PAGE_TILT_DEGREES = 12
const COVER_TIMES = [
  0,
  COVER_OPENS_S,
  COVER_OPENS_S + HALF_FLIP_S,
  COVER_CLOSES_S + HALF_FLIP_S,
  COVER_CLOSES_S + HALF_FLIP_S * 2,
  BOOKS_DURATION_S,
].map(toProgress)
const LEFT_SIDE_TIMES = [
  0,
  COVER_OPENS_S + HALF_FLIP_S,
  COVER_OPENS_S + HALF_FLIP_S * 2,
  COVER_CLOSES_S,
  COVER_CLOSES_S + HALF_FLIP_S,
  BOOKS_DURATION_S,
].map(toProgress)
const BOOK_TIMES = [
  0,
  COVER_OPENS_S,
  COVER_OPENS_S + HALF_FLIP_S * 2,
  COVER_CLOSES_S,
  COVER_CLOSES_S + HALF_FLIP_S * 2,
  BOOKS_DURATION_S,
].map(toProgress)

const FIRST_LEFT_PAGE = HOUSE
const LAST_RIGHT_PAGE = HEART
const LEAVES = [
  { front: TREE, back: BOAT },
  { front: FISH, back: MOON },
  { front: STAR, back: MUSHROOM },
] as const

interface OpenBookProps {
  onDone?: () => void
}

export function OpenBook({ onDone }: OpenBookProps): React.JSX.Element {
  return (
    <motion.g
      animate={{
        x: [0, -8, 14, 14, -8, 0],
        y: [0, -66, -66, -66, -66, 0],
        rotate: [0, -7, -7, -7, -7, 0],
      }}
      transition={{ duration: BOOKS_DURATION_S, times: BOOK_TIMES, ease: 'easeInOut' }}
      {...(onDone === undefined ? {} : { onAnimationComplete: onDone })}
    >
      <rect y="-62" width="40" height="62" rx="3" className="fill-tint-mint" />
      <BookPage side="right" picture={LAST_RIGHT_PAGE} />
      {LEAVES.map(({ front }, index) => (
        <motion.g
          key={front.path}
          animate={{ scaleX: 0, skewY: -PAGE_TILT_DEGREES }}
          style={{ originX: 0 }}
          transition={{ duration: HALF_FLIP_S, delay: getFlipStart(index), ease: 'easeIn' }}
        >
          <BookPage side="right" picture={front} />
        </motion.g>
      )).reverse()}
      <motion.g
        animate={{
          scaleX: [1, 1, 0, 0, 1, 1],
          skewY: [0, 0, -PAGE_TILT_DEGREES, -PAGE_TILT_DEGREES, 0, 0],
        }}
        style={{ originX: 0 }}
        transition={{
          duration: BOOKS_DURATION_S,
          times: COVER_TIMES,
          ease: ['linear', 'easeIn', 'linear', 'easeOut', 'linear'],
        }}
      >
        <FrontCover />
      </motion.g>
      <motion.g
        initial={{ scaleX: 0 }}
        animate={{
          scaleX: [0, 0, 1, 1, 0, 0],
          skewY: [PAGE_TILT_DEGREES, PAGE_TILT_DEGREES, 0, 0, PAGE_TILT_DEGREES, 0],
        }}
        style={{ originX: 1 }}
        transition={{
          duration: BOOKS_DURATION_S,
          times: LEFT_SIDE_TIMES,
          ease: ['linear', 'easeOut', 'linear', 'easeIn', 'linear'],
        }}
      >
        <rect x="-40" y="-62" width="40" height="62" rx="3" className="fill-tint-mint" />
        <BookPage side="left" picture={FIRST_LEFT_PAGE} />
        {LEAVES.map(({ back }, index) => (
          <motion.g
            key={back.path}
            initial={{ scaleX: 0, skewY: PAGE_TILT_DEGREES }}
            animate={{ scaleX: 1, skewY: 0 }}
            style={{ originX: 1 }}
            transition={{
              duration: HALF_FLIP_S,
              delay: getFlipStart(index) + HALF_FLIP_S,
              ease: 'easeOut',
            }}
          >
            <BookPage side="left" picture={back} />
          </motion.g>
        ))}
      </motion.g>
    </motion.g>
  )
}

function getFlipStart(index: number): number {
  return FIRST_FLIP_S + index * FLIP_STEP_S
}

function toProgress(seconds: number): number {
  return seconds / BOOKS_DURATION_S
}
