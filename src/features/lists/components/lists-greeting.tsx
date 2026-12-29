'use client'

import type { UserDetailParsed } from '@keimelion/sdk/schemas'
import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { useIsFirstVisit } from '@/features/lists/hooks/use-is-first-visit'
import { useMyLists } from '@/features/lists/hooks/use-my-lists'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsHydrated } from '@/lib/use-is-hydrated'

export function ListsGreeting(): React.JSX.Element | null {
  const isHydrated = useIsHydrated()
  const user = useCurrentUser().data
  const areListsPending = useMyLists().isPending
  const isFirstVisit = useIsFirstVisit()
  const isReady = isHydrated && user !== undefined && !areListsPending
  if (isReady && user.username === null && !isFirstVisit) return null
  return (
    <p className="min-h-[30px] font-hand text-[28px] leading-[30px] font-bold text-category-accent min-[761px]:min-h-[38px] min-[761px]:text-[36px] min-[761px]:leading-[38px]">
      {isReady ? <GreetingText user={user} isFirstVisit={isFirstVisit} /> : null}
    </p>
  )
}

interface GreetingTextProps {
  user: UserDetailParsed
  isFirstVisit: boolean
}

function GreetingText({ user, isFirstVisit }: GreetingTextProps): string {
  const t = useTranslate()
  const name = user.username
  if (name === null) return t('lists.first_visit.greeting_anonymous')
  return isFirstVisit
    ? t('lists.first_visit.greeting', { name })
    : t('lists.overview.greeting', { name })
}
