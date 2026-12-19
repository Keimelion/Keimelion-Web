'use client'

import { useEffect, useRef } from 'react'
import { resolveResumeAddErrorId } from '@/features/browse/browse'
import { useAddItemIdParam } from '@/features/browse/hooks/use-add-item-id-param'
import { useCatalogItem } from '@/features/browse/hooks/use-catalog-item'
import type { ProductSheetState } from '@/features/browse/hooks/use-product-sheet'
import { translate } from '@/lib/i18n/translate'
import { notifyError } from '@/lib/notify'

export function useResumeAdd({ openAdd }: ProductSheetState): void {
  const addItemId = useAddItemIdParam()
  const itemQuery = useCatalogItem(addItemId)
  const resumedItemId = useRef<string | null>(null)
  const hasReportedError = useRef(false)
  const item = itemQuery.data
  const { error } = itemQuery

  useEffect(() => {
    if (item === undefined || resumedItemId.current === item.id) return
    resumedItemId.current = item.id
    openAdd(item)
  }, [item, openAdd])

  useEffect(() => {
    if (error === null || hasReportedError.current) return
    hasReportedError.current = true
    notifyError({
      title: translate('browse.resume.error_title'),
      description: translate(resolveResumeAddErrorId(error)),
    })
  }, [error])
}
