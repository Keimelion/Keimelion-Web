import { OCCASION_MIST_CLASS_NAMES } from '@/features/lists/occasion-sky'
import type { OccasionSlug } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface OccasionMistProps {
  occasionSlug: OccasionSlug
  className?: string | undefined
}

export function OccasionMist({ occasionSlug, className }: OccasionMistProps): React.JSX.Element {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute -inset-y-10 -right-[70px] -left-[90px] -z-10 bg-[radial-gradient(closest-side,color-mix(in_srgb,currentColor_var(--mist-strength),transparent)_var(--mist-core),transparent)] [--mist-core:50%] [--mist-strength:80%] min-[761px]:max-[1080px]:[--mist-core:65%] min-[761px]:max-[1080px]:[--mist-strength:100%] transition-opacity duration-400 min-[761px]:-inset-y-[60px] min-[761px]:-right-[150px] min-[761px]:-left-[190px] starting:opacity-0',
        OCCASION_MIST_CLASS_NAMES[occasionSlug],
        className,
      )}
    />
  )
}
