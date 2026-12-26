import Image from 'next/image'
import { PersonAvatar } from '@/components/shared/person-avatar'
import type { InspirationCreator } from '@/features/inspiration/inspiration'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'
import { cn } from '@/lib/utils'

const AVATAR_SIZES = '60px'
const NO_ALTERNATIVE_TEXT = ''

interface CreatorAvatarProps {
  creator: NonNullable<InspirationCreator>
  name: string
  backgroundPaper: OccasionPaper
  className: string
  initialClassName?: string | undefined
}

export function CreatorAvatar({
  creator,
  name,
  backgroundPaper,
  className,
  initialClassName,
}: CreatorAvatarProps): React.JSX.Element {
  if (creator.avatar === null) {
    return (
      <PersonAvatar
        name={name}
        seed={creator.id}
        photoUrl={null}
        backgroundPaper={backgroundPaper}
        className={className}
        initialClassName={initialClassName}
      />
    )
  }
  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 overflow-hidden rounded-pill bg-photo-surface brightness-(--photo-brightness)',
        className,
      )}
    >
      <Image
        src={creator.avatar.urls.sm}
        alt={NO_ALTERNATIVE_TEXT}
        fill
        unoptimized
        sizes={AVATAR_SIZES}
        className="object-cover"
      />
    </span>
  )
}
