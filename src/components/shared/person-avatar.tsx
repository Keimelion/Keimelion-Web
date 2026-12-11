import { getInitial } from '@/components/shared/avatar-stack'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getPersonPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface PersonAvatarProps {
  name: string
  seed: string
  backgroundPaper: OccasionPaper
  className?: string | undefined
}

export function PersonAvatar({
  name,
  seed,
  backgroundPaper,
  className,
}: PersonAvatarProps): React.JSX.Element {
  return (
    <span aria-hidden="true" className={cn('inline-flex shrink-0', className)}>
      <Avatar className="size-full">
        <AvatarFallback
          className={cn(
            'text-[9px]',
            OCCASION_PAPER_CLASS_NAMES[getPersonPaper(seed, backgroundPaper)].paper,
          )}
        >
          {getInitial(name)}
        </AvatarFallback>
      </Avatar>
    </span>
  )
}
