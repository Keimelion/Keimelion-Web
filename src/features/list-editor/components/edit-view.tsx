'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import type { UseQueryResult } from '@tanstack/react-query'
import { useState } from 'react'
import { PlusIcon } from '@/components/icons'
import { Button } from '@/components/ui/button'
import { DEFAULT_ADD_GIFT_INTENT } from '@/features/add-gift/add-gift'
import type { AddGiftIntent } from '@/features/add-gift/add-gift'
import { EditGiftDialog } from '@/features/add-gift/components/edit-gift-dialog'
import { useEditedItem } from '@/features/item-sheet/hooks/use-edited-item'
import {
  useRemoveListItem,
  useVisibleListItems,
} from '@/features/item-sheet/hooks/use-remove-list-item'
import { AddGiftFab } from '@/features/list-editor/components/add-gift-fab'
import { EditorEmptyState } from '@/features/list-editor/components/editor-empty-state'
import { EditorHeader } from '@/features/list-editor/components/editor-header'
import { ExtensionTip } from '@/features/list-editor/components/extension-tip'
import { ItemsList } from '@/features/list-editor/components/items-list'
import { ItemsSkeleton } from '@/features/list-editor/components/items-skeleton'
import { ListEditorLoadError } from '@/features/list-editor/components/list-editor-load-error'
import { RemoveItemDialog } from '@/features/list-editor/components/remove-item-dialog'
import { ShowGivenToggle } from '@/features/list-editor/components/show-given-toggle'
import { useArrivedItemIds } from '@/features/list-editor/hooks/use-arrived-item-ids'
import { useExtensionTip } from '@/features/list-editor/hooks/use-extension-tip'
import { useReorderItems } from '@/features/list-editor/hooks/use-reorder-items'
import { countEditors } from '@/features/collaboration/list-members'
import type { EditorItems, EditorList, EditorRole } from '@/features/list-editor/list-editor'
import { isAddedByHand } from '@/features/public-list/public-list'
import type { EditorItem } from '@/features/list-editor/list-editor'
import { getExtensionStoreUrl } from '@/lib/extension-store'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'

interface EditViewProps {
  list: EditorList
  occasion: OccasionTypeSummaryParsed | null
  role: EditorRole
  itemsQuery: UseQueryResult<EditorItems>
  currentUserId: string
  isUnfolding: boolean
  onEdit: () => void
  onAddGift: (intent: AddGiftIntent) => void
}

export function EditView({
  list,
  occasion,
  role,
  currentUserId,
  itemsQuery,
  isUnfolding,
  onEdit,
  onAddGift,
}: EditViewProps): React.JSX.Element {
  const items = useVisibleListItems(itemsQuery.data?.items)
  return (
    <div className="flex min-w-0 flex-col gap-3 lg:gap-4">
      <EditorHeader
        list={list}
        occasion={occasion}
        role={role}
        itemCount={items?.length ?? null}
        isUnfolding={isUnfolding}
        onEdit={onEdit}
      />
      <EditItems
        list={list}
        paper={getOccasionPaper(occasion?.slug ?? null)}
        occasionSlug={occasion?.slug ?? null}
        items={items}
        itemsQuery={itemsQuery}
        currentUserId={currentUserId}
        onAddGift={onAddGift}
      />
    </div>
  )
}

interface EditItemsProps extends FirstGiftContext {
  list: EditorList
  paper: OccasionPaper
  items: readonly EditorItem[] | undefined
  itemsQuery: UseQueryResult<EditorItems>
  onAddGift: (intent: AddGiftIntent) => void
}

interface FirstGiftContext {
  occasionSlug: string | null
  currentUserId: string
}

function EditItems({
  list,
  paper,
  items,
  itemsQuery,
  currentUserId,
  occasionSlug,
  onAddGift,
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
      />
    )
  }
  if (itemsQuery.isError) {
    return (
      <ListEditorLoadError
        error={itemsQuery.error}
        isRetrying={itemsQuery.isFetching}
        onRetry={() => void itemsQuery.refetch()}
      />
    )
  }
  return <ItemsSkeleton />
}

interface LoadedItemsProps extends FirstGiftContext {
  list: EditorList
  paper: OccasionPaper
  items: readonly EditorItem[]
  onAddGift: (intent: AddGiftIntent) => void
}

function LoadedItems({
  list,
  paper,
  items,
  currentUserId,
  occasionSlug,
  onAddGift,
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
          <ItemsToolbar
            isGivenShown={isGivenShown}
            onGivenShownChange={setIsGivenShown}
            onAddGift={onAddGift}
          />
          <EditableItems
            list={list}
            paper={paper}
            items={items}
            isGivenShown={isGivenShown}
            arrivedItemIds={arrivedItemIds}
          />
          <AddGiftFab onAddGift={onAddGift} />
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

interface ItemsToolbarProps {
  isGivenShown: boolean
  onGivenShownChange: (isGivenShown: boolean) => void
  onAddGift: (intent: AddGiftIntent) => void
}

function ItemsToolbar({
  isGivenShown,
  onGivenShownChange,
  onAddGift,
}: ItemsToolbarProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex min-w-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <Button
        className="hidden lg:inline-flex"
        onClick={() => {
          onAddGift(DEFAULT_ADD_GIFT_INTENT)
        }}
      >
        <PlusIcon />
        {t('lists.editor.add_gift')}
      </Button>
      <ShowGivenToggle isGivenShown={isGivenShown} onGivenShownChange={onGivenShownChange} />
    </div>
  )
}
