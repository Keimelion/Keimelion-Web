'use client'

import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import { ExtensionTile } from '@/features/lists/components/extension-tile'
import { ListCard } from '@/features/lists/components/list-card'
import { LISTS_GRID_CLASS_NAME } from '@/features/lists/components/lists-section'
import { SharedWithMe } from '@/features/lists/components/shared-with-me'
import { NewListTile } from '@/features/lists/components/new-list-tile'
import { useMyListsLibrary } from '@/features/lists/hooks/use-my-lists-library'
import type { MyListsLibrary } from '@/features/lists/hooks/use-my-lists-library'
import { splitListsByOwnership } from '@/features/lists/my-lists'
import type { MyList } from '@/features/lists/my-lists'
import { getExtensionStoreUrl } from '@/lib/extension-store'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ListsBoardProps {
  lists: readonly MyList[]
  currentUserId: string
  isEmailVerified: boolean
  occasionTypes: OccasionTypesListResponseParsed
  createdListId: string | null
}

export function ListsBoard({
  lists,
  currentUserId,
  isEmailVerified,
  occasionTypes,
  createdListId,
}: ListsBoardProps): React.JSX.Element {
  const t = useTranslate()
  const storeUrl = getExtensionStoreUrl()
  const { itemsByListId } = useMyListsLibrary()
  const { mine, shared } = splitListsByOwnership(lists, currentUserId)
  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      <section aria-label={t('lists.overview.title')} className="flex flex-col gap-3">
        {mine.length === 0 ? (
          <p className="text-muted-foreground lg:hidden">{t('lists.overview.mine_empty')}</p>
        ) : null}
        <ul className={LISTS_GRID_CLASS_NAME}>
          <ListCards
            lists={mine}
            occasionTypes={occasionTypes}
            createdListId={createdListId}
            isShared={false}
            itemsByListId={itemsByListId}
          />
          <NewListTile
            label={t('common.nav.new_list')}
            hint={t('lists.overview.new_list_hint')}
            className={null}
          />
          {storeUrl === null ? null : <ExtensionTile storeUrl={storeUrl} />}
        </ul>
      </section>
      <SharedWithMe isEmailVerified={isEmailVerified} hasSharedLists={shared.length > 0}>
        <ListCards
          lists={shared}
          occasionTypes={occasionTypes}
          createdListId={createdListId}
          isShared
          itemsByListId={itemsByListId}
        />
      </SharedWithMe>
    </div>
  )
}

interface ListCardsProps {
  lists: readonly MyList[]
  occasionTypes: OccasionTypesListResponseParsed
  createdListId: string | null
  isShared: boolean
  itemsByListId: MyListsLibrary['itemsByListId']
}

function ListCards({
  lists,
  occasionTypes,
  createdListId,
  isShared,
  itemsByListId,
}: ListCardsProps): React.JSX.Element {
  return (
    <>
      {lists.map((list) => (
        <ListCard
          key={list.id}
          list={list}
          occasion={occasionTypes.find(({ id }) => id === list.occasionTypeId) ?? null}
          isJustCreated={list.id === createdListId}
          isShared={isShared}
          gifts={itemsByListId.get(list.id) ?? null}
        />
      ))}
    </>
  )
}
