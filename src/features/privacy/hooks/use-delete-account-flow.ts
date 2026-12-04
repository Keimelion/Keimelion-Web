'use client'

import type { UseQueryResult } from '@tanstack/react-query'
import type { ListsListResponseParsed } from '@keimelion/sdk/schemas'
import { useState } from 'react'
import { isConfirmWordTyped } from '@/features/privacy/account-deletion'
import { useLocale } from '@/lib/i18n/use-locale'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useAccountDeletionLists } from './use-account-deletion-lists'
import { useDeleteAccount } from './use-delete-account'

interface ConfirmWordInput {
  confirmWord: string
  typedWord: string
  setTypedWord: (typedWord: string) => void
  isConfirmed: boolean
}

export interface DeleteAccountFlow extends ConfirmWordInput {
  listsQuery: UseQueryResult<ListsListResponseParsed>
  isConfirming: boolean
  isDeleting: boolean
  deleteError: Error | null
  goToConfirmation: () => void
  confirm: () => void
  cancel: () => void
  changeOpenUnlessPending: (open: boolean) => void
}

export function useDeleteAccountFlow(onOpenChange: (open: boolean) => void): DeleteAccountFlow {
  const listsQuery = useAccountDeletionLists()
  const deleteAccount = useDeleteAccount()
  const confirmWordInput = useConfirmWordInput()
  const [isConfirming, setIsConfirming] = useState(false)
  const changeOpenUnlessPending = (open: boolean): void => {
    if (deleteAccount.isPending) return
    onOpenChange(open)
  }
  return {
    ...confirmWordInput,
    listsQuery,
    isConfirming,
    isDeleting: deleteAccount.isPending,
    deleteError: deleteAccount.error,
    goToConfirmation: () => {
      setIsConfirming(true)
    },
    confirm: () => {
      if (!confirmWordInput.isConfirmed || deleteAccount.isPending) return
      deleteAccount.mutate()
    },
    cancel: () => {
      changeOpenUnlessPending(false)
    },
    changeOpenUnlessPending,
  }
}

function useConfirmWordInput(): ConfirmWordInput {
  const t = useTranslate()
  const locale = useLocale()
  const [typedWord, setTypedWord] = useState('')
  const confirmWord = t('privacy.delete.confirm_word')
  return {
    confirmWord,
    typedWord,
    setTypedWord,
    isConfirmed: isConfirmWordTyped(typedWord, confirmWord, locale),
  }
}
