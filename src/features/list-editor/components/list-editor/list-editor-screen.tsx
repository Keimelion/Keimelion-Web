'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import type { UseQueryResult } from '@tanstack/react-query'
import { useState } from 'react'
import { Tabs, TabsContent } from '@/components/ui/tabs'
import { AddGiftIntents } from '@/features/add-gift/add-gift'
import type { AddGiftIntent } from '@/features/add-gift/add-gift'
import { AddGiftDialog } from '@/features/add-gift/components/add-gift-dialog'
import { usePasteAnywhere } from '@/features/add-gift/hooks/use-paste-anywhere'
import { useVisibleListItems } from '@/features/item-sheet/hooks/use-remove-list-item'
import { LeaveListMenu } from '@/features/collaboration/components/leave-list-menu'
import { ListCollaboration } from '@/features/collaboration/components/list-collaboration'
import { EditListDialog } from '@/features/list-editor/components/edit-list-dialog'
import { EditView } from '@/features/list-editor/components/edit-view'
import { EditorToolbar } from '@/features/list-editor/components/editor-toolbar'
import { GuestPreview } from '@/features/list-editor/components/guest-preview'
import { ItemsSkeleton } from '@/features/list-editor/components/items-skeleton'
import { ListEditorLoadError } from '@/features/list-editor/components/list-editor-load-error'
import { SharePanelSlot } from '@/features/list-editor/components/share-panel-slot'
import { useListItems } from '@/features/list-editor/hooks/use-list-items'
import { EditorModes, EditorRoles } from '@/features/list-editor/list-editor'
import { useRememberLastUsedList } from '@/features/lists/hooks/use-remember-last-used-list'
import { ShareDialogHost, ShareDialogs } from '@/features/share/components/share-dialog-host'
import type { ShareDialog } from '@/features/share/components/share-dialog-host'
import type {
  EditorItems,
  EditorList,
  EditorMode,
  EditorRole,
} from '@/features/list-editor/list-editor'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'

interface ListEditorScreenProps {
  list: EditorList
  currentUserId: string
  role: EditorRole
  occasion: OccasionTypeSummaryParsed | null
  isJustCreated: boolean
}

export function ListEditorScreen({
  list,
  currentUserId,
  role,
  occasion,
  isJustCreated,
}: ListEditorScreenProps): React.JSX.Element {
  const [mode, setMode] = useState<EditorMode>(EditorModes.EDIT)
  const [addGiftIntent, setAddGiftIntent] = useState<AddGiftIntent | null>(null)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isUnfolding, setIsUnfolding] = useState(isJustCreated)
  const [shareDialog, setShareDialog] = useState<ShareDialog | null>(null)
  const itemsQuery = useListItems(list.id)
  const isDesktop = useIsDesktopViewport()
  const paper = getOccasionPaper(occasion?.slug ?? null)
  useRememberLastUsedList(currentUserId, list.id)
  usePasteAnywhere(
    isDesktop &&
      mode === EditorModes.EDIT &&
      addGiftIntent === null &&
      !isEditOpen &&
      shareDialog === null,
    (sourceUrl) => {
      setAddGiftIntent({ type: AddGiftIntents.LINK, sourceUrl })
    },
  )
  return (
    <Tabs
      value={mode}
      onValueChange={(value) => {
        setIsUnfolding(false)
        setMode(value === EditorModes.GUEST_VIEW ? EditorModes.GUEST_VIEW : EditorModes.EDIT)
      }}
      className="flex min-w-0 flex-col gap-2 pt-2 lg:gap-4 lg:pt-7"
    >
      <EditorToolbar
        listTitle={list.title}
        moreMenu={
          role === EditorRoles.EDITOR ? (
            <LeaveListMenu listId={list.id} listTitle={list.title} />
          ) : null
        }
        onEditDetails={() => {
          setIsEditOpen(true)
        }}
        onShare={() => {
          setShareDialog(ShareDialogs.LINK)
        }}
      />
      <div className="grid min-w-0 gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0">
          <TabsContent value={EditorModes.EDIT} className="mt-0">
            <EditView
              list={list}
              occasion={occasion}
              role={role}
              itemsQuery={itemsQuery}
              isUnfolding={isUnfolding}
              onAddGift={setAddGiftIntent}
            />
          </TabsContent>
          <TabsContent value={EditorModes.GUEST_VIEW} className="mt-0">
            <GuestItems list={list} occasion={occasion} itemsQuery={itemsQuery} />
          </TabsContent>
        </div>
        <SharePanelSlot
          list={list}
          role={role}
          currentUserId={currentUserId}
          paper={paper}
          onOpenQrCode={() => {
            setShareDialog(ShareDialogs.QR_CODE)
          }}
        />
      </div>
      {addGiftIntent === null ? null : (
        <AddGiftDialog
          list={list}
          intent={addGiftIntent}
          onClose={() => {
            setAddGiftIntent(null)
          }}
        />
      )}
      <ShareDialogHost
        openDialog={shareDialog}
        list={list}
        role={role}
        occasionSlug={occasion?.slug ?? null}
        collaboration={
          <ListCollaboration list={list} role={role} currentUserId={currentUserId} paper={paper} />
        }
        onOpenDialog={setShareDialog}
        onClose={() => {
          setShareDialog(null)
        }}
      />
      {isEditOpen ? (
        <EditListDialog
          list={list}
          role={role}
          onClose={() => {
            setIsEditOpen(false)
          }}
        />
      ) : null}
    </Tabs>
  )
}

interface GuestItemsProps {
  list: EditorList
  occasion: OccasionTypeSummaryParsed | null
  itemsQuery: UseQueryResult<EditorItems>
}

function GuestItems({ list, occasion, itemsQuery }: GuestItemsProps): React.JSX.Element {
  const items = useVisibleListItems(list.id, itemsQuery.data?.items)
  if (items !== undefined) {
    return <GuestPreview list={list} occasion={occasion} items={items} />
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
