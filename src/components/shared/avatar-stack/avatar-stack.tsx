'use client'

import { AvatarPhoto } from '@/components/shared/avatar-photo'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getInitial } from '@/lib/initial'
import { OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

export const AvatarStackSizes = {
  XS: 'xs',
  SM: 'sm',
  MD: 'md',
} as const

export type AvatarStackSize = (typeof AvatarStackSizes)[keyof typeof AvatarStackSizes]

interface AvatarSizeStyle {
  avatar: string
  initial: string
  counter: string
}

const AVATAR_SIZE_STYLES: Readonly<Record<AvatarStackSize, AvatarSizeStyle>> = {
  [AvatarStackSizes.XS]: { avatar: 'size-[22px]', initial: 'text-[9px]', counter: 'text-[9px]' },
  [AvatarStackSizes.SM]: { avatar: 'size-7', initial: 'text-xs', counter: 'text-[11px]' },
  [AvatarStackSizes.MD]: { avatar: 'size-8', initial: 'text-[15px]', counter: 'text-[13px]' },
}

export interface AvatarPerson {
  id: string
  name: string
  paper: OccasionPaper
  photoUrl: string | null
}

interface AvatarStackProps {
  people: readonly AvatarPerson[]
  maxVisible: number
  label: string
  size?: AvatarStackSize
}

export function AvatarStack({
  people,
  maxVisible,
  label,
  size = AvatarStackSizes.MD,
}: AvatarStackProps): React.JSX.Element {
  const t = useTranslate()
  const sizeStyle = AVATAR_SIZE_STYLES[size]
  const visiblePeople = people.slice(0, maxVisible)
  const hiddenCount = people.length - visiblePeople.length
  return (
    <ul aria-label={label} className="flex items-center">
      {visiblePeople.map((person) => (
        <li key={person.id} className="-ml-2 first:ml-0">
          <Avatar className={sizeStyle.avatar}>
            <AvatarPhoto src={person.photoUrl} />
            <AvatarFallback
              className={cn(sizeStyle.initial, OCCASION_PAPER_CLASS_NAMES[person.paper].paper)}
            >
              <span aria-hidden="true">{getInitial(person.name)}</span>
            </AvatarFallback>
            <span className="sr-only">{person.name}</span>
          </Avatar>
        </li>
      ))}
      {hiddenCount > 0 ? (
        <li className="-ml-2">
          <Avatar className={sizeStyle.avatar}>
            <AvatarFallback className={sizeStyle.counter}>
              <span aria-hidden="true">
                {t('common.avatar_stack.more', { count: hiddenCount })}
              </span>
              <span className="sr-only">
                {t('common.avatar_stack.more_label', { count: hiddenCount })}
              </span>
            </AvatarFallback>
          </Avatar>
        </li>
      ) : null}
    </ul>
  )
}
