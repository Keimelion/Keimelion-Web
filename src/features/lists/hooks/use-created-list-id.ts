'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { parseCreatedListId } from '@/features/lists/lists.input-schemas'
import { AppPaths, CREATED_LIST_PARAM } from '@/lib/app-paths'

export function useCreatedListId(): string | null {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [createdListId] = useState(() => parseCreatedListId(searchParams.get(CREATED_LIST_PARAM)))

  useEffect(() => {
    if (createdListId === null) return
    router.replace(AppPaths.LISTS, { scroll: false })
  }, [createdListId, router])

  return createdListId
}
