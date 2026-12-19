'use client'

import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

interface InMyListTagProps {
  className: string
}

export function InMyListTag({ className }: InMyListTagProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <span
      className={cn(
        'pointer-events-none rounded-pill bg-inverse px-2.5 py-1 text-xs font-bold text-on-inverse',
        className,
      )}
    >
      {t('browse.card.wanted')}
    </span>
  )
}
