'use client'

import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { ThumbSizes } from '@/components/shared/thumb'
import { AddToListTitle } from '@/features/browse/components/add-to-list-title'
import { AddToListView } from '@/features/browse/components/add-to-list-view'
import { AddAccesses, useAddAccess } from '@/features/browse/hooks/use-add-access'
import { ItemThumb } from '@/features/public-list/components/item-thumb'
import { toItemCopy } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { buildExampleAddItemPath } from '@/lib/app-paths'

interface ExampleAddSheetProps {
  listItem: PublicListItem
  slug: string
  onClose: () => void
}

export function ExampleAddSheet({
  listItem,
  slug,
  onClose,
}: ExampleAddSheetProps): React.JSX.Element {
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
        signupReturnPath={buildExampleAddItemPath(slug, listItem.id)}
        onAdded={onClose}
      />
    </ResponsiveDialog>
  )
}
