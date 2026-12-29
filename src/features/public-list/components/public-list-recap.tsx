'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { ListDetailsLine } from '@/features/public-list/components/list-details-line'
import type { PublicList } from '@/features/public-list/public-list'
import { cn } from '@/lib/utils'

interface PublicListRecapProps {
  list: Pick<PublicList, 'title' | 'eventDate'>
  occasion: Pick<OccasionTypeSummaryParsed, 'slug' | 'label'> | null
  isShown: boolean
  className?: string | undefined
}

export function PublicListRecap({
  list,
  occasion,
  isShown,
  className,
}: PublicListRecapProps): React.JSX.Element {
  return (
    <div
      aria-hidden="true"
      data-testid="public-list-recap"
      className={cn(
        '-mb-2.5 hidden transition-[grid-template-rows,opacity,visibility] duration-400 ease-soft-out lg:grid',
        isShown ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0',
        className,
      )}
    >
      <div className="flex min-h-0 flex-col overflow-hidden">
        <ListDetailsLine
          occasion={occasion}
          eventDate={list.eventDate}
          dateLabelId="public_list.header.date_long"
          className="flex items-center gap-2 pb-2 font-mono text-label uppercase [&_svg]:size-4 [&_svg]:shrink-0"
        />
        <p className="line-clamp-3 font-display text-[26px] leading-[30px] font-extrabold tracking-[-0.035em] wrap-anywhere">
          {list.title}
        </p>
        <span className="h-3 shrink-0" />
      </div>
    </div>
  )
}
