'use client'

import type {
  InspirationListSummaryParsed,
  OccasionTypeSummaryParsed,
} from '@keimelion/sdk/schemas'
import { ExampleCard } from '@/features/examples/components/example-card'
import { OtherExamples } from '@/features/examples/components/other-examples'
import { SelectionBar } from '@/features/examples/components/selection-bar'
import { useGiftSelection } from '@/features/examples/hooks/use-gift-selection'
import { useMyListsLibrary } from '@/features/lists/hooks/use-my-lists-library'
import { ExampleAddSheet } from '@/features/public-list/components/example-add-sheet'
import { GiftFilterChips } from '@/features/public-list/components/gift-filter-chips'
import { PublicGifts } from '@/features/public-list/components/public-gifts'
import { StartFromExampleSheet } from '@/features/public-list/components/start-from-example-sheet'
import { useExampleAdd } from '@/features/public-list/hooks/use-example-add'
import { useGiftFilter } from '@/features/public-list/hooks/use-gift-filter'
import { useStartFromExample } from '@/features/public-list/hooks/use-start-from-example'
import type { PublicList } from '@/features/public-list/public-list'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'

interface ExampleListViewProps {
  list: PublicList
  occasion: OccasionTypeSummaryParsed | null
  otherExamples: readonly InspirationListSummaryParsed[]
}

export function ExampleListView({
  list,
  occasion,
  otherExamples,
}: ExampleListViewProps): React.JSX.Element {
  const { listIdsByItemId } = useMyListsLibrary()
  const giftFilter = useGiftFilter(list.items)
  const exampleAdd = useExampleAdd(list.items)
  const startFromExample = useStartFromExample(list.id)
  const selection = useGiftSelection(list.items.map(({ id }) => id))
  const selectedItems = list.items.filter(({ id }) => selection.selectedIds.has(id))
  return (
    <div className="grid min-w-0 gap-4 pt-1 lg:grid-cols-[340px_minmax(0,1fr)] lg:items-start lg:gap-9 lg:pt-2">
      <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-6">
        <ExampleCard
          list={list}
          occasion={occasion}
          isSelecting={selection.isSelecting}
          isStarting={startFromExample.isStarting}
          onStart={startFromExample.open}
          onChooseGifts={() => {
            if (selection.isSelecting) {
              selection.stop()
              return
            }
            selection.start(null)
          }}
        />
        <div className="hidden lg:block">
          <OtherExamples examples={otherExamples} />
        </div>
      </div>
      <div className="flex min-w-0 flex-col gap-4">
        {list.items.length === 0 ? null : (
          <GiftFilterChips
            items={list.items}
            hasAvailableFilter={false}
            budget={giftFilter.budget}
            value={giftFilter.filter}
            onValueChange={giftFilter.selectFilter}
          />
        )}
        <PublicGifts
          list={list}
          paper={getOccasionPaper(occasion?.slug ?? null)}
          visibleItems={giftFilter.visibleItems}
          mode={{
            kind: 'example',
            isInMyLists: ({ itemId }) => listIdsByItemId.has(itemId),
            selection: selection.isSelecting
              ? {
                  selectedIds: selection.selectedIds,
                  onToggle: ({ id }) => {
                    selection.toggle(id)
                  },
                }
              : null,
            onAdd: exampleAdd.open,
            onLongPress: ({ id }) => {
              selection.start(id)
            },
          }}
          onShowAll={giftFilter.showAll}
        />
        {selection.isSelecting ? (
          <SelectionBar
            slug={list.slug}
            selectedItems={selectedItems}
            isAllSelected={selectedItems.length === list.items.length}
            onSelectAll={selection.selectAll}
            onCancel={selection.stop}
          />
        ) : null}
      </div>
      <div className="lg:hidden">
        <OtherExamples examples={otherExamples} />
      </div>
      {exampleAdd.listItem === null ? null : (
        <ExampleAddSheet
          listItem={exampleAdd.listItem}
          slug={list.slug}
          onClose={exampleAdd.close}
        />
      )}
      {startFromExample.isSheetOpen ? (
        <StartFromExampleSheet
          list={list}
          occasion={occasion}
          startFromExample={startFromExample}
        />
      ) : null}
    </div>
  )
}
