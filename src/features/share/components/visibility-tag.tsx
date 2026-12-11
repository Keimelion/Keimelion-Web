'use client'

import type { ListVisibility } from '@keimelion/sdk/enums'
import { GlobeIcon, LockIcon } from '@/components/icons'
import { Tag, TagTones } from '@/components/shared/tag'
import { isListPublic } from '@/features/share/share'
import { useTranslate } from '@/lib/i18n/use-translate'
import { cn } from '@/lib/utils'

export const VisibilityTagVariants = {
  INLINE: 'inline',
  CARD: 'card',
} as const

export type VisibilityTagVariant =
  (typeof VisibilityTagVariants)[keyof typeof VisibilityTagVariants]

interface VisibilityTagProps {
  visibility: ListVisibility
  variant?: VisibilityTagVariant
}

export function VisibilityTag({
  visibility,
  variant = VisibilityTagVariants.INLINE,
}: VisibilityTagProps): React.JSX.Element {
  const t = useTranslate()
  const isPublic = isListPublic(visibility)
  const isOnCard = variant === VisibilityTagVariants.CARD
  const Icon = isPublic ? GlobeIcon : LockIcon
  return (
    <Tag
      tone={TagTones.NEUTRAL}
      className={cn(
        'inline-flex shrink-0 items-center gap-1 bg-inverse font-sans font-bold text-on-inverse',
        isOnCard && 'h-7 gap-1.5 px-[11px]',
        isOnCard && !isPublic && 'bg-raised text-ink',
      )}
    >
      <Icon className={isOnCard ? 'size-[13px]' : 'size-3.5'} />
      {t(isPublic ? 'share.visibility.public' : 'share.visibility.private')}
    </Tag>
  )
}
