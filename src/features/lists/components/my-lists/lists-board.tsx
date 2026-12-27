'use client'

import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import { ExtensionTile } from '@/features/lists/components/extension-tile'
import { ListCard } from '@/features/lists/components/list-card'
import {
  HEADER_OVERLAP_CLASS_NAME,
  LISTS_GRID_CLASS_NAME,
} from '@/features/lists/components/lists-grid'
import { NewListTile } from '@/features/lists/components/new-list-tile'
import { useMyListsLibrary } from '@/features/lists/hooks/use-my-lists-library'
import type { MyList } from '@/features/lists/my-lists'
import { getExtensionStoreUrl } from '@/lib/extension-store'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ListsBoardProps {
  lists: readonly MyList[]
  currentUserId: string
  occasionTypes: OccasionTypesListResponseParsed
  createdListId: string | null
}

export function ListsBoard({
  lists,
  currentUserId,
  occasionTypes,
  createdListId,
}: ListsBoardProps): React.JSX.Element {
  const t = useTranslate()
  const storeUrl = getExtensionStoreUrl()
  const { itemsByListId } = useMyListsLibrary()
  return (
    <section aria-label={t('lists.overview.title')} className={HEADER_OVERLAP_CLASS_NAME}>
      <ul className={LISTS_GRID_CLASS_NAME}>
        {lists.map((list) => (
          <ListCard
            key={list.id}
            list={list}
            occasion={occasionTypes.find(({ id }) => id === list.occasionTypeId) ?? null}
            isJustCreated={list.id === createdListId}
            isShared={list.owner?.id !== currentUserId}
            gifts={itemsByListId.get(list.id) ?? null}
          />
        ))}
        <NewListTile label={t('common.nav.new_list')} hint={t('lists.overview.new_list_hint')} />
        {storeUrl === null ? null : <ExtensionTile storeUrl={storeUrl} />}
      </ul>
    </section>
  )
}
