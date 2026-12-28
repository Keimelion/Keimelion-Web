'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { useState } from 'react'
import { AddGiftIntents } from '@/features/add-gift/add-gift'
import type { AddGiftIntent } from '@/features/add-gift/add-gift'
import { AddGiftDialog } from '@/features/add-gift/components/add-gift-dialog'
import { usePasteAnywhere } from '@/features/add-gift/hooks/use-paste-anywhere'
import { ListCollaboration } from '@/features/collaboration/components/list-collaboration'
import { EditListDialog } from '@/features/list-editor/components/edit-list-dialog'
import { EditItems } from '@/features/list-editor/components/edit-items'
import { EditorHeader } from '@/features/list-editor/components/editor-header'
import { EDITOR_COLUMNS_CLASS_NAME } from '@/features/list-editor/components/editor-layout'
import { SharePanelSlot } from '@/features/list-editor/components/share-panel-slot'
import { useListItems } from '@/features/list-editor/hooks/use-list-items'
import { useVisibleListItems } from '@/features/item-sheet/hooks/use-remove-list-item'
import { useRememberLastUsedList } from '@/features/lists/hooks/use-remember-last-used-list'
import { ShareDialogHost, ShareDialogs } from '@/features/share/components/share-dialog-host'
import type { ShareDialog } from '@/features/share/components/share-dialog-host'
import type { EditorList, EditorRole } from '@/features/list-editor/list-editor'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'
import { useIsDesktopViewport } from '@/lib/use-is-desktop-viewport'

interface ListEditorScreenProps {
  list: EditorList
  currentUserId: string
  role: EditorRole
  occasion: OccasionTypeSummaryParsed | null
  isJustCreated: boolean
  initialAddLink: string | null
}

export function ListEditorScreen({
  list,
  currentUserId,
  role,
  occasion,
  isJustCreated,
  initialAddLink,
}: ListEditorScreenProps): React.JSX.Element {
  const [addGiftIntent, setAddGiftIntent] = useState<AddGiftIntent | null>(
    initialAddLink === null ? null : { type: AddGiftIntents.LINK, sourceUrl: initialAddLink },
  )
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [shareDialog, setShareDialog] = useState<ShareDialog | null>(null)
  const itemsQuery = useListItems(list.id)
  const items = useVisibleListItems(itemsQuery.data?.items)
  const isDesktop = useIsDesktopViewport()
  const paper = getOccasionPaper(occasion?.slug ?? null)
  useRememberLastUsedList(currentUserId, list.id)
  usePasteAnywhere(
    isDesktop && addGiftIntent === null && !isEditOpen && shareDialog === null,
    (sourceUrl) => {
      setAddGiftIntent({ type: AddGiftIntents.LINK, sourceUrl })
    },
  )
  const openShare = (): void => {
    setShareDialog(ShareDialogs.LINK)
  }
  return (
    <div className="flex min-w-0 flex-col">
      <EditorHeader
        list={list}
        occasion={occasion}
        itemCount={items?.length ?? null}
        isUnfolding={isJustCreated}
        hasShareButton={items === undefined || items.length === 0}
        onEdit={() => {
          setIsEditOpen(true)
        }}
        onShare={openShare}
      />
      <div className={EDITOR_COLUMNS_CLASS_NAME}>
        <div className="flex min-w-0 flex-col gap-3.5 lg:gap-4">
          <EditItems
            list={list}
            paper={paper}
            occasionSlug={occasion?.slug ?? null}
            items={items}
            itemsQuery={itemsQuery}
            currentUserId={currentUserId}
            onAddGift={setAddGiftIntent}
            onShare={openShare}
          />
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
    </div>
  )
}
