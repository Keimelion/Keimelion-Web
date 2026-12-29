import { OccasionIcon } from '@/components/shared/occasion-icon'
import type { InspirationOccasion } from '@/features/inspiration/inspiration'
import { getOccasionPaper } from '@/lib/occasions/occasion-paper'
import { OCCASION_SHAPE_BY_PAPER } from '@/lib/occasions/occasion-shape'

interface OccasionLabelProps {
  occasion: InspirationOccasion | null
}

export function OccasionLabel({ occasion }: OccasionLabelProps): React.JSX.Element | null {
  if (occasion === null) return null
  return (
    <p className="flex min-w-0 items-center gap-1.5 font-mono text-label text-muted-foreground uppercase">
      <OccasionIcon
        shape={OCCASION_SHAPE_BY_PAPER[getOccasionPaper(occasion.slug)]}
        className="size-3.5 shrink-0 text-ink"
      />
      {occasion.label}
    </p>
  )
}
