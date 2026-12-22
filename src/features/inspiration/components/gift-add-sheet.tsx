'use client'

import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { ThumbSizes } from '@/components/shared/thumb'
import { AddToListTitle } from '@/features/browse/components/add-to-list-title'
import { AddToListView } from '@/features/browse/components/add-to-list-view'
import { AddAccesses, useAddAccess } from '@/features/browse/hooks/use-add-access'
import { ItemThumb } from '@/features/public-list/components/item-thumb'
import { toItemCopy } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { buildInspirationAddItemPath } from '@/lib/app-paths'

interface GiftAddSheetProps {
  listItem: PublicListItem
  slug: string
  onClose: () => void
}

export function GiftAddSheet({ listItem, slug, onClose }: GiftAddSheetProps): React.JSX.Element {
  const addAccess = useAddAccess()
  return (
    <ResponsiveDialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
      title={
        <AddToListTitle
          thumb={<ItemThumb listItem={listItem} size={ThumbSizes.SM} />}
          name={listItem.name}
          isGate={addAccess === AddAccesses.SIGNUP_GATE}
        />
      }
      description={null}
      footer={null}
      size={ResponsiveDialogSizes.DEFAULT}
    >
      <AddToListView
        item={toItemCopy(listItem)}
        product={listItem.item}
        addAccess={addAccess}
        signupReturnPath={buildInspirationAddItemPath(slug, listItem.id)}
        onAdded={onClose}
      />
    </ResponsiveDialog>
  )
}
