'use client'

import { CreatorAvatar } from '@/features/inspiration/components/creator-avatar'
import type { InspirationCreator } from '@/features/inspiration/inspiration'
import { PersonalNote } from '@/features/inspiration/components/personal-note'
import { useTranslate } from '@/lib/i18n/use-translate'
import type { OccasionPaper } from '@/lib/occasions/occasion-paper'

interface CreatorBlockProps {
  creator: InspirationCreator
  personalNote: string | null
  paper: OccasionPaper
}

export function CreatorBlock({
  creator,
  personalNote,
  paper,
}: CreatorBlockProps): React.JSX.Element | null {
  const t = useTranslate()
  const username = creator?.username ?? null
  if (username === null && personalNote === null) return null
  return (
    <div className="flex min-w-0 items-center gap-3 rounded-card bg-sunken p-3 lg:gap-4 lg:p-4">
      {creator === null || username === null ? null : (
        <CreatorAvatar
          creator={creator}
          name={username}
          backgroundPaper={paper}
          className="size-11 lg:size-15"
          initialClassName="text-lg lg:text-2xl"
        />
      )}
      <div className="flex min-w-0 flex-col gap-1">
        {username === null ? null : (
          <p className="text-[15px] font-bold wrap-anywhere">
            <span className="sr-only">{t('inspiration.card.by')} </span>
            {username}
          </p>
        )}
        {personalNote === null ? null : <PersonalNote note={personalNote} className="text-hand" />}
      </div>
    </div>
  )
}
