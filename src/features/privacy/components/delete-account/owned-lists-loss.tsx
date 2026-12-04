'use client'

import { OccasionIcon } from '@/components/shared/occasion-icon'
import { useOccasionTypes } from '@/features/lists/hooks/use-occasion-types'
import type { OwnedListLoss } from '@/features/privacy/account-deletion'
import { useTranslate } from '@/lib/i18n/use-translate'
import { OCCASION_PAPER_CLASS_NAMES, getOccasionPaper } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

interface OwnedListsLossProps {
  lists: readonly OwnedListLoss[]
  hasMoreLists: boolean
}

export function OwnedListsLoss({ lists, hasMoreLists }: OwnedListsLossProps): React.JSX.Element {
  const t = useTranslate()
  const occasionTypes = useOccasionTypes().data ?? []
  const findOccasionSlug = (occasionTypeId: string | null): string | null =>
    occasionTypes.find(({ id }) => id === occasionTypeId)?.slug ?? null
  return (
    <section className="flex flex-col gap-1 rounded-field bg-danger/10 px-3.5 py-3">
      <h3 className="font-sans text-small font-bold tracking-normal text-danger">
        {t('privacy.delete.owned_lists_title', { count: lists.length })}
      </h3>
      <ul>
        {lists.map((list) => (
          <OwnedListRow
            key={list.id}
            list={list}
            occasionSlug={findOccasionSlug(list.occasionTypeId)}
          />
        ))}
      </ul>
      {hasMoreLists ? (
        <p className="text-small text-muted-foreground">{t('privacy.delete.more_lists')}</p>
      ) : null}
      <p className="text-[13px] leading-[18px] text-muted-foreground">
        {t('privacy.delete.owned_lists_note')}
      </p>
    </section>
  )
}

interface OwnedListRowProps {
  list: OwnedListLoss
  occasionSlug: string | null
}

function OwnedListRow({ list, occasionSlug }: OwnedListRowProps): React.JSX.Element {
  const t = useTranslate()
  const paper = getOccasionPaper(occasionSlug)
  return (
    <li className="flex items-center gap-2.5 py-2">
      <span
        className={cn(
          'flex size-[30px] shrink-0 items-center justify-center rounded-[9px] text-ink',
          OCCASION_PAPER_CLASS_NAMES[paper].paper,
        )}
      >
        <OccasionIcon shape={OCCASION_SHAPE_BY_PAPER[paper]} className="size-[18px]" />
      </span>
      <span className="min-w-0 flex-1 text-small font-bold break-words">{list.title}</span>
      <span className="shrink-0 text-xs text-muted-foreground">
        {list.memberCount > 0
          ? t('privacy.delete.owned_list_shared', { count: list.memberCount })
          : t('privacy.delete.owned_list_private')}
      </span>
    </li>
  )
}
