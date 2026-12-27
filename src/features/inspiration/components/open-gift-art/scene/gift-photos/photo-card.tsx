import { motion } from 'motion/react'
import { useId } from 'react'
import type { GiftContents } from '../../round/pick-gift-contents'
import { isLampLit } from '../../round/tap-counts'
import type { TapCounts } from '../../round/tap-counts'
import { GiftPicture } from './gift-picture'

const DEVELOP = { duration: 1.2, delay: 0.9 }

interface PhotoCardProps {
  counts: TapCounts
  contents: GiftContents
  isDeveloping: boolean
}

export function PhotoCard({ counts, contents, isDeveloping }: PhotoCardProps): React.JSX.Element {
  const windowId = useId()
  return (
    <>
      <clipPath id={windowId}>
        <rect x="-18" y="-48" width="36" height="36" rx="1.5" />
      </clipPath>
      <rect
        x="-22"
        y="-52"
        width="44"
        height="52"
        rx="3"
        strokeWidth="0.75"
        className="fill-gift-ribbon stroke-footer/25"
      />
      <g clipPath={`url(#${windowId})`}>
        <rect x="-18" y="-48" width="36" height="36" className="fill-tint-sky/40" />
        {isLampLit(counts) ? (
          <rect x="-18" y="-48" width="36" height="36" className="fill-footer/65" />
        ) : null}
        <g transform="translate(0 -12) scale(.19) translate(-210 -206)">
          <GiftPicture counts={counts} contents={contents} />
        </g>
        {isDeveloping ? (
          <motion.rect
            x="-18"
            y="-48"
            width="36"
            height="36"
            className="fill-footer"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={DEVELOP}
          />
        ) : null}
      </g>
    </>
  )
}
