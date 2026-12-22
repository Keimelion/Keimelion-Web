import { OccasionIcon } from '@/components/shared/occasion-icon'
import { toOccasionCopyValues } from '@/features/inspiration/inspiration'
import type { InspirationOccasion } from '@/features/inspiration/inspiration'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'

interface OccasionLabelProps {
  occasion: InspirationOccasion | null
}

export async function OccasionLabel({
  occasion,
}: OccasionLabelProps): Promise<React.JSX.Element | null> {
  const t = await getServerTranslate()
  if (occasion === null) return null
  return (
    <p className="flex min-w-0 items-center gap-1.5 font-mono text-label text-muted-foreground uppercase">
      <OccasionIcon
        shape={OCCASION_SHAPE_BY_PAPER[getOccasionPaper(occasion.slug)]}
        className="size-3.5 shrink-0 text-ink"
      />
      {t('inspiration.occasion.name', toOccasionCopyValues(occasion))}
    </p>
  )
}
