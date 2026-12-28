import { OCCASION_SKY_CLASS_NAMES } from '@/features/lists/occasion-sky'
import type { OccasionSlug } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface SiteHeaderVeilProps {
  occasionSlug: OccasionSlug
}

export function SiteHeaderVeil({ occasionSlug }: SiteHeaderVeilProps): React.JSX.Element {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute -top-[90px] left-1/2 h-[100px] w-[360px] -translate-x-1/2 mask-[radial-gradient(closest-side,black_60%,transparent)] max-[760px]:hidden lg:-left-24 lg:w-[760px] lg:translate-x-0',
        OCCASION_SKY_CLASS_NAMES[occasionSlug],
      )}
    />
  )
}
