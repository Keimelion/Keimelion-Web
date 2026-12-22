'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ResponsiveDialog, ResponsiveDialogSizes } from '@/components/shared/responsive-dialog'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import {
  filterAddableLists,
  resolveAddToListErrorId,
  resolvePreselectedListId,
} from '@/features/browse/browse'
import { ConfirmEmailCallout } from '@/features/browse/components/confirm-email-callout'
import { SignupGate } from '@/features/browse/components/signup-gate'
import { AddAccesses, useAddAccess } from '@/features/browse/hooks/use-add-access'
import { useAddSelection } from '@/features/inspiration/hooks/use-add-selection'
import { useLastUsedListId } from '@/features/lists/hooks/use-last-used-list-id'
import { useMyLists } from '@/features/lists/hooks/use-my-lists'
import { toItemCopy } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { AppPaths, buildInspirationSelectionPath } from '@/lib/app-paths'
import { translate } from '@/lib/i18n/translate'
import { useTranslate } from '@/lib/i18n/use-translate'
import { notifyError, notifySuccess } from '@/lib/notify'
import { cn } from '@/lib/utils'

interface SelectionBarProps {
  slug: string
  selectedItems: readonly PublicListItem[]
  isAllSelected: boolean
  onSelectAll: () => void
  onCancel: () => void
}

export function SelectionBar({
  slug,
  selectedItems,
  isAllSelected,
  onSelectAll,
  onCancel,
}: SelectionBarProps): React.JSX.Element {
  const t = useTranslate()
  const addAccess = useAddAccess()
  const [isGateOpen, setIsGateOpen] = useState(false)
  const count = selectedItems.length
  return (
    <div
      role="region"
      aria-label={t('inspiration.selection.label')}
      className={cn(
        'sticky bottom-4 z-20 flex min-w-0 flex-wrap items-center gap-2 rounded-[20px] bg-inverse p-3 text-on-inverse shadow-float lg:bottom-20 lg:gap-4 lg:px-5',
        addAccess !== AddAccesses.SIGNUP_GATE && 'max-lg:bottom-fab-bottom',
      )}
    >
      <p role="status" className="mr-auto text-sm font-bold">
        {t('inspiration.selection.count', { count })}
      </p>
      <div className="flex flex-wrap items-center gap-2">
        {isAllSelected ? null : (
          <Button variant="light" size="sm" className="shadow-none" onClick={onSelectAll}>
            {t('inspiration.selection.select_all')}
          </Button>
        )}
        <Button variant="light" size="sm" className="shadow-none" onClick={onCancel}>
          {t('inspiration.selection.cancel')}
        </Button>
      </div>
      {addAccess === AddAccesses.LIST_PICKER ? (
        <SignedInAdd selectedItems={selectedItems} onAdded={onCancel} />
      ) : (
        <Button
          size="sm"
          disabled={count === 0}
          onClick={() => {
            setIsGateOpen(true)
          }}
        >
          {t('inspiration.selection.add', { count })}
        </Button>
      )}
      {isGateOpen ? (
        <ResponsiveDialog
          open
          onOpenChange={(isOpen) => {
            if (!isOpen) setIsGateOpen(false)
          }}
          title={t('inspiration.selection.gate_title', { count })}
          description={null}
          footer={null}
          size={ResponsiveDialogSizes.DEFAULT}
        >
          {addAccess === AddAccesses.CONFIRM_EMAIL ? (
            <ConfirmEmailCallout />
          ) : (
            <SignupGate
              returnPath={buildInspirationSelectionPath(
                slug,
                selectedItems.map(({ id }) => id),
              )}
            />
          )}
        </ResponsiveDialog>
      ) : null}
    </div>
  )
}

interface SignedInAddProps {
  selectedItems: readonly PublicListItem[]
  onAdded: () => void
}

function SignedInAdd({ selectedItems, onAdded }: SignedInAddProps): React.JSX.Element | null {
  const t = useTranslate()
  const userQuery = useCurrentUser()
  const userId = userQuery.data?.id ?? null
  const listsQuery = useMyLists()
  const lastUsedListId = useLastUsedListId(userId)
  const [chosenListId, setChosenListId] = useState<string | null>(null)
  const addSelection = useAddSelection(userId ?? '')
  if (userId === null || listsQuery.data === undefined) return null
  const lists = filterAddableLists(listsQuery.data, userId)
  if (lists.length === 0) {
    return (
      <Button asChild variant="light" size="sm" className="shadow-none">
        <Link href={AppPaths.NEW_LIST}>{t('common.nav.new_list')}</Link>
      </Button>
    )
  }
  const listId = chosenListId ?? resolvePreselectedListId(lists, lastUsedListId)
  const list = lists.find(({ id }) => id === listId) ?? null
  const count = selectedItems.length
  const addToList = async (): Promise<void> => {
    if (list === null) return
    try {
      const { addedCount } = await addSelection.mutateAsync({
        list: { id: list.id, title: list.title },
        gifts: selectedItems.map((listItem) => ({
          item: toItemCopy(listItem),
          product: listItem.item,
        })),
      })
      notifySuccess({
        title: translate('inspiration.selection.added', { count: addedCount, title: list.title }),
      })
      onAdded()
    } catch (error) {
      notifyError({ title: translate(resolveAddToListErrorId(error)) })
    }
  }
  return (
    <div className="flex min-w-0 items-center gap-2 max-lg:w-full">
      <span className="hidden text-sm lg:inline">{t('inspiration.selection.add_to')}</span>
      <Select value={listId ?? ''} onValueChange={setChosenListId}>
        <SelectTrigger
          aria-label={t('inspiration.selection.list_label')}
          className="h-10 w-auto min-w-0 bg-raised text-ink max-lg:flex-1 lg:min-w-40"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {lists.map((option) => (
            <SelectItem key={option.id} value={option.id}>
              {option.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button
        size="sm"
        disabled={count === 0 || list === null}
        isLoading={addSelection.isPending}
        onClick={() => void addToList()}
      >
        {t('inspiration.selection.add', { count })}
      </Button>
    </div>
  )
}
