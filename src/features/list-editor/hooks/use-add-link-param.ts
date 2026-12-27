'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { parseProductUrl } from '@/features/add-gift/add-gift.input-schemas'
import { ADD_LINK_PARAM } from '@/lib/app-paths'

export function useAddLinkParam(): string | null {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [addLink] = useState(() => parseProductUrl(searchParams.get(ADD_LINK_PARAM) ?? ''))

  useEffect(() => {
    if (addLink === null) return
    router.replace(pathname, { scroll: false })
  }, [addLink, pathname, router])

  return addLink
}
