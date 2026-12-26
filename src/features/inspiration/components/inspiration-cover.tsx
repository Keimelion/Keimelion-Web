import { CoverGift } from '@/features/inspiration/components/cover-gift'
import { CoverPhoto } from '@/features/inspiration/components/cover-photo'
import { pickCoverIcons } from '@/features/inspiration/cover-icons'
import type { InspirationList } from '@/features/inspiration/inspiration'
import { getOccasionPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

const TILE_CLASS_NAMES = [
  'top-[27%] left-[27%] w-[17%] -rotate-8',
  'top-[19%] left-[45%] w-[20%] rotate-7',
  'top-[47%] left-[40%] w-[15%] -rotate-3',
] as const

interface InspirationCoverProps {
  cover: InspirationList['cover']
  seed: string
  occasionSlug: string
  sizes: string
  isPriority?: boolean
  className: string
}

export function InspirationCover({
  cover,
  seed,
  occasionSlug,
  sizes,
  isPriority = false,
  className,
}: InspirationCoverProps): React.JSX.Element {
  const paper = getOccasionPaper(occasionSlug)
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative block overflow-hidden text-ink',
        OCCASION_PAPER_CLASS_NAMES[paper].paper,
        className,
      )}
    >
      {cover === null ? (
        <DrawnCover seed={seed} paper={paper} />
      ) : (
        <CoverPhoto cover={cover} sizes={sizes} isPriority={isPriority} />
      )}
    </span>
  )
}

interface DrawnCoverProps {
  seed: string
  paper: OccasionPaper
}

function DrawnCover({ seed, paper }: DrawnCoverProps): React.JSX.Element {
  const icons = pickCoverIcons(seed, paper, TILE_CLASS_NAMES.length)
  return (
    <>
      <span className="absolute inset-0 bg-radial-[at_30%_20%] from-raised/35 to-transparent to-65% dark:from-raised/20" />
      <span className="absolute inset-x-0 bottom-0 h-[28%] bg-ink/8 dark:bg-surface/25" />
      {icons.map((Icon, position) => (
        <span
          key={TILE_CLASS_NAMES[position]}
          className={cn(
            'absolute flex aspect-square items-center justify-center rounded-[22%] bg-raised shadow-card',
            TILE_CLASS_NAMES[position],
          )}
        >
          <Icon className="size-3/5" />
        </span>
      ))}
      <span className="absolute right-[8%] bottom-[7%] w-[13%] rotate-8">
        <CoverGift coverPaper={paper} className="aspect-square w-full rounded-[18%]" />
      </span>
    </>
  )
}
