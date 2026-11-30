'use client'

import type { OccasionTypesListResponseParsed } from '@keimelion/sdk/schemas'
import { ExtensionTile } from '@/features/lists/components/extension-tile'
import { ListCard } from '@/features/lists/components/list-card'
import { ListsSection } from '@/features/lists/components/lists-section'
import { NewListTile } from '@/features/lists/components/new-list-tile'
import { splitListsByOwnership } from '@/features/lists/my-lists'
import type { MyList } from '@/features/lists/my-lists'
import { Button } from '@/components/ui/button'
import { useTranslate } from '@/lib/i18n/use-translate'

interface ListsBoardProps {
  lists: readonly MyList[]
  currentUserId: string
  occasionTypes: OccasionTypesListResponseParsed
  createdListId: string | null
  hasMoreLists: boolean
  isLoadingMoreLists: boolean
  onShowMoreLists: () => void
}

export function ListsBoard({
  lists,
  currentUserId,
  occasionTypes,
  createdListId,
  hasMoreLists,
  isLoadingMoreLists,
  onShowMoreLists,
}: ListsBoardProps): React.JSX.Element {
  const t = useTranslate()
  const { mine, shared } = splitListsByOwnership(lists, currentUserId)
  return (
    <div className="flex flex-col gap-8 lg:gap-10">
      <ListsSection title={t('lists.overview.mine')} kicker={null}>
        <ListCards lists={mine} occasionTypes={occasionTypes} createdListId={createdListId} />
        {mine.length === 0 ? (
          <li className="text-muted-foreground lg:hidden">{t('lists.overview.mine_empty')}</li>
        ) : null}
        <NewListTile label={t('common.nav.new_list')} />
        <ExtensionTile />
      </ListsSection>
      {shared.length === 0 ? null : (
        <ListsSection title={t('lists.overview.shared')} kicker={t('lists.overview.shared_kicker')}>
          <ListCards lists={shared} occasionTypes={occasionTypes} createdListId={createdListId} />
        </ListsSection>
      )}
      {hasMoreLists ? (
        <Button
          variant="ghost"
          className="self-center"
          isLoading={isLoadingMoreLists}
          onClick={onShowMoreLists}
        >
          {t('lists.overview.show_more')}
        </Button>
      ) : null}
    </div>
  )
}

interface ListCardsProps {
  lists: readonly MyList[]
  occasionTypes: OccasionTypesListResponseParsed
  createdListId: string | null
}

function ListCards({ lists, occasionTypes, createdListId }: ListCardsProps): React.JSX.Element {
  return (
    <>
      {lists.map((list) => (
        <ListCard
          key={list.id}
          list={list}
          occasion={occasionTypes.find(({ id }) => id === list.occasionTypeId) ?? null}
          isJustCreated={list.id === createdListId}
        />
      ))}
    </>
  )
}
