'use client'

import type { ListVisibility } from '@keimelion/sdk/enums'
import { GlobeIcon, LockIcon } from '@/components/icons'
import { Tag, TagTones } from '@/components/shared/tag'
import { isListPublic } from '@/features/share/share'
import { useTranslate } from '@/lib/i18n/use-translate'

interface VisibilityTagProps {
  visibility: ListVisibility
}

export function VisibilityTag({ visibility }: VisibilityTagProps): React.JSX.Element {
  const t = useTranslate()
  const isPublic = isListPublic(visibility)
  const Icon = isPublic ? GlobeIcon : LockIcon
  return (
    <Tag
      tone={TagTones.NEUTRAL}
      className="inline-flex shrink-0 items-center gap-1 bg-inverse font-sans font-bold text-on-inverse"
    >
      <Icon className="size-3.5" />
      {t(isPublic ? 'share.visibility.public' : 'share.visibility.private')}
    </Tag>
  )
}
