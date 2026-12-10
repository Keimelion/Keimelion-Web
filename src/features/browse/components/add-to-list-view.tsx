'use client'

import { useRouter } from 'next/navigation'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { AddAccesses } from '@/features/browse/hooks/use-add-access'
import type { AddAccess } from '@/features/browse/hooks/use-add-access'
import type { AddToListTarget, ItemToAdd } from '@/features/browse/hooks/use-add-to-list'
import type { GiftProduct } from '@/features/lists/list-items-cache'
import { buildListPath } from '@/lib/app-paths'
import { useTranslate } from '@/lib/i18n/use-translate'
import { translate } from '@/lib/i18n/translate'
import { notifySuccess } from '@/lib/notify'
import { ConfirmEmailCallout } from './confirm-email-callout'
import { ListPicker } from './list-picker'
import { PickerError } from './picker-error'
import { PickerSkeleton } from './picker-skeleton'
import { SignupGate } from './signup-gate'

interface AddToListViewProps {
  item: ItemToAdd
  product: GiftProduct
  addAccess: AddAccess
  signupReturnPath: string
  onAdded: () => void
}

export function AddToListView({
  item,
  product,
  addAccess,
  signupReturnPath,
  onAdded,
}: AddToListViewProps): React.JSX.Element {
  if (addAccess === AddAccesses.SIGNUP_GATE) return <SignupGate returnPath={signupReturnPath} />
  if (addAccess === AddAccesses.CONFIRM_EMAIL) return <ConfirmEmailCallout />
  return <SignedInPicker item={item} product={product} onAdded={onAdded} />
}

interface SignedInPickerProps {
  item: ItemToAdd
  product: GiftProduct
  onAdded: () => void
}

function SignedInPicker({ item, product, onAdded }: SignedInPickerProps): React.JSX.Element {
  const t = useTranslate()
  const router = useRouter()
  const userQuery = useCurrentUser()
  if (userQuery.data === undefined) {
    return userQuery.isError ? (
      <PickerError message={t('browse.picker.lists_error')} />
    ) : (
      <PickerSkeleton />
    )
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
  return (
    <ListPicker item={item} product={product} userId={userQuery.data.id} onAdded={showAddedToast} />
  )
}
