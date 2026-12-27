'use client'

import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { ThumbSizes } from '@/components/shared/thumb'
import { AddAccesses, useAddAccess } from '@/features/browse/hooks/use-add-access'
import { ProductSheetViews } from '@/features/browse/hooks/use-product-sheet'
import type { ProductSheetState } from '@/features/browse/hooks/use-product-sheet'
import { buildBrowseAddItemPath } from '@/lib/app-paths'
import { AddToListTitle } from './add-to-list-title'
import { AddToListView } from './add-to-list-view'
import { CatalogThumb } from './catalog-thumb'
import { ProductDetails } from './product-details'

interface ProductSheetProps {
  sheet: ProductSheetState
}

export function ProductSheet({ sheet }: ProductSheetProps): React.JSX.Element | null {
  const addAccess = useAddAccess()
  const { target } = sheet
  if (target === null) return null
  const { item, view } = target
  const isDetails = view === ProductSheetViews.DETAILS
  return (
    <ResponsiveDialog
      open
      onOpenChange={(open) => {
        if (!open) sheet.close()
      }}
      title={
        isDetails ? (
          item.name
        ) : (
          <AddToListTitle
            thumb={<CatalogThumb item={item} size={ThumbSizes.SM} />}
            name={item.name}
            isGate={addAccess === AddAccesses.SIGNUP_GATE}
          />
        )
      }
      description={null}
      footer={null}
      size={isDetails ? ResponsiveDialogSizes.WIDE : ResponsiveDialogSizes.DEFAULT}
    >
      {isDetails ? (
        <ProductDetails
          item={item}
          onAdd={() => {
            sheet.openAdd(item)
          }}
        />
      ) : (
        <AddToListView
          item={{ itemId: item.id }}
          product={item}
          addAccess={addAccess}
          signupReturnPath={buildBrowseAddItemPath(item.id)}
          onAdded={() => {
            sheet.confirmAdded(item.id)
          }}
        />
      )}
    </ResponsiveDialog>
  )
}
