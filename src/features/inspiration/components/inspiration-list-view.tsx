'use client'

import { AddAccesses, useAddAccess } from '@/features/browse/hooks/use-add-access'
import { GiftAddSheet } from '@/features/inspiration/components/gift-add-sheet'
import { InspirationAside } from '@/features/inspiration/components/inspiration-aside'
import { InspirationGifts } from '@/features/inspiration/components/inspiration-gifts'
import { ListStory } from '@/features/inspiration/components/list-story'
import { MobileStartBar } from '@/features/inspiration/components/mobile-start-bar'
import type { StartListAction } from '@/features/inspiration/components/start-list-button'
import { StartListSheet } from '@/features/inspiration/components/start-list-sheet'
import { useGiftAdd } from '@/features/inspiration/hooks/use-gift-add'
import { useStartList } from '@/features/inspiration/hooks/use-start-list'
import { splitParagraphs } from '@/features/inspiration/inspiration'
import type { InspirationOccasion } from '@/features/inspiration/inspiration'
import { useMyListsLibrary } from '@/features/lists/hooks/use-my-lists-library'
import type { PublicList } from '@/features/public-list/public-list'
import { cn } from '@/lib/utils'

interface InspirationListViewProps {
  list: PublicList
  occasion: InspirationOccasion | null
  summary: string
  relatedLists: React.ReactNode
}

export function InspirationListView({
  list,
  occasion,
  summary,
  relatedLists,
}: InspirationListViewProps): React.JSX.Element {
  const isSignedIn = useAddAccess() !== AddAccesses.SIGNUP_GATE
  const { listIdsByItemId } = useMyListsLibrary()
  const giftAdd = useGiftAdd(list.items)
  const startList = useStartList(list.id)
  const paragraphs = splitParagraphs(list.description)
  const action: StartListAction = { isStarting: startList.isStarting, onStart: startList.open }
  return (
    <>
      <div className="relative grid min-w-0 gap-4 lg:grid-cols-[310px_minmax(0,1fr)] lg:items-start lg:gap-[22px] min-[82rem]:grid-cols-[348px_minmax(0,1fr)] min-[82rem]:gap-7">
        <InspirationAside
          list={list}
          occasionSlug={occasion?.slug ?? null}
          summary={summary}
          action={action}
        />
        <div
          className={cn(
            'flex min-w-0 flex-col gap-3 lg:gap-[22px]',
            paragraphs.length === 0 && 'lg:pt-6',
          )}
        >
          <ListStory paragraphs={paragraphs} />
          <InspirationGifts
            items={list.items}
            mode={{
              isInMyLists: ({ itemId }) => listIdsByItemId.has(itemId),
              onAdd: giftAdd.open,
            }}
          />
        </div>
      </div>
      {relatedLists}
      <MobileStartBar isSignedIn={isSignedIn} action={action} />
      {giftAdd.listItem === null ? null : (
        <GiftAddSheet listItem={giftAdd.listItem} slug={list.slug} onClose={giftAdd.close} />
      )}
      {startList.isSheetOpen ? (
        <StartListSheet list={list} occasion={occasion} startList={startList} />
      ) : null}
    </>
  )
}
