'use client'

import type { UseQueryResult } from '@tanstack/react-query'
import { useState } from 'react'
import { Card } from '@/components/ui/card'
import type { AddGiftIntent } from '@/features/add-gift/add-gift'
import { EditGiftDialog } from '@/features/add-gift/components/edit-gift-dialog'
import { useEditedItem } from '@/features/item-sheet/hooks/use-edited-item'
import { useRemoveListItem } from '@/features/item-sheet/hooks/use-remove-list-item'
import { EditorEmptyState } from '@/features/list-editor/components/editor-empty-state'
import { ExtensionTip } from '@/features/list-editor/components/extension-tip'
import { ItemsActions } from '@/features/list-editor/components/items-actions'
import { ItemsList } from '@/features/list-editor/components/items-list'
import { ItemsSkeleton } from '@/features/list-editor/components/items-skeleton'
import { ListEditorLoadError } from '@/features/list-editor/components/list-editor-load-error'
import { RemoveItemDialog } from '@/features/list-editor/components/remove-item-dialog'
import { useArrivedItemIds } from '@/features/list-editor/hooks/use-arrived-item-ids'
import { useExtensionTip } from '@/features/list-editor/hooks/use-extension-tip'
import { useReorderItems } from '@/features/list-editor/hooks/use-reorder-items'
import { countEditors } from '@/features/collaboration/list-members'
import type { EditorItems, EditorList } from '@/features/list-editor/list-editor'
import { isAddedByHand } from '@/features/public-list/public-list'
import type { EditorItem } from '@/features/list-editor/list-editor'
import { getExtensionStoreUrl } from '@/lib/extension-store'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'

interface EditItemsProps extends FirstGiftContext {
  list: EditorList
  paper: OccasionPaper
  items: readonly EditorItem[] | undefined
  itemsQuery: UseQueryResult<EditorItems>
  onAddGift: (intent: AddGiftIntent) => void
  onShare: () => void
}

interface FirstGiftContext {
  occasionSlug: string | null
  currentUserId: string
}

export function EditItems({
  list,
  paper,
  items,
  itemsQuery,
  currentUserId,
  occasionSlug,
  onAddGift,
  onShare,
}: EditItemsProps): React.JSX.Element {
  if (items !== undefined) {
    return (
      <LoadedItems
        list={list}
        paper={paper}
        items={items}
        currentUserId={currentUserId}
        occasionSlug={occasionSlug}
        onAddGift={onAddGift}
        onShare={onShare}
      />
    )
  }
  if (itemsQuery.isError) {
    return (
      <Card className="rounded-[28px] p-4 shadow-float">
        <ListEditorLoadError
          error={itemsQuery.error}
          isRetrying={itemsQuery.isFetching}
          onRetry={() => void itemsQuery.refetch()}
        />
      </Card>
    )
  }
  return <ItemsSkeleton />
}

interface LoadedItemsProps extends FirstGiftContext {
  list: EditorList
  paper: OccasionPaper
  items: readonly EditorItem[]
  onAddGift: (intent: AddGiftIntent) => void
  onShare: () => void
}

function LoadedItems({
  list,
  paper,
  items,
  currentUserId,
  occasionSlug,
  onAddGift,
  onShare,
}: LoadedItemsProps): React.JSX.Element {
  const isDesktop = useIsDesktopViewport()
  const [isGivenShown, setIsGivenShown] = useState(false)
  const arrivedItemIds = useArrivedItemIds(items)
  const hasArrivedByHand = items.some(
    (listItem) => arrivedItemIds.has(listItem.id) && isAddedByHand(listItem),
  )
  const storeUrl = getExtensionStoreUrl()
  const extensionTip = useExtensionTip(isDesktop && hasArrivedByHand && storeUrl !== null)
  return (
    <>
      {items.length === 0 ? (
        <EditorEmptyState
          list={list}
          occasionSlug={occasionSlug}
          currentUserId={currentUserId}
          onAddGift={onAddGift}
        />
      ) : (
        <>
          <ItemsActions
            isGivenShown={isGivenShown}
            onGivenShownChange={setIsGivenShown}
            onAddGift={onAddGift}
            onShare={onShare}
          />
          <EditableItems
            list={list}
            paper={paper}
            items={items}
            isGivenShown={isGivenShown}
            arrivedItemIds={arrivedItemIds}
          />
        </>
      )}
      {storeUrl === null ? null : (
        <ExtensionTip
          storeUrl={storeUrl}
          isOpen={extensionTip.isOpen}
          onClose={extensionTip.close}
        />
      )}
    </>
  )
}

interface EditableItemsProps {
  list: EditorList
  paper: OccasionPaper
  items: readonly EditorItem[]
  isGivenShown: boolean
  arrivedItemIds: ReadonlySet<string>
}

function EditableItems({
  list,
  paper,
  items,
  isGivenShown,
  arrivedItemIds,
}: EditableItemsProps): React.JSX.Element {
  const { reorderItems } = useReorderItems(list.id)
  const { editedItem, edit, close } = useEditedItem(items)
  const [removedItem, setRemovedItem] = useState<EditorItem | null>(null)
  const removeListItem = useRemoveListItem(list.id)
  return (
    <>
      <ItemsList
        items={items}
        paper={paper}
        isGivenShown={isGivenShown}
        hasAuthorColumn={countEditors(list) > 1}
        arrivedItemIds={arrivedItemIds}
        onReorder={reorderItems}
        onOpenItem={edit}
        onRemoveItem={setRemovedItem}
      />
      {editedItem === null ? null : (
        <EditGiftDialog
          key={editedItem.id}
          list={list}
          listItem={editedItem}
          onClose={close}
          onRemove={() => {
            close()
            setRemovedItem(editedItem)
          }}
        />
      )}
      <RemoveItemDialog
        listItem={removedItem}
        onClose={() => {
          setRemovedItem(null)
        }}
        onConfirm={(listItem) => {
          setRemovedItem(null)
          removeListItem(listItem)
        }}
      />
    </>
  )
}
