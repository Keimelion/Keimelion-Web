'use client'

import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { AddGiftIntents, DEFAULT_ADD_GIFT_INTENT } from '@/features/add-gift/add-gift'
import type { AddGiftIntent } from '@/features/add-gift/add-gift'
import { parseProductUrl } from '@/features/add-gift/add-gift.input-schemas'
import { ADD_GIFT_BY_HAND, ADD_GIFT_PARAM, ADD_LINK_PARAM } from '@/lib/app-paths'

export function useAddGiftParam(): AddGiftIntent | null {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const [intent] = useState(() => readAddGiftIntent(searchParams))

  useEffect(() => {
    if (intent === null) return
    router.replace(pathname, { scroll: false })
  }, [intent, pathname, router])

  return intent
}

function readAddGiftIntent(searchParams: URLSearchParams): AddGiftIntent | null {
  const sourceUrl = parseProductUrl(searchParams.get(ADD_LINK_PARAM) ?? '')
  if (sourceUrl !== null) return { type: AddGiftIntents.LINK, sourceUrl }
  return searchParams.get(ADD_GIFT_PARAM) === ADD_GIFT_BY_HAND ? DEFAULT_ADD_GIFT_INTENT : null
}
