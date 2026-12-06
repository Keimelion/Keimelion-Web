'use client'

import type { OccasionTypeSummaryParsed } from '@keimelion/sdk/schemas'
import { GuestPreviewBanner } from '@/features/list-editor/components/guest-preview-banner'
import type { EditorList } from '@/features/list-editor/list-editor'
import { GiftGrid } from '@/features/public-list/components/gift-grid'
import { PublicListHeader } from '@/features/public-list/components/public-list-header'
import { getOccasionKickerId } from '@/features/public-list/public-list'
import type { PublicListItem } from '@/features/public-list/public-list'
import { useTranslate } from '@/lib/i18n/use-translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'

const NOTHING_RESERVED = 0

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
      <PublicListHeader
        list={list}
        occasion={occasion}
        kicker={t(getOccasionKickerId(occasion?.slug ?? null))}
        progress={{ reserved: NOTHING_RESERVED, total: items.length }}
        titleLevel="h2"
        filters={null}
        className=""
      />
      <GiftGrid
        items={items}
        paper={getOccasionPaper(occasion?.slug ?? null)}
        mode={{ kind: 'preview' }}
      />
    </div>
  )
}
