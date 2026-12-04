'use client'

import { useRouter } from 'next/navigation'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { ThumbSizes } from '@/components/shared/thumb'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import type { CatalogItem } from '@/features/browse/browse'
import type { AddToListTarget } from '@/features/browse/hooks/use-add-to-list'
import { ProductSheetViews } from '@/features/browse/hooks/use-product-sheet'
import type { ProductSheetState } from '@/features/browse/hooks/use-product-sheet'
import { useHasActiveSession } from '@/features/reserve/hooks/use-has-active-session'
import { buildListPath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { translate } from '@/lib/i18n/translate'
import { notifySuccess } from '@/lib/notify'
import { CatalogThumb } from './catalog-thumb'
import { ListPicker } from './list-picker'
import { PickerError } from './picker-error'
import { ProductDetails } from './product-details'
import { SignupGate } from './signup-gate'

interface ProductSheetProps {
  sheet: ProductSheetState
}

export function ProductSheet({ sheet }: ProductSheetProps): React.JSX.Element | null {
  const hasActiveSession = useHasActiveSession()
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
      title={<ProductSheetTitle item={item} isDetails={isDetails} isGate={!hasActiveSession} />}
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
      ) : null}
      {!isDetails && !hasActiveSession ? <SignupGate itemId={item.id} /> : null}
      {!isDetails && hasActiveSession ? <SignedInPicker item={item} onAdded={sheet.close} /> : null}
    </ResponsiveDialog>
  )
}

interface ProductSheetTitleProps {
  item: CatalogItem
  isDetails: boolean
  isGate: boolean
}

function ProductSheetTitle({ item, isDetails, isGate }: ProductSheetTitleProps): React.JSX.Element {
  const t = useTranslate()
  if (isDetails) return <>{item.name}</>
  return (
    <span className="flex items-center gap-3">
      <span className="shrink-0">
        <CatalogThumb item={item} size={ThumbSizes.SM} />
      </span>
      {isGate ? (
        <span className="flex min-w-0 flex-col gap-1">
          <span className="font-hand text-2xl leading-6 font-semibold text-hand">
            {t('browse.gate.kicker')}
          </span>
          {t('browse.gate.title')}
        </span>
      ) : (
        <span className="flex min-w-0 flex-col font-sans tracking-normal">
          <span className="text-[13px] font-normal text-muted-foreground">
            {t('browse.picker.kicker')}
          </span>
          <span className="text-base font-bold">{item.name}</span>
        </span>
      )}
    </span>
  )
}

interface SignedInPickerProps {
  item: CatalogItem
  onAdded: () => void
}

function SignedInPicker({ item, onAdded }: SignedInPickerProps): React.JSX.Element {
  const t = useTranslate()
  const router = useRouter()
  const userQuery = useCurrentUser()
  if (userQuery.data === undefined) {
    return <PickerError message={userQuery.isError ? t('browse.picker.lists_error') : null} />
  }
  const showAddedToast = (list: AddToListTarget): void => {
    onAdded()
    notifySuccess({
      title: translate('browse.added.title', { title: list.title }),
      action: {
        label: translate('browse.added.see_list'),
        onClick: () => {
          router.push(buildListPath(list.id))
        },
      },
    })
  }
  return <ListPicker item={item} userId={userQuery.data.id} onAdded={showAddedToast} />
}
