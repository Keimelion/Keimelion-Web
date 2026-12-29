import { motion } from 'motion/react'
import type { MessageId } from '@/lib/i18n/messages'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { MotionPreset } from '@/lib/motion'
import { HEART_PATH } from '../effects/glyph-paths'
import { InForeground } from '../effects/in-foreground'
import { PlayOnce } from '../effects/play-once'
import { RisingGlyphs } from '../effects/rising-glyphs'
import type { RisingGlyph } from '../effects/rising-glyphs'
import { useIsStill } from '../effects/still-context'
import type { GiftObjectProps } from './gift-object-props'

const LETTER_HEARTS: readonly RisingGlyph[] = [{ x: 0, y: -19, className: 'fill-brand' }]
const HEARTBEAT = { scale: [1, 1.35, 1, 1.25, 1], transition: { duration: 0.8 } }
const NOTE_IDS: readonly MessageId[] = [
  'inspiration.gift_letter.love',
  'inspiration.gift_letter.wish',
  'inspiration.gift_letter.miss',
  'inspiration.gift_letter.surprise',
  'inspiration.gift_letter.thanks',
  'inspiration.gift_letter.coffee',
]
const LETTER_DURATION_S = 4
const FLAP_TIMES = [0, 0.08, 0.92, 1]
const CARD_TIMES = [0, 0.08, 0.22, 0.8, 0.92, 1]
const LETTER_TILT = 'rotate(-8)'
const OUT_OF_THE_LIGHT: MotionPreset = {
  animate: { opacity: [0, 0, 1, 1, 0, 0] },
  transition: {
    duration: LETTER_DURATION_S,
    times: [0, 0.17, 0.22, 0.8, 0.85, 1],
    ease: 'easeInOut',
  },
}

export function Letter({ taps }: GiftObjectProps): React.JSX.Element {
  const isStill = useIsStill()
  const isOpen = taps > 0 && !isStill
  return (
    <g transform={LETTER_TILT}>
      {isOpen ? <OpenedNote key={taps} taps={taps} /> : null}
      <rect x="-32" y="-48" width="64" height="70" rx="5" className="fill-gift-ribbon" />
      <path
        d="M-30-46L0-20l30-26"
        fill="none"
        strokeWidth="2.5"
        strokeLinejoin="round"
        className="stroke-tint-rose"
      />
      <PlayOnce taps={taps} animation={HEARTBEAT} originY={0.5}>
        <path d={HEART_PATH} transform="translate(0 -19)" className="fill-brand" />
      </PlayOnce>
      <RisingGlyphs taps={taps} path={HEART_PATH} glyphs={LETTER_HEARTS} />
      {isOpen ? (
        <InForeground>
          <g transform={LETTER_TILT}>
            <motion.g key={taps} initial={{ opacity: 0 }} {...OUT_OF_THE_LIGHT}>
              <NoteCard taps={taps} />
            </motion.g>
            <RisingGlyphs taps={taps} path={HEART_PATH} glyphs={LETTER_HEARTS} />
          </g>
        </InForeground>
      ) : null}
    </g>
  )
}

interface NoteProps {
  taps: number
}

function OpenedNote({ taps }: NoteProps): React.JSX.Element {
  return (
    <g className="pointer-events-none">
      <motion.path
        d="M-31-46L-3-72q3-3 6 0L31-46z"
        className="fill-tint-rose"
        initial={{ scaleY: 0 }}
        animate={{ scaleY: [0, 1, 1, 0] }}
        style={{ originY: 1 }}
        transition={{ duration: LETTER_DURATION_S, times: FLAP_TIMES }}
      />
      <NoteCard taps={taps} />
    </g>
  )
}

function NoteCard({ taps }: NoteProps): React.JSX.Element | null {
  const t = useTranslate()
  const noteId = NOTE_IDS[(taps - 1) % NOTE_IDS.length]
  if (noteId === undefined) return null
  return (
    <g transform="translate(0 -24)">
      <motion.g
        initial={{ y: 0, scale: 0.45 }}
        animate={{ y: [0, 0, -72, -72, 0, 0], scale: [0.45, 0.45, 1, 1, 0.45, 0.45] }}
        transition={{ duration: LETTER_DURATION_S, times: CARD_TIMES, ease: 'easeInOut' }}
      >
        <rect
          x="-62"
          y="-19"
          width="124"
          height="38"
          rx="6"
          strokeWidth="1.5"
          className="fill-raised stroke-tint-rose"
        />
        <text textAnchor="middle" y="6" className="fill-hand font-hand text-[20px] font-bold">
          {t(noteId)}
        </text>
      </motion.g>
    </g>
  )
}
