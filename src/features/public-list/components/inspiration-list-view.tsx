'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { ExampleAddSheet } from '@/features/public-list/components/example-add-sheet'
import { ExampleListBanner } from '@/features/public-list/components/example-list-banner'
import { GiftFilterChips } from '@/features/public-list/components/gift-filter-chips'
import { PublicGifts } from '@/features/public-list/components/public-gifts'
import { PublicListHeader } from '@/features/public-list/components/public-list-header'
import { StartFromExampleSheet } from '@/features/public-list/components/start-from-example-sheet'
import { useExampleAdd } from '@/features/public-list/hooks/use-example-add'
import { useGiftFilter } from '@/features/public-list/hooks/use-gift-filter'
import { useStartFromExample } from '@/features/public-list/hooks/use-start-from-example'
import { translateListKicker } from '@/features/public-list/public-list'
import type { PublicList } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'

interface InspirationListViewProps {
  list: PublicList
  occasion: OccasionTypeSummaryParsed | null
}

export function InspirationListView({
  list,
  occasion,
}: InspirationListViewProps): React.JSX.Element {
  const t = useTranslate()
  const giftFilter = useGiftFilter(list.items)
  const exampleAdd = useExampleAdd(list.items)
  const startFromExample = useStartFromExample(list.id)
  const filterChips =
    list.items.length === 0 ? null : (
      <GiftFilterChips
        items={list.items}
        hasAvailableFilter={false}
        budget={giftFilter.budget}
        value={giftFilter.filter}
        onValueChange={giftFilter.selectFilter}
      />
    )
  const banner = { isStarting: startFromExample.isStarting, onStart: startFromExample.start }
  return (
    <div className="grid min-w-0 gap-3 pt-1 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-9 lg:pt-2">
      <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-6">
        <PublicListHeader
          list={{ title: list.title, description: list.description, eventDate: null }}
          occasion={occasion}
          kicker={translateListKicker({ isInspiration: true, occasion }, t)}
          progress={null}
          titleLevel="h1"
          filters={
            filterChips === null ? null : (
              <div className="mt-1.5 hidden lg:block">{filterChips}</div>
            )
          }
          className=""
        />
        <ExampleListBanner {...banner} className="hidden lg:flex" />
      </div>
      {filterChips === null ? null : <div className="lg:hidden">{filterChips}</div>}
      <PublicGifts
        list={list}
        paper={getOccasionPaper(occasion?.slug ?? null)}
        visibleItems={giftFilter.visibleItems}
        mode={{ kind: 'example', onAdd: exampleAdd.open }}
        onShowAll={giftFilter.showAll}
      />
      <ExampleListBanner {...banner} className="sticky bottom-4 z-10 lg:hidden" />
      {exampleAdd.listItem === null ? null : (
        <ExampleAddSheet
          listItem={exampleAdd.listItem}
          slug={list.slug}
          onClose={exampleAdd.close}
        />
      )}
      {startFromExample.isSheetOpen ? (
        <StartFromExampleSheet list={list} startFromExample={startFromExample} />
      ) : null}
    </div>
  )
}
