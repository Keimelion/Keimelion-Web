'use client'

import { AddAccesses, useAddAccess } from '@/features/browse/hooks/use-add-access'
import { GiftAddSheet } from '@/features/inspiration/components/gift-add-sheet'
import { InspirationGifts } from '@/features/inspiration/components/inspiration-gifts'
import { ListActions } from '@/features/inspiration/components/list-actions'
import type { ListActionsState } from '@/features/inspiration/components/list-actions'
import { ListBar } from '@/features/inspiration/components/list-bar'
import { ListSummaryCard } from '@/features/inspiration/components/list-summary-card'
import { SelectionBar } from '@/features/inspiration/components/selection-bar'
import { StartListSheet } from '@/features/inspiration/components/start-list-sheet'
import { useGiftAdd } from '@/features/inspiration/hooks/use-gift-add'
import { useGiftSelection } from '@/features/inspiration/hooks/use-gift-selection'
import { useStartList } from '@/features/inspiration/hooks/use-start-list'
import type { InspirationOccasion } from '@/features/inspiration/inspiration'
import { useMyListsLibrary } from '@/features/lists/hooks/use-my-lists-library'
import type { PublicList } from '@/features/public-list/public-list'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'
import { useIsScrolledPast } from '@/lib/use-is-scrolled-past'

interface InspirationListViewProps {
  list: PublicList
  occasion: InspirationOccasion | null
  cover: React.ReactNode
  heading: React.ReactNode
  description: React.ReactNode
}

export function InspirationListView({
  list,
  occasion,
  cover,
  heading,
  description,
}: InspirationListViewProps): React.JSX.Element {
  const isSignedIn = useAddAccess() !== AddAccesses.SIGNUP_GATE
  const { listIdsByItemId } = useMyListsLibrary()
  const giftAdd = useGiftAdd(list.items)
  const startList = useStartList(list.id)
  const selection = useGiftSelection(list.items.map(({ id }) => id))
  const actionsPosition = useIsScrolledPast<HTMLDivElement>()
  const giftsPosition = useIsScrolledPast<HTMLElement>()
  const selectedItems = list.items.filter(({ id }) => selection.selectedIds.has(id))
  const actions: ListActionsState = {
    hasGifts: list.items.length > 0,
    isSelecting: selection.isSelecting,
    isStarting: startList.isStarting,
    onStart: startList.open,
    onToggleSelection: () => {
      if (selection.isSelecting) {
        selection.stop()
        return
      }
      selection.start(null)
      giftsPosition.ref.current?.scrollIntoView({ block: 'start' })
    },
  }
  return (
    <>
      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,560fr)_minmax(0,248fr)_minmax(0,400fr)] lg:grid-rows-[3fr_1fr_auto] lg:gap-x-10 lg:gap-y-5">
        <div className="lg:row-span-2 lg:row-start-1">{cover}</div>
        <div className="min-w-0 lg:col-span-2 lg:col-start-2 lg:row-start-1 lg:self-end">
          {heading}
        </div>
        {description === null ? null : (
          <div className="min-w-0 lg:col-span-2 lg:row-start-3 lg:max-w-tablet lg:pt-4">
            {description}
          </div>
        )}
        <div
          ref={actionsPosition.ref}
          className="min-w-0 lg:col-span-2 lg:col-start-2 lg:row-start-2 lg:self-start"
        >
          <ListActions actions={actions} />
        </div>
        <div className="hidden min-w-0 lg:col-start-3 lg:row-start-3 lg:block lg:pt-4">
          <ListSummaryCard items={list.items} />
        </div>
      </div>
      <section
        ref={giftsPosition.ref}
        className="flex scroll-mt-4 min-w-0 flex-col gap-4 lg:scroll-mt-24"
      >
        <InspirationGifts
          items={list.items}
          paper={getOccasionPaper(occasion?.slug ?? null)}
          mode={{
            selectedIds: selection.isSelecting ? selection.selectedIds : null,
            isInMyLists: ({ itemId }) => listIdsByItemId.has(itemId),
            onAdd: giftAdd.open,
            onToggle: selection.toggle,
            onStartSelection: selection.start,
          }}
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
      </section>
      <div className="lg:hidden">
        <ListSummaryCard items={list.items} />
      </div>
      {actionsPosition.isScrolledPast ? (
        <ListBar
          title={list.title}
          isSignedIn={isSignedIn}
          isHiddenOnMobile={selection.isSelecting || giftsPosition.isScrolledPast}
          actions={actions}
        />
      ) : null}
      {giftAdd.listItem === null ? null : (
        <GiftAddSheet listItem={giftAdd.listItem} slug={list.slug} onClose={giftAdd.close} />
      )}
      {startList.isSheetOpen ? (
        <StartListSheet list={list} occasion={occasion} startList={startList} />
      ) : null}
    </>
  )
}
