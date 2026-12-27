import { motion } from 'motion/react'
import { useState } from 'react'
import { useIsStill } from './still-context'

const READING_S = 5.6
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
  READING_S,
].map(toProgress)
const LEFT_SIDE_TIMES = [
  0,
  COVER_OPENS_S + HALF_FLIP_S,
  COVER_OPENS_S + HALF_FLIP_S * 2,
  COVER_CLOSES_S,
  COVER_CLOSES_S + HALF_FLIP_S,
  READING_S,
].map(toProgress)
const BOOK_TIMES = [
  0,
  COVER_OPENS_S,
  COVER_OPENS_S + HALF_FLIP_S * 2,
  COVER_CLOSES_S,
  COVER_CLOSES_S + HALF_FLIP_S * 2,
  READING_S,
].map(toProgress)

interface Picture {
  path: string
  className: string
}

const HOUSE: Picture = { path: 'M-10 0L0-10 10 0V10H-10z', className: 'fill-brand' }
const TREE: Picture = {
  path: 'M0-12L9 0H4L10 8H2v4h-4V8h-8L-4 0h-5z',
  className: 'fill-tint-mint',
}
const BOAT: Picture = {
  path: 'M-11 3H11L7 10H-7zM-1-11V1H-10zM2-8L9 1H2z',
  className: 'fill-tint-sky',
}
const FISH: Picture = {
  path: 'M-11 0c5-8 13-8 17 0l5-5v10l-5-5c-4 8-12 8-17 0z',
  className: 'fill-tint-mustard',
}
const MOON: Picture = {
  path: 'M4-10a11 11 0 1 0 6 14a9 9 0 0 1-6-14z',
  className: 'fill-tint-mustard',
}
const STAR: Picture = {
  path: 'M0-11l3 8 8 3-8 3-3 8-3-8-8-3 8-3z',
  className: 'fill-tint-lilac',
}
const MUSHROOM: Picture = { path: 'M-11 0a11 10 0 0 1 22 0zM-4 2h8v8h-8z', className: 'fill-brand' }
const HEART: Picture = {
  path: 'M0 9c-7-5-11-9-11-14a6 6 0 0 1 11-3 6 6 0 0 1 11 3c0 5-4 9-11 14z',
  className: 'fill-tint-rose',
}
const FIRST_LEFT_PAGE = HOUSE
const LAST_RIGHT_PAGE = HEART
const COVER_PICTURE = STAR
const LEAVES = [
  { front: TREE, back: BOAT },
  { front: FISH, back: MOON },
  { front: STAR, back: MUSHROOM },
] as const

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
      <g transform="translate(-10 10) rotate(7)">
        {isReading ? <BookBeingRead onDone={putBookBack} /> : <FrontCover />}
      </g>
    </g>
  )
}

function toProgress(seconds: number): number {
  return seconds / READING_S
}

interface BookBeingReadProps {
  onDone: () => void
}

function BookBeingRead({ onDone }: BookBeingReadProps): React.JSX.Element {
  return (
    <motion.g
      animate={{
        x: [0, -8, 14, 14, -8, 0],
        y: [0, -66, -66, -66, -66, 0],
        rotate: [0, -7, -7, -7, -7, 0],
      }}
      transition={{ duration: READING_S, times: BOOK_TIMES, ease: 'easeInOut' }}
      onAnimationComplete={onDone}
    >
      <rect y="-62" width="40" height="62" rx="3" className="fill-tint-mint" />
      <RightPage picture={LAST_RIGHT_PAGE} />
      {LEAVES.map(({ front }, index) => (
        <motion.g
          key={front.path}
          animate={{ scaleX: 0, skewY: -PAGE_TILT_DEGREES }}
          style={{ originX: 0 }}
          transition={{ duration: HALF_FLIP_S, delay: getFlipStart(index), ease: 'easeIn' }}
        >
          <RightPage picture={front} />
        </motion.g>
      )).reverse()}
      <motion.g
        animate={{
          scaleX: [1, 1, 0, 0, 1, 1],
          skewY: [0, 0, -PAGE_TILT_DEGREES, -PAGE_TILT_DEGREES, 0, 0],
        }}
        style={{ originX: 0 }}
        transition={{
          duration: READING_S,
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
          duration: READING_S,
          times: LEFT_SIDE_TIMES,
          ease: ['linear', 'easeOut', 'linear', 'easeIn', 'linear'],
        }}
      >
        <rect x="-40" y="-62" width="40" height="62" rx="3" className="fill-tint-mint" />
        <LeftPage picture={FIRST_LEFT_PAGE} />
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
            <LeftPage picture={back} />
          </motion.g>
        ))}
      </motion.g>
    </motion.g>
  )
}

function getFlipStart(index: number): number {
  return FIRST_FLIP_S + index * FLIP_STEP_S
}

function FrontCover(): React.JSX.Element {
  return (
    <g>
      <rect y="-62" width="40" height="62" rx="3" className="fill-tint-mint" />
      <rect y="-62" width="5" height="62" rx="2" className="fill-footer/20" />
      <rect x="11" y="-54" width="23" height="26" rx="3" className="fill-gift-ribbon" />
      <path
        d={COVER_PICTURE.path}
        transform="translate(22.5 -41) scale(.8)"
        className={COVER_PICTURE.className}
      />
    </g>
  )
}

interface PageProps {
  picture: Picture
}

function LeftPage({ picture }: PageProps): React.JSX.Element {
  return (
    <g>
      <path d="M0-59h-35a2 2 0 0 0-2 2v52a2 2 0 0 0 2 2H0z" className="fill-gift-ribbon" />
      <path d="M-1.5-59v56" strokeWidth="3" className="stroke-footer/10" />
      <PageContent x={-19} picture={picture} />
    </g>
  )
}

function RightPage({ picture }: PageProps): React.JSX.Element {
  return (
    <g>
      <path d="M0-59h35a2 2 0 0 1 2 2v52a2 2 0 0 1-2 2H0z" className="fill-gift-ribbon" />
      <path d="M1.5-59v56" strokeWidth="3" className="stroke-footer/10" />
      <PageContent x={19} picture={picture} />
    </g>
  )
}

interface PageContentProps extends PageProps {
  x: number
}

function PageContent({ x, picture }: PageContentProps): React.JSX.Element {
  return (
    <g transform={`translate(${String(x)} -31)`}>
      <path d={picture.path} transform="translate(0 -10)" className={picture.className} />
      <path
        d="M-12 12h24m-24 7h16"
        strokeWidth="2"
        strokeLinecap="round"
        className="stroke-footer/25"
      />
    </g>
  )
}
