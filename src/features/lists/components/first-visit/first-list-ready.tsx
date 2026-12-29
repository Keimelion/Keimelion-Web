'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import Link from 'next/link'
import { useEffect, useId, useRef } from 'react'
import { PlusIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { ListCard } from '@/features/lists/components/list-card'
import type { EditorItem } from '@/features/list-editor/list-editor'
import type { MyList } from '@/features/lists/my-lists'
import { buildListPath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { FirstVisitCard } from './first-visit-card'

const NO_GIFTS: readonly EditorItem[] = []

interface FirstListReadyProps {
  list: MyList
  occasion: OccasionTypeSummaryParsed | null
  isShared: boolean
}

export function FirstListReady({
  list,
  occasion,
  isShared,
}: FirstListReadyProps): React.JSX.Element {
  const t = useTranslate()
  const titleId = useId()
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    titleRef.current?.focus()
  }, [])
  return (
    <FirstVisitCard
      aria-labelledby={titleId}
      className="grid grid-cols-1 items-center gap-[22px] min-[1081px]:grid-cols-[400px_minmax(0,1fr)] min-[1081px]:gap-10"
    >
      <ul>
        <ListCard
          list={list}
          occasion={occasion}
          isJustCreated
          isShared={isShared}
          gifts={NO_GIFTS}
        />
      </ul>
      <div>
        <div className="flex flex-wrap items-baseline gap-x-3.5">
          <h2
            ref={titleRef}
            id={titleId}
            tabIndex={-1}
            className="text-[27px] leading-8 outline-none min-[761px]:text-[34px] min-[761px]:leading-10"
          >
            {t('lists.first_visit.ready_title')}
          </h2>
          <p className="font-hand text-2xl leading-7 font-bold text-hand min-[761px]:text-[28px] min-[761px]:leading-8">
            {t('lists.first_visit.ready_kicker')}
          </p>
        </div>
        <p className="mt-2 mb-5 text-[17px] leading-[25px] text-muted-foreground">
          {t('lists.first_visit.ready_body')}
        </p>
        <Button asChild className="min-h-14 px-7 text-[17px]">
          <Link href={buildListPath(list.id)}>
            <PlusIcon />
            {t('lists.first_visit.ready_add_gift')}
          </Link>
        </Button>
      </div>
    </FirstVisitCard>
  )
}
