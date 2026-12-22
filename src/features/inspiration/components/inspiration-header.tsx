import { CreatorBlock } from '@/features/inspiration/components/creator-block'
import { OccasionLabel } from '@/features/inspiration/components/occasion-label'
import type { InspirationOccasion } from '@/features/inspiration/inspiration'
import type { PublicList } from '@/features/public-list/public-list'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'

interface InspirationHeaderProps {
  list: PublicList
  occasion: InspirationOccasion | null
}

export async function InspirationHeader({
  list,
  occasion,
}: InspirationHeaderProps): Promise<React.JSX.Element> {
  const t = await getServerTranslate()
  return (
    <div className="flex min-w-0 flex-col gap-2.5 lg:gap-3">
      <OccasionLabel occasion={occasion} />
      <h1 className="text-[32px] leading-9 text-balance wrap-anywhere lg:text-display-xl lg:leading-14">
        {list.title}
      </h1>
      <p className="flex flex-wrap gap-x-4 gap-y-1 font-mono text-[13px] leading-5">
        <span>{t('inspiration.card.gift_count', { count: list.items.length })}</span>
        <span className="text-muted-foreground">
          {t('inspiration.list.updated', { date: list.updatedAt.getTime() })}
        </span>
      </p>
      {list.personalNote === null ? (
        <CreatorBlock
          creator={list.creator}
          personalNote={null}
          paper={getOccasionPaper(occasion?.slug ?? null)}
        />
      ) : null}
    </div>
  )
}
