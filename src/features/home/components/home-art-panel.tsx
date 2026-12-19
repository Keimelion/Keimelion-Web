import { OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface HomeArtPanelProps {
  paper: OccasionPaper
  children: React.ReactNode
}

export function HomeArtPanel({ paper, children }: HomeArtPanelProps): React.JSX.Element {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'flex min-h-[340px] flex-col items-center justify-center gap-7 rounded-[28px] px-5 py-10 lg:min-h-[400px] lg:px-10 lg:py-12',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
      )}
    >
      {children}
    </div>
  )
}
