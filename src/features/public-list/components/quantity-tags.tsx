'use client'

import { BowIcon } from '@/components/icons'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

const MAX_DRAWN_TAGS = 6

interface QuantityTagsProps {
  wanted: number
  remaining: number
  className: string
}

export function QuantityTags({
  wanted,
  remaining,
  className,
}: QuantityTagsProps): React.JSX.Element {
  const t = useTranslate()
  const given = wanted - remaining
  return (
    <p className={cn('flex min-w-0 flex-wrap items-center gap-1', className)}>
      {wanted > MAX_DRAWN_TAGS ? (
        <span className="sr-only">{t('public_list.item.given', { given, wanted })}</span>
      ) : (
        <span
          role="img"
          aria-label={t('public_list.item.given', { given, wanted })}
          className="inline-flex gap-1"
        >
          {Array.from({ length: wanted }, (_tag, position) => (
            <QuantityTag key={position} isGiven={position < given} />
          ))}
        </span>
      )}
      {remaining === 0 ? null : (
        <span className="ml-1 text-xs font-bold">
          {t('public_list.item.left', { count: remaining })}
        </span>
      )}
    </p>
  )
}

interface QuantityTagProps {
  isGiven: boolean
}

function QuantityTag({ isGiven }: QuantityTagProps): React.JSX.Element {
  if (!isGiven) {
    return <span className="size-[22px] rounded-[7px] border-2 border-dashed border-rule" />
  }
  return (
    <span className="inline-flex size-[22px] items-center justify-center rounded-[7px] bg-paper-rose text-brand">
      <BowIcon className="size-3.5" />
    </span>
  )
}
