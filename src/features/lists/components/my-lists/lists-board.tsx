'use client'

import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import { Button } from '@/components/ui/button'
import { ExtensionTile } from '@/features/lists/components/extension-tile'
import { ListCard } from '@/features/lists/components/list-card'
import { LISTS_GRID_CLASS_NAME, ListsSection } from '@/features/lists/components/lists-section'
import { NewListTile } from '@/features/lists/components/new-list-tile'
import { splitListsByOwnership } from '@/features/lists/my-lists'
import type { MyList } from '@/features/lists/my-lists'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ListsBoardProps {
  lists: readonly MyList[]
  currentUserId: string
  occasionTypes: OccasionTypesListResponseParsed
  createdListId: string | null
  hasMoreLists: boolean
  isLoadingMoreLists: boolean
  hasMoreListsError: boolean
  onShowMoreLists: () => void
}

export function ListsBoard({
  lists,
  currentUserId,
  occasionTypes,
  createdListId,
  hasMoreLists,
  isLoadingMoreLists,
  hasMoreListsError,
  onShowMoreLists,
}: ListsBoardProps): React.JSX.Element {
  const t = useTranslate()
  const { mine, shared } = splitListsByOwnership(lists, currentUserId)
  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      <section aria-label={t('lists.overview.title')}>
        <ul className={LISTS_GRID_CLASS_NAME}>
          <ListCards
            lists={mine}
            occasionTypes={occasionTypes}
            createdListId={createdListId}
            isShared={false}
          />
          {mine.length === 0 ? (
            <li className="text-muted-foreground lg:hidden">{t('lists.overview.mine_empty')}</li>
          ) : null}
          <NewListTile label={t('common.nav.new_list')} className={null} />
          <ExtensionTile />
        </ul>
      </section>
      <ListsSection title={t('lists.overview.shared')} kicker={t('lists.overview.shared_kicker')}>
        <ListCards
          lists={shared}
          occasionTypes={occasionTypes}
          createdListId={createdListId}
          isShared
        />
        {shared.length === 0 ? (
          <li className="text-muted-foreground lg:col-span-3">
            {t('lists.overview.shared_empty')}
          </li>
        ) : null}
      </ListsSection>
      {hasMoreLists ? (
        <div className="flex flex-col items-center gap-2">
          <Button variant="ghost" isLoading={isLoadingMoreLists} onClick={onShowMoreLists}>
            {t('lists.overview.show_more')}
          </Button>
          {hasMoreListsError && !isLoadingMoreLists ? (
            <p role="alert" className="text-small text-danger">
              {t('lists.overview.show_more_error')}
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}

interface ListCardsProps {
  lists: readonly MyList[]
  occasionTypes: OccasionTypesListResponseParsed
  createdListId: string | null
  isShared: boolean
}

function ListCards({
  lists,
  occasionTypes,
  createdListId,
  isShared,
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
        />
      ))}
    </>
  )
}
