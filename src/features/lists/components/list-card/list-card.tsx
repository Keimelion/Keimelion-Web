'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { CalendarIcon } from '@/components/icons'
import { AvatarStack, AvatarStackSizes } from '@/components/shared/avatar-stack'
import { useSignedInUserId } from '@/features/auth/hooks/use-signed-in-user-id'
import type { EditorItem } from '@/features/list-editor/list-editor'
import { getListPeople } from '@/features/lists/my-lists'
import type { MyList } from '@/features/lists/my-lists'
import { VisibilityTag, VisibilityTagVariants } from '@/features/share/components/visibility-tag'
import { buildListPath } from '@/lib/app-paths'
import { readEventDay } from '@/lib/calendar-date'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper, OccasionPapers } from '@/lib/occasions/occasion-paper'
import { ListCardFrame } from './list-card-frame'
import { ListCardGifts } from './list-card-gifts'

const MAX_VISIBLE_PEOPLE = 4
const CURRENT_USER_PAPER = OccasionPapers.ROSE

interface ListCardProps {
  list: MyList
  occasion: OccasionTypeSummaryParsed | null
  isJustCreated: boolean
  isShared: boolean
  gifts: readonly EditorItem[] | null
}

export function ListCard({
  list,
  occasion,
  isJustCreated,
  isShared,
  gifts,
}: ListCardProps): React.JSX.Element {
  const [firstPerson] = getListPeople(list, getOccasionPaper(occasion?.slug ?? null))
  const owner = isShared && list.owner !== null ? (firstPerson ?? null) : null
  return (
    <ListCardFrame
      title={list.title}
      href={buildListPath(list.id)}
      occasion={occasion}
      eventDay={readEventDay(list.eventDate)}
      undatedHint={<AddDateHint />}
      owner={owner}
      corner={<VisibilityTag visibility={list.visibility} variant={VisibilityTagVariants.CARD} />}
      isJustCreated={isJustCreated}
    >
      <ListCardBody list={list} occasion={occasion} gifts={gifts} isJustCreated={isJustCreated} />
    </ListCardFrame>
  )
}

function AddDateHint(): React.JSX.Element {
  const t = useTranslate()
  return (
    <p className="flex items-center gap-[5px] text-[13px] leading-6 font-bold text-ink/80 dark:text-ink">
      <CalendarIcon className="size-3.5" />
      {t('lists.card.add_date')}
    </p>
  )
}

interface ListCardBodyProps {
  list: MyList
  occasion: OccasionTypeSummaryParsed | null
  gifts: readonly EditorItem[] | null
  isJustCreated: boolean
}

function ListCardBody({
  list,
  occasion,
  gifts,
  isJustCreated,
}: ListCardBodyProps): React.JSX.Element {
  const t = useTranslate()
  const currentUserId = useSignedInUserId()
  const people = getListPeople(list, getOccasionPaper(occasion?.slug ?? null)).map((person) =>
    person.id === currentUserId ? { ...person, paper: CURRENT_USER_PAPER } : person,
  )
  return (
    <div className="flex min-h-16 items-center gap-3 px-5 pt-3.5 pb-4">
      {gifts === null ? null : <ListCardGifts gifts={gifts} isJustCreated={isJustCreated} />}
      <div className="ml-auto">
        <AvatarStack
          people={people}
          maxVisible={MAX_VISIBLE_PEOPLE}
          label={t('lists.card.people')}
          size={AvatarStackSizes.SM}
        />
      </div>
    </div>
  )
}
