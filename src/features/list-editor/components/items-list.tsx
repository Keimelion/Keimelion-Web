'use client'

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import type { Announcements, DragEndEvent, UniqueIdentifier } from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { useId } from 'react'
import { ItemRow } from '@/features/list-editor/components/item-row'
import type { PublicListItem } from '@/features/public-list/public-list'
import type { TranslateFn } from '@/lib/i18n/use-translate'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

const POINTER_ACTIVATION_DISTANCE_PX = 4

interface ItemsListProps {
  items: readonly PublicListItem[]
  paper: OccasionPaper
  isGivenShown: boolean
  arrivedItemIds: ReadonlySet<string>
  onReorder: (orderedItems: readonly PublicListItem[], movedItemId: string) => void
  onOpenItem: (listItemId: string) => void
  onRemoveItem: (listItem: PublicListItem) => void
}

export function ItemsList({
  items,
  paper,
  isGivenShown,
  arrivedItemIds,
  onReorder,
  onOpenItem,
  onRemoveItem,
}: ItemsListProps): React.JSX.Element {
  const t = useTranslate()
  const dndContextId = useId()
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: POINTER_ACTIVATION_DISTANCE_PX },
    }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const itemIds = items.map(({ id }) => id)

  function handleDragEnd({ active, over }: DragEndEvent): void {
    if (over === null || active.id === over.id) return
    const fromIndex = itemIds.indexOf(String(active.id))
    const toIndex = itemIds.indexOf(String(over.id))
    if (fromIndex === -1 || toIndex === -1) return
    onReorder(arrayMove([...items], fromIndex, toIndex), String(active.id))
  }

  return (
    <DndContext
      id={dndContextId}
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
      accessibility={{
        announcements: buildAnnouncements(items, t),
        screenReaderInstructions: { draggable: t('lists.editor.reorder_instructions') },
      }}
    >
      <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
        <ul aria-label={t('lists.editor.items_label')} className="flex min-w-0 flex-col gap-2">
          {items.map((listItem) => (
            <ItemRow
              key={listItem.id}
              listItem={listItem}
              paper={paper}
              isGivenShown={isGivenShown}
              hasJustArrived={arrivedItemIds.has(listItem.id)}
              onOpen={() => {
                onOpenItem(listItem.id)
              }}
              onRemove={() => {
                onRemoveItem(listItem)
              }}
            />
          ))}
        </ul>
      </SortableContext>
    </DndContext>
  )
}

function buildAnnouncements(items: readonly PublicListItem[], t: TranslateFn): Announcements {
  const total = items.length
  const describe = (id: UniqueIdentifier): { name: string; position: number } => {
    const position = items.findIndex((listItem) => listItem.id === id)
    return { name: items[position]?.name ?? '', position: position + 1 }
  }
  return {
    onDragStart: ({ active }) =>
      t('lists.editor.reorder_picked', { name: describe(active.id).name }),
    onDragOver: ({ active, over }) =>
      over === null
        ? undefined
        : t('lists.editor.reorder_over', {
            name: describe(active.id).name,
            position: describe(over.id).position,
            total,
          }),
    onDragEnd: ({ active, over }) =>
      over === null
        ? t('lists.editor.reorder_cancelled', { name: describe(active.id).name })
        : t('lists.editor.reorder_dropped', {
            name: describe(active.id).name,
            position: describe(over.id).position,
            total,
          }),
    onDragCancel: ({ active }) =>
      t('lists.editor.reorder_cancelled', { name: describe(active.id).name }),
  }
}
