'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { appendSearch } from '@/features/browse/browse'

export function useConsumedSearchParam(name: string): string | null {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [value] = useState(() => searchParams.get(name))

  useEffect(() => {
    if (searchParams.get(name) === null) return
    const remainingParams = new URLSearchParams(searchParams)
    remainingParams.delete(name)
    router.replace(appendSearch(pathname, remainingParams.toString()), { scroll: false })
  }, [name, searchParams, pathname, router])

  return value
}
