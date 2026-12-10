'use client'

import { useRouter } from 'next/navigation'
import { getStoredUser } from '@/data-access/_shared/auth-storage'
import { AddAccesses, useAddAccess } from '@/features/browse/hooks/use-add-access'
import { readLastUsedListId } from '@/features/lists/last-used-list'
import { AppPaths, buildListAddLinkPath } from '@/lib/app-paths'
import { buildLoginPathFromCurrentPage } from '@/lib/login-return-path'

export function useOpenAddLink(): (sourceUrl: string) => void {
  const router = useRouter()
  const addAccess = useAddAccess()
  return (sourceUrl) => {
    if (addAccess === AddAccesses.SIGNUP_GATE) {
      router.push(buildLoginPathFromCurrentPage())
      return
    }
    const userId = getStoredUser()?.id ?? null
    const lastUsedListId = userId === null ? null : readLastUsedListId(userId)
    router.push(
      lastUsedListId === null ? AppPaths.LISTS : buildListAddLinkPath(lastUsedListId, sourceUrl),
    )
  }
}
