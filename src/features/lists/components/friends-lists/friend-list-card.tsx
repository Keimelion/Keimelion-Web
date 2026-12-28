'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { CloseButton } from '@/components/ui/close-button'
import { ListCardFrame, ListCardGifts } from '@/features/lists/components/list-card'
import { getViewedListOwner } from '@/features/lists/viewed-lists'
import type { ViewedList } from '@/features/lists/viewed-lists'
import { buildPublicListPath } from '@/lib/app-paths'
import { readEventDay } from '@/lib/calendar-date'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'

interface FriendListCardProps {
  list: ViewedList
  occasion: OccasionTypeSummaryParsed | null
  onRemove: (list: ViewedList) => void
}

export function FriendListCard({
  list,
  occasion,
  onRemove,
}: FriendListCardProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <ListCardFrame
      title={list.title}
      href={buildPublicListPath(list.slug)}
      occasion={occasion}
      eventDay={readEventDay(list.eventDate)}
      undatedHint={null}
      owner={getViewedListOwner(list, getOccasionPaper(occasion?.slug ?? null))}
      corner={
        <CloseButton
          label={t('lists.friends.remove', { list: list.title })}
          className="relative z-20 -my-1.5 -mr-2"
          onClick={() => {
            onRemove(list)
          }}
        />
      }
      isJustCreated={false}
    >
      <div className="flex min-h-16 items-center px-5 pt-3.5 pb-4">
        <ListCardGifts gifts={list.items} isJustCreated={false} />
      </div>
    </ListCardFrame>
  )
}
