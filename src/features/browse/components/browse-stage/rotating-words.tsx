'use client'

import { useTranslate } from '@/lib/i18n/use-translate'
import type { MessageId } from '@/lib/i18n/messages'

const FIRST_WORD_ID: MessageId = 'browse.arrival.word_housewarming'

const NEXT_WORD_IDS: readonly MessageId[] = [
  'browse.arrival.word_brother',
  'browse.arrival.word_has_everything',
  'browse.arrival.word_newcomer',
]

const LOOP_WORD_IDS: readonly MessageId[] = [...NEXT_WORD_IDS, FIRST_WORD_ID]

export function RotatingWords(): React.JSX.Element {
  const t = useTranslate()
  return (
    <span className="rotating-words font-hand text-[45px] font-bold tracking-normal text-category-accent lg:text-left lg:text-[80px]">
      <span>
        <span>{t(FIRST_WORD_ID)}</span>
        {LOOP_WORD_IDS.map((wordId) => (
          <span key={wordId} aria-hidden="true">
            {t(wordId)}
          </span>
        ))}
      </span>
    </span>
  )
}
