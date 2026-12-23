'use client'

import { motion } from 'motion/react'
import { useId } from 'react'
import { BowGlyph } from '@/components/icons'
import { GiftPaperPattern } from '@/components/shared/wrapped-gift/gift-paper-pattern'
import { MotionDurations, MotionEasings, useShouldReduceMotion } from '@/lib/motion'
import { GiftPatterns } from '@/lib/occasions/gift-pattern'
import { OccasionPapers } from '@/lib/occasions/occasion-paper'

const ART_VIEW_BOX = '0 0 430 300'
const RISE_FROM_BOX_PX = 90
const RISE_STEP_S = 0.12
const RISE_START_S = 0.15

interface OpenGiftArtProps {
  className: string
}

export function OpenGiftArt({ className }: OpenGiftArtProps): React.JSX.Element {
  const aboveBoxId = useId()
  return (
    <svg aria-hidden="true" viewBox={ART_VIEW_BOX} className={className}>
      <path
        d="M85 276V142a125 125 0 0 1 250 0v134a18 18 0 0 1-18 18H103a18 18 0 0 1-18-18z"
        className="fill-paper-lilac"
      />
      <defs>
        <clipPath id={aboveBoxId}>
          <rect x="0" y="-40" width="430" height="246" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${aboveBoxId})`}>
        <Risen order={0}>
          <Lamp />
        </Risen>
        <Risen order={1}>
          <Plant />
        </Risen>
        <Risen order={2}>
          <Balloons />
        </Risen>
        <Risen order={3}>
          <TeddyBear />
        </Risen>
      </g>
      <GiftBox />
      <Lid />
      <Teacup />
      <Confetti />
    </svg>
  )
}

interface RisenProps {
  order: number
  children: React.ReactNode
}

function Risen({ order, children }: RisenProps): React.JSX.Element {
  const shouldReduceMotion = useShouldReduceMotion()
  return (
    <motion.g
      key={shouldReduceMotion ? 'risen' : 'rising'}
      initial={shouldReduceMotion ? false : { opacity: 0, y: RISE_FROM_BOX_PX }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: MotionDurations.L,
        ease: MotionEasings.SPRING,
        delay: RISE_START_S + order * RISE_STEP_S,
      }}
    >
      {children}
    </motion.g>
  )
}

function Lamp(): React.JSX.Element {
  return (
    <g transform="rotate(-9 150 200)">
      <rect x="147" y="110" width="6" height="110" rx="3" className="fill-footer" />
      <path d="M128 62h44l16 52h-76z" className="fill-tint-sky" />
      <path d="M128 62h12l-8 52h-20z" className="fill-gift-ribbon/35" />
      <path d="M170 114v16" strokeWidth="2.5" strokeLinecap="round" className="stroke-footer" />
      <circle cx="170" cy="133" r="3.5" className="fill-brand" />
    </g>
  )
}

function Plant(): React.JSX.Element {
  return (
    <g>
      <g className="fill-tint-mint">
        <path d="M268 200c-6-34-2-62 14-84 14 26 10 58-14 84z" />
        <path d="M268 200c4-30 20-50 48-58 0 30-18 50-48 58z" />
        <path d="M268 200c-20-14-30-34-28-60 22 12 32 32 28 60z" />
      </g>
      <path
        d="M269 198c-2-26 2-46 11-66M270 198c8-20 20-34 36-44M267 198c-4-20-11-34-21-46"
        fill="none"
        strokeWidth="2.5"
        strokeLinecap="round"
        className="stroke-gift-ribbon/60"
      />
    </g>
  )
}

function Balloons(): React.JSX.Element {
  return (
    <g>
      <path
        d="M232 200C240 150 238 118 246 88M238 200c18-46 40-84 62-104"
        fill="none"
        strokeWidth="2"
        className="stroke-footer/60"
      />
      <ellipse cx="248" cy="50" rx="29" ry="35" className="fill-brand" />
      <path d="M242 90l6-7 6 7z" className="fill-brand" />
      <ellipse cx="238" cy="37" rx="6" ry="10" className="fill-gift-ribbon/45" />
      <ellipse cx="311" cy="66" rx="24" ry="29" className="fill-tint-mustard" />
      <path d="M298 99l8-6 3 9z" className="fill-tint-mustard" />
      <ellipse cx="303" cy="55" rx="5" ry="8" className="fill-gift-ribbon/45" />
    </g>
  )
}

function TeddyBear(): React.JSX.Element {
  return (
    <g>
      <g className="fill-parcel-right">
        <circle cx="183" cy="121" r="13" />
        <circle cx="229" cy="121" r="13" />
        <ellipse cx="206" cy="205" rx="36" ry="38" />
        <ellipse cx="172" cy="186" rx="11" ry="18" transform="rotate(38 172 186)" />
        <ellipse cx="240" cy="186" rx="11" ry="18" transform="rotate(-38 240 186)" />
        <circle cx="206" cy="144" r="33" />
      </g>
      <g className="fill-parcel-tape-top">
        <circle cx="183" cy="121" r="6.5" />
        <circle cx="229" cy="121" r="6.5" />
        <ellipse cx="206" cy="155" rx="15" ry="12" />
      </g>
      <g className="fill-footer">
        <circle cx="194" cy="139" r="3.5" />
        <circle cx="218" cy="139" r="3.5" />
        <ellipse cx="206" cy="150" rx="5" ry="3.5" />
      </g>
      <path
        d="M206 153v5m-6 1c3 4 9 4 12 0"
        fill="none"
        strokeWidth="2"
        strokeLinecap="round"
        className="stroke-footer"
      />
      <g transform="translate(206 178) scale(.36) translate(-50 -46)" className="text-brand">
        <BowGlyph />
      </g>
    </g>
  )
}

function GiftBox(): React.JSX.Element {
  const patternId = useId()
  return (
    <g>
      <defs>
        <GiftPaperPattern
          id={patternId}
          pattern={GiftPatterns.DOTS}
          paper={OccasionPapers.ROSE}
          scale={1.4}
        />
      </defs>
      <path
        d="M128 206h164v72a10 10 0 0 1-10 10H138a10 10 0 0 1-10-10z"
        fill={`url(#${patternId})`}
      />
      <rect x="198" y="206" width="24" height="82" className="fill-gift-ribbon" />
      <rect x="120" y="194" width="180" height="16" rx="6" className="fill-tint-rose" />
      <rect x="198" y="194" width="24" height="16" className="fill-gift-ribbon" />
    </g>
  )
}

