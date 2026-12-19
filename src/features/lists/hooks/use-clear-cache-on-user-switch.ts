'use client'

import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef } from 'react'
import { useStoredUserId } from '@/features/auth/hooks/use-stored-user-id'
import { reloadPage } from '@/lib/full-page-navigation'

export function useClearCacheOnUserSwitch(): void {
  const queryClient = useQueryClient()
  const userId = useStoredUserId()
  const cachedUserId = useRef(userId)

  useEffect(() => {
    if (cachedUserId.current === userId) return
    if (cachedUserId.current === null) {
      cachedUserId.current = userId
      return
    }
    queryClient.clear()
    if (userId !== null) reloadPage()
  }, [queryClient, userId])
}
