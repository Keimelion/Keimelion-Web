'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { Button } from '@/components/ui/button'
import { GuestPreviewBanner } from '@/features/list-editor/components/guest-preview-banner'
import type { EditorList } from '@/features/list-editor/list-editor'
import { PublicItemRow } from '@/features/public-list/components/public-item-row'
import { PublicListHeader } from '@/features/public-list/components/public-list-header'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'

interface GuestPreviewProps {
  list: EditorList
  occasion: OccasionTypeSummaryParsed | null
  items: readonly PublicListItem[]
}

export function GuestPreview({ list, occasion, items }: GuestPreviewProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="flex min-w-0 flex-col gap-3 lg:gap-4">
      <GuestPreviewBanner />
      <PublicListHeader list={list} occasion={occasion} giftCount={items.length} />
      <ul aria-label={t('public_list.items.label')} className="flex min-w-0 flex-col gap-2">
        {items.map((listItem) => (
          <PublicItemRow
            key={listItem.id}
            listItem={listItem}
            action={
              <Button
                size="sm"
                disabled
                className="disabled:bg-brand disabled:text-on-brand disabled:opacity-55"
              >
                {t('public_list.item.reserve')}
              </Button>
            }
          />
        ))}
      </ul>
    </div>
  )
}
