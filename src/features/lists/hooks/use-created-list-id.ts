'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { parseCreatedListId } from '@/features/lists/lists.input-schemas'
import { CREATED_LIST_PARAM } from '@/lib/app-paths'

export function useCreatedListId(): string | null {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [createdListId] = useState(() => parseCreatedListId(searchParams.get(CREATED_LIST_PARAM)))

  useEffect(() => {
    if (createdListId === null) return
    router.replace(pathname, { scroll: false })
  }, [createdListId, pathname, router])

  return createdListId
}
