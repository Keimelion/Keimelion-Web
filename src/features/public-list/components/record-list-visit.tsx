'use client'

import { useEffect } from 'react'
import { useRecordViewedList } from '@/features/lists/hooks/use-record-viewed-list'

interface RecordListVisitProps {
  slug: string
}

export function RecordListVisit({ slug }: RecordListVisitProps): null {
  const { mutate: recordVisit } = useRecordViewedList()
  useEffect(() => {
    recordVisit(slug)
  }, [recordVisit, slug])
  return null
}
