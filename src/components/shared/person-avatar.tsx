import { AvatarPhoto } from '@/components/shared/avatar-photo'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { getInitial } from '@/lib/initial'
import { getPersonPaper, OCCASION_PAPER_CLASS_NAMES } from '@/lib/occasions/occasion-paper'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

interface PersonAvatarProps {
  name: string
  seed: string
  photoUrl: string | null
  backgroundPaper: OccasionPaper
  className?: string | undefined
  initialClassName?: string | undefined
}

export function PersonAvatar({
  name,
  seed,
  photoUrl,
  backgroundPaper,
  className,
  initialClassName,
}: PersonAvatarProps): React.JSX.Element {
  return (
    <span aria-hidden="true" className={cn('inline-flex shrink-0', className)}>
      <Avatar className="size-full">
        <AvatarPhoto src={photoUrl} />
        <AvatarFallback
          className={cn(
            'text-[9px]',
            OCCASION_PAPER_CLASS_NAMES[getPersonPaper(seed, backgroundPaper)].paper,
            initialClassName,
          )}
        >
          {getInitial(name)}
        </AvatarFallback>
      </Avatar>
    </span>
  )
}
