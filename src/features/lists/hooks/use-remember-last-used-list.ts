'use client'

import { useEffect } from 'react'
import { rememberLastUsedList } from '@/features/lists/last-used-list'

export function useRememberLastUsedList(userId: string, listId: string): void {
  useEffect(() => {
    rememberLastUsedList(userId, listId)
  }, [userId, listId])
}
