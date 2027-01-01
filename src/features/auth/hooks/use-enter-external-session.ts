'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useRouter } from 'next/navigation'
import type { CurrentUserDetailParsed } from '@keimelion/sdk/schemas'
import { writeCurrentUser } from '@/features/profile/current-user-cache'
import { useLocaleStore } from '@/lib/i18n/locale-store'

export interface ExternalSession {
  user: CurrentUserDetailParsed
  nextPath: string
}

export function useEnterExternalSession(): (session: ExternalSession) => void {
  const router = useRouter()
  const queryClient = useQueryClient()
  const setLocale = useLocaleStore((state) => state.setLocale)
  return ({ user, nextPath }) => {
    setLocale(user.locale)
    queryClient.clear()
    writeCurrentUser(queryClient, user)
    router.replace(nextPath)
    router.refresh()
  }
}
