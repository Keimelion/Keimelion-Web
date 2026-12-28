'use client'

import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import { useEffect } from 'react'
import { resetFirstVisit, useFirstVisitStore } from '@/features/lists/first-visit-store'
import type { MyList } from '@/features/lists/my-lists'
import { FirstListForm } from './first-list-form'
import { FirstListReady } from './first-list-ready'

interface FirstVisitProps {
  lists: readonly MyList[]
  currentUserId: string
  occasionTypes: OccasionTypesListResponseParsed
}

export function FirstVisit({
  lists,
  currentUserId,
  occasionTypes,
}: FirstVisitProps): React.JSX.Element {
  const createdListId = useFirstVisitStore((state) => state.createdListId)
  const createdList = lists.find(({ id }) => id === createdListId) ?? null
  useEffect(() => resetFirstVisit, [])
  if (createdList === null) return <FirstListForm occasionTypes={occasionTypes} />
  return (
    <FirstListReady
      list={createdList}
      occasion={occasionTypes.find(({ id }) => id === createdList.occasionTypeId) ?? null}
      isShared={createdList.owner?.id !== currentUserId}
    />
  )
}
