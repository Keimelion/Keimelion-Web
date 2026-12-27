'use client'

import { useCurrentUser } from '@/features/auth/hooks/use-current-user'
import { useTranslate } from '@/lib/i18n/use-translate'
import { useIsHydrated } from '@/lib/use-is-hydrated'

export function ListsGreeting(): React.JSX.Element | null {
  const t = useTranslate()
  const isHydrated = useIsHydrated()
  const user = useCurrentUser().data
  if (isHydrated && user?.username === null) return null
  return (
    <p className="min-h-[30px] font-hand text-[28px] leading-[30px] font-bold text-category-accent min-[761px]:min-h-[38px] min-[761px]:text-[36px] min-[761px]:leading-[38px]">
      {isHydrated && user !== undefined
        ? t('lists.overview.greeting', { name: user.username ?? '' })
        : null}
    </p>
  )
}