function Lid(): React.JSX.Element {
  const patternId = useId()
  return (
    <g transform="translate(345 288) rotate(-68)">
      <defs>
        <GiftPaperPattern
          id={patternId}
          pattern={GiftPatterns.DOTS}
          paper={OccasionPapers.ROSE}
          scale={1.4}
        />
      </defs>
      <rect y="-28" width="150" height="28" rx="6" fill={`url(#${patternId})`} />
      <rect x="64" y="-28" width="22" height="28" className="fill-gift-ribbon" />
    </g>
  )
}

function Teacup(): React.JSX.Element {
  return (
    <g>
      <path
        d="M95 254h10a10 10 0 0 1 0 20h-10"
        fill="none"
        strokeWidth="6"
        className="stroke-tint-mint"
      />
      <path d="M46 246h52v16a24 24 0 0 1-24 24h-4a24 24 0 0 1-24-24z" className="fill-tint-mint" />
      <rect x="34" y="286" width="76" height="6" rx="3" className="fill-gift-ribbon" />
      <path
        d="M62 236c-5-7 5-11 0-18M80 236c-5-7 5-11 0-18"
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        className="stroke-muted-foreground/60"
      />
    </g>
  )
}

function Confetti(): React.JSX.Element {
  return (
    <g>
      <path
        d="M60 96l3.5 8.5 8.5 3.5-8.5 3.5-3.5 8.5-3.5-8.5-8.5-3.5 8.5-3.5z"
        className="fill-tint-mustard"
      />
      <path d="M376 118l3 7 7 3-7 3-3 7-3-7-7-3 7-3z" className="fill-brand" />
      <rect
        x="44"
        y="160"
        width="14"
        height="6"
        rx="3"
        transform="rotate(-28 51 163)"
        className="fill-brand"
      />
      <rect
        x="352"
        y="60"
        width="14"
        height="6"
        rx="3"
        transform="rotate(32 359 63)"
        className="fill-tint-sky"
      />
      <circle cx="104" cy="44" r="5" className="fill-tint-rose" />
      <circle cx="412" cy="84" r="5" className="fill-tint-mint" />
    </g>
  )
}
