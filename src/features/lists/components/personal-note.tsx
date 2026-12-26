'use client'

import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface PersonalNoteProps {
  note: string
  className?: string | undefined
}

export function PersonalNote({ note, className }: PersonalNoteProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <p
      className={cn(
        'font-hand text-xl leading-6 font-semibold text-hand-on-paper wrap-anywhere lg:text-2xl lg:leading-7',
        className,
      )}
    >
      {t('lists.personal_note.quote', { note })}
    </p>
  )
}
