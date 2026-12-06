'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { appendSearch } from '@/features/browse/browse'
import { parseAddItemIdParam } from '@/features/browse/browse.input-schemas'
import { ADD_ITEM_PARAM } from '@/lib/app-paths'

export function useAddItemIdParam(): string | null {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [addItemId] = useState(() => parseAddItemIdParam(searchParams.get(ADD_ITEM_PARAM)))

  useEffect(() => {
    if (searchParams.get(ADD_ITEM_PARAM) === null) return
    const remainingParams = new URLSearchParams(searchParams)
    remainingParams.delete(ADD_ITEM_PARAM)
    const search = remainingParams.toString()
    router.replace(appendSearch(pathname, search), { scroll: false })
  }, [searchParams, pathname, router])

  return addItemId
}
