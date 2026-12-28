'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { OccasionIcon } from '@/components/shared/occasion-icon'
import type { PublicList } from '@/features/public-list/public-list'
import { fromCalendarDate } from '@/lib/calendar-date'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'
import { cn } from '@/lib/utils'

interface PublicListRecapProps {
  list: Pick<PublicList, 'title' | 'eventDate'>
  occasion: OccasionTypeSummaryParsed | null
  isShown: boolean
}

export function PublicListRecap({
  list,
  occasion,
  isShown,
}: PublicListRecapProps): React.JSX.Element {
  const t = useTranslate()
  const details = [
    occasion?.label ?? null,
    list.eventDate === null
      ? null
      : t('public_list.header.date_long', {
          date: fromCalendarDate(new Date(list.eventDate)).getTime(),
        }),
  ].filter((detail) => detail !== null)
  return (
    <div
      aria-hidden="true"
      data-testid="public-list-recap"
      className={cn(
        '-mb-2.5 hidden transition-[grid-template-rows,opacity,visibility] duration-400 ease-soft-out lg:grid',
        isShown ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0',
      )}
    >
      <div className="flex min-h-0 flex-col overflow-hidden">
        {details.length === 0 ? null : (
          <p className="flex items-center gap-2 pb-2 font-mono text-label uppercase">
            <OccasionIcon
              shape={OCCASION_SHAPE_BY_PAPER[getOccasionPaper(occasion?.slug ?? null)]}
              className="size-4 shrink-0"
            />
            {details.join(t('common.separator'))}
          </p>
        )}
        <p className="line-clamp-3 font-display text-[26px] leading-[30px] font-extrabold tracking-[-0.035em] wrap-anywhere">
          {list.title}
        </p>
        <span className="h-3 shrink-0" />
      </div>
    </div>
  )
}
