import { CreatorAvatar } from '@/features/inspiration/components/creator-avatar'
import type { InspirationCreator } from '@/features/inspiration/inspiration'
import { getServerTranslate } from '@/lib/i18n/server-translate'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

interface CardCreatorProps {
  creator: InspirationCreator
  paper: OccasionPaper
}

export async function CardCreator({
  creator,
  paper,
}: CardCreatorProps): Promise<React.JSX.Element | null> {
  const t = await getServerTranslate()
  if (creator === null) return null
  const { username } = creator
  if (username === null) return null
  return (
    <span className="flex min-w-0 items-center gap-2 text-small font-semibold">
      <CreatorAvatar creator={creator} name={username} backgroundPaper={paper} className="size-6" />
      <span className="truncate">
        <span className="sr-only">{t('inspiration.card.by')} </span>
        {username}
      </span>
    </span>
  )
}
