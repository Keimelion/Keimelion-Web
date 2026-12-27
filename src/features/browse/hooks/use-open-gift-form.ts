'use client'

import { useRouter } from 'next/navigation'
import { getStoredUser } from '@/data-access/_shared/auth-storage'
import { AddAccesses, useAddAccess } from '@/features/browse/hooks/use-add-access'
import { readLastUsedListId } from '@/features/lists/last-used-list'
import { AppPaths, buildListAddGiftPath, buildListAddLinkPath } from '@/lib/app-paths'
import { buildLoginPathFromCurrentPage } from '@/lib/login-return-path'

interface OpenGiftForm {
  openWithLink: (sourceUrl: string) => void
  openByHand: () => void
}

export function useOpenGiftForm(): OpenGiftForm {
  const router = useRouter()
  const addAccess = useAddAccess()
  const openLastUsedList = (buildPath: (listId: string) => string): void => {
    if (addAccess === AddAccesses.SIGNUP_GATE) {
      router.push(buildLoginPathFromCurrentPage())
      return
    }
    const userId = getStoredUser()?.id ?? null
    const lastUsedListId = userId === null ? null : readLastUsedListId(userId)
    router.push(lastUsedListId === null ? AppPaths.LISTS : buildPath(lastUsedListId))
  }
  return {
    openWithLink: (sourceUrl) => {
      openLastUsedList((listId) => buildListAddLinkPath(listId, sourceUrl))
    },
    openByHand: () => {
      openLastUsedList(buildListAddGiftPath)
    },
  }
}
